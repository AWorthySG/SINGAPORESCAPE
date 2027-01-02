Unicode true
RequestExecutionLevel user
ManifestDPIAware true
SetCompressor /FINAL lzma
SetCompressorDictSize 32
SetDatablockOptimize off

!include "MUI2.nsh"
!include "x64.nsh"
!include "WinVer.nsh"
!define GAME "A-Worthy Adventure"
!define EXE "${GAME}.exe"
!define KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\AWorthyAdventure"
Name "${GAME}"
OutFile "${OUTPUT}"
InstallDir "$LOCALAPPDATA\Programs\${GAME}"
BrandingText "A-Worthy Education"
VIProductVersion "${VERSION}.0"
VIAddVersionKey "ProductName" "${GAME}"
VIAddVersionKey "CompanyName" "A-Worthy Education"
VIAddVersionKey "FileDescription" "${GAME} setup"
VIAddVersionKey "FileVersion" "${VERSION}"
VIAddVersionKey "ProductVersion" "${VERSION}"
VIAddVersionKey "LegalCopyright" "A-Worthy Education"

!define MUI_ICON "${ICON}"
!define MUI_UNICON "${ICON}"
!define MUI_ABORTWARNING
!define MUI_WELCOMEPAGE_TITLE "Install A-Worthy Adventure"
!define MUI_WELCOMEPAGE_TEXT "Play online with your existing account or start an offline solo world on this PC.$\r$\n$\r$\nSetup installs the game for your Windows account and adds a Start menu shortcut. It keeps your saves separate from the game files.$\r$\n$\r$\nClose A-Worthy Adventure before updating."
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_COMPONENTS
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\${EXE}"
!define MUI_FINISHPAGE_RUN_TEXT "Play A-Worthy Adventure"
!insertmacro MUI_PAGE_FINISH
!define MUI_UNCONFIRMPAGE_TEXT_TOP "Uninstall A-Worthy Adventure from this PC? Your local saves and account settings will be kept."
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"

Function .onInit
  ${IfNot} ${RunningX64}
  ${OrIfNot} ${AtLeastWin10}
    MessageBox MB_ICONSTOP "This game requires 64-bit Windows 10 or newer."
    Abort
  ${EndIf}
FunctionEnd

!macro Prepare
  SetShellVarContext current
  SetRegView 64
  StrCpy $INSTDIR "$LOCALAPPDATA\Programs\${GAME}"
  IfFileExists "$INSTDIR\${EXE}" 0 done
  retry:
    ClearErrors
    FileOpen $0 "$INSTDIR\${EXE}" a
    IfErrors busy
    FileClose $0
    Goto done
  busy:
    MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "Close A-Worthy Adventure before continuing." IDRETRY retry
    Abort
  done:
!macroend

Section "Game and offline world" Main
  SectionIn RO
  !insertmacro Prepare
  SetOutPath "$INSTDIR"
  File /r /x app.asar "${SOURCE}/*"
  SetOutPath "$INSTDIR\resources"
  ; Assets are already compressed. Preserve the archive as one contiguous
  ; block shared with the Mac download.
  SetCompress off
  File "${SOURCE}/resources/app.asar"
  SetCompress auto
  SetOutPath "$INSTDIR"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortcut "$SMPROGRAMS\${GAME}.lnk" "$INSTDIR\${EXE}"
  WriteRegStr HKCU "${KEY}" "DisplayName" "${GAME}"
  WriteRegStr HKCU "${KEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${KEY}" "Publisher" "A-Worthy Education"
  WriteRegStr HKCU "${KEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${KEY}" "DisplayIcon" "$INSTDIR\${EXE}"
  WriteRegStr HKCU "${KEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegDWORD HKCU "${KEY}" "EstimatedSize" ${SIZE}
  WriteRegDWORD HKCU "${KEY}" "NoModify" 1
  WriteRegDWORD HKCU "${KEY}" "NoRepair" 1
SectionEnd

Section "Desktop shortcut" Desktop
  CreateShortcut "$DESKTOP\${GAME}.lnk" "$INSTDIR\${EXE}"
SectionEnd

!insertmacro MUI_FUNCTION_DESCRIPTION_BEGIN
  !insertmacro MUI_DESCRIPTION_TEXT ${Main} "The complete game, including 2.5D, 3D and offline solo."
  !insertmacro MUI_DESCRIPTION_TEXT ${Desktop} "Open A-Worthy Adventure from an icon on your desktop."
!insertmacro MUI_FUNCTION_DESCRIPTION_END

Section "Uninstall"
  !insertmacro Prepare
  Delete "$SMPROGRAMS\${GAME}.lnk"
  Delete "$DESKTOP\${GAME}.lnk"
  ; Only delete files that shipped with this version. Never recursively
  ; remove a user-supplied folder or the separate Electron profile.
  !include "${REMOVE}"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"
  DeleteRegKey HKCU "${KEY}"
SectionEnd
