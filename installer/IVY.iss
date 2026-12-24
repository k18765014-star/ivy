#define AppName "IVY"
#define AppVersion "0.6.0"
#define AppPublisher "IVY"
#define AppExeName "IVY.exe"

[Setup]
AppId={{A7E42F13-7A36-4C6B-9B9A-2E0F4D6B0A61}
AppName={#AppName}
AppVersion={#AppVersion}
AppPublisher={#AppPublisher}
DefaultDirName={localappdata}\Programs\HARAKIRI
DefaultGroupName=IVY
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
ArchitecturesAllowed=x64
ArchitecturesInstallIn64BitMode=x64
OutputDir=..\publish-installer
OutputBaseFilename=IVY-{#AppVersion}-setup
SetupIconFile=..\build\nexus.ico
UninstallDisplayIcon={app}\{#AppExeName}
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
CloseApplications=yes
RestartApplications=no
Uninstallable=yes
VersionInfoDescription=IVY Browser Setup
VersionInfoProductName=IVY
VersionInfoProductVersion={#AppVersion}

[Languages]
Name: "russian"; MessagesFile: "compiler:Languages\Russian.isl"
Name: "english"; MessagesFile: "compiler:Default.isl"

[Messages]
russian.WelcomeLabel1=Добро пожаловать в IVY
russian.WelcomeLabel2=IVY заменит прежнюю установку HARAKIRI.%n%nСуществующая папка профиля NEXUS будет сохранена и использована браузером.
russian.FinishedHeadingLabel=IVY успешно установлен
russian.FinishedLabel=Установка завершена.%n%nВаш прежний профиль NEXUS не удаляется. Запустите IVY, чтобы продолжить работу.
english.WelcomeLabel1=Welcome to IVY
english.WelcomeLabel2=Setup will install IVY on your computer.
english.FinishedHeadingLabel=IVY has been installed
english.FinishedLabel=Setup has finished installing IVY.

[Tasks]
Name: "desktopicon"; Description: "Создать ярлык на рабочем столе"; GroupDescription: "Дополнительные задачи:"; Flags: unchecked

[Files]
Source: "..\publish\IVY.exe"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\klever-source\ZAPRET-NOTICE.md"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\publish\zapret\*"; DestDir: "{app}\zapret"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{group}\IVY"; Filename: "{app}\{#AppExeName}"
Name: "{autodesktop}\IVY"; Filename: "{app}\{#AppExeName}"; Tasks: desktopicon

[Run]
Filename: "{app}\{#AppExeName}"; Description: "Запустить IVY"; Flags: postinstall nowait skipifsilent
