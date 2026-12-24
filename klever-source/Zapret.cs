using System.Diagnostics;
using System.ComponentModel;
using System.Text;

namespace Klever;

sealed class Zapret
{
    readonly string root, stateDir, pidFile, startScript, stopScript, hostFile;
    Process? worker;
    bool requested;

    public Zapret(string bundleRoot)
    {
        root = bundleRoot;
        stateDir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "IVY", "Zapret");
        pidFile = Path.Combine(stateDir, "winws.pid");
        startScript = Path.Combine(stateDir, "start.ps1");
        stopScript = Path.Combine(stateDir, "stop.ps1");
        hostFile = Path.Combine(stateDir, "ivy-hosts.txt");
    }

    public (bool Enabled, bool Available, bool Busy, string Message) State
    {
        get
        {
            bool available = OperatingSystem.IsWindows() && Environment.Is64BitOperatingSystem &&
                File.Exists(Path.Combine(root, "winws.exe")) &&
                File.Exists(Path.Combine(root, "WinDivert.dll")) &&
                File.Exists(Path.Combine(root, "WinDivert64.sys")) &&
                File.Exists(Path.Combine(root, "cygwin1.dll")) &&
                File.Exists(Path.Combine(root, "files", "quic_initial_www_google_com.bin"));
            bool alive = worker is { HasExited: false } || File.Exists(pidFile);
            return (requested && alive, available, false,
                !available ? "Компонент zapret не найден. Переустановите IVY." :
                alive ? "Экспериментальный профиль активен. YouTube и SoundCloud." :
                "Выключено. При включении Windows запросит права администратора.");
        }
    }

    public (bool Enabled, bool Available, bool Busy, string Message) SetEnabled(bool enabled)
        => enabled ? Start() : Stop();

    (bool Enabled, bool Available, bool Busy, string Message) Start()
    {
        var current = State;
        if (!current.Available) return current;
        if (current.Enabled) return current;
        try
        {
            Directory.CreateDirectory(stateDir);
            File.WriteAllText(hostFile, string.Join(Environment.NewLine, new[]
            {
                "youtube.com", "youtube-nocookie.com", "youtubei.googleapis.com",
                "youtube.googleapis.com", "googlevideo.com", "ytimg.com",
                "soundcloud.com", "sndcdn.com", "sc-cdn.net", "api-v2.soundcloud.com"
            }) + Environment.NewLine, new UTF8Encoding(false));

            string exe = Path.Combine(root, "winws.exe");
            string quic = Path.Combine(root, "files", "quic_initial_www_google_com.bin");
            string q(string value) => "'" + value.Replace("'", "''") + "'";
            string[] args =
            [
                "--wf-tcp=80,443", "--wf-udp=443",
                "--filter-tcp=80", "--dpi-desync=fake,fakedsplit",
                "--dpi-desync-autottl=2", "--dpi-desync-fooling=md5sig", "--new",
                "--filter-tcp=443", "--hostlist=" + hostFile,
                "--dpi-desync=fake,multidisorder", "--dpi-desync-split-pos=1,midsld",
                "--dpi-desync-repeats=11", "--dpi-desync-fooling=md5sig",
                "--dpi-desync-fake-tls-mod=rnd,dupsid,sni=www.google.com", "--new",
                "--filter-l7=quic", "--hostlist=" + hostFile,
                "--dpi-desync=fake", "--dpi-desync-repeats=11",
                "--dpi-desync-fake-quic=" + quic
            ];
            string script = "$ErrorActionPreference='Stop'\n" +
                "$exe=" + q(exe) + "\n$wd=" + q(root) + "\n$state=" + q(pidFile) + "\n" +
                "$parent=" + Environment.ProcessId + "\n$winArgs=@(" +
                string.Join(",", args.Select(q)) + ")\n" +
                "$p=Start-Process -FilePath $exe -ArgumentList $winArgs -WorkingDirectory $wd -PassThru\n" +
                "Set-Content -LiteralPath $state -Value $p.Id\n" +
                "while (-not $p.HasExited) { Start-Sleep -Seconds 2; $p.Refresh(); " +
                "if (-not (Get-Process -Id $parent -ErrorAction SilentlyContinue)) { Stop-Process -Id $p.Id -Force; break } }\n" +
                "Remove-Item -LiteralPath $state -Force -ErrorAction SilentlyContinue\n";
            File.WriteAllText(startScript, script, new UTF8Encoding(false));
            var psi = new ProcessStartInfo("powershell.exe") { UseShellExecute = true, Verb = "runas", WindowStyle = ProcessWindowStyle.Hidden };
            psi.ArgumentList.Add("-NoProfile"); psi.ArgumentList.Add("-ExecutionPolicy"); psi.ArgumentList.Add("Bypass");
            psi.ArgumentList.Add("-WindowStyle"); psi.ArgumentList.Add("Hidden"); psi.ArgumentList.Add("-File"); psi.ArgumentList.Add(startScript);
            worker = Process.Start(psi);
            requested = worker != null;
            return (requested, true, false, requested
                ? "Запрошен запуск zapret. Подтвердите запрос Windows; профиль экспериментальный."
                : "Не удалось запустить компонент zapret.");
        }
        catch (Win32Exception ex) when (ex.NativeErrorCode == 1223)
        {
            requested = false;
            return (false, true, false, "Запуск отменён. Обход остался выключен.");
        }
        catch (Exception ex)
        {
            requested = false;
            return (false, current.Available, false, "Не удалось включить обход: " + ex.Message);
        }
    }

    (bool Enabled, bool Available, bool Busy, string Message) Stop()
    {
        try
        {
            if (!File.Exists(pidFile) && worker is not { HasExited: false })
            {
                requested = false;
                return (false, State.Available, false, "Обход выключен.");
            }
            Directory.CreateDirectory(stateDir);
            string exe = Path.Combine(root, "winws.exe");
            string q(string value) => "'" + value.Replace("'", "''") + "'";
            string script = "$ErrorActionPreference='SilentlyContinue'\n" +
                "$state=" + q(pidFile) + "\n$exe=" + q(exe) + "\n" +
                "if (Test-Path -LiteralPath $state) { $id=[int](Get-Content -LiteralPath $state -TotalCount 1); " +
                "$p=Get-CimInstance Win32_Process -Filter ('ProcessId=' + $id); " +
                "if ($p -and $p.ExecutablePath -ieq $exe) { Stop-Process -Id $id -Force } }\n" +
                "Remove-Item -LiteralPath $state -Force\n";
            File.WriteAllText(stopScript, script, new UTF8Encoding(false));
            var psi = new ProcessStartInfo("powershell.exe") { UseShellExecute = true, Verb = "runas", WindowStyle = ProcessWindowStyle.Hidden };
            psi.ArgumentList.Add("-NoProfile"); psi.ArgumentList.Add("-ExecutionPolicy"); psi.ArgumentList.Add("Bypass");
            psi.ArgumentList.Add("-WindowStyle"); psi.ArgumentList.Add("Hidden"); psi.ArgumentList.Add("-File"); psi.ArgumentList.Add(stopScript);
            _ = Process.Start(psi);
            requested = false;
            return (false, State.Available, false, "Отправлена команда остановки. Подтвердите запрос Windows.");
        }
        catch (Win32Exception ex) when (ex.NativeErrorCode == 1223)
        {
            requested = true;
            return (true, State.Available, false, "Остановка отменена. Обход может оставаться включённым.");
        }
        catch (Exception ex)
        {
            requested = true;
            return (true, State.Available, false, "Не удалось остановить обход: " + ex.Message);
        }
    }
}
