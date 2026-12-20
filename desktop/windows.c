#define WIN32_LEAN_AND_MEAN
#include <windows.h>
#include <shellapi.h>
#include <shlobj.h>

#define GAME_URL L"https://adventure.a-worthy.com/"

static BOOL open_app(const WCHAR *browser) {
    const int roots[] = {CSIDL_PROGRAM_FILES, CSIDL_PROGRAM_FILESX86, CSIDL_LOCAL_APPDATA};
    for (unsigned i = 0; i < ARRAYSIZE(roots); ++i) {
        WCHAR path[MAX_PATH];
        if (SHGetFolderPathW(NULL, roots[i], NULL, SHGFP_TYPE_CURRENT, path) != S_OK ||
            lstrlenW(path) + lstrlenW(browser) >= MAX_PATH)
            continue;
        lstrcatW(path, browser);
        if (GetFileAttributesW(path) != INVALID_FILE_ATTRIBUTES &&
            (INT_PTR)ShellExecuteW(NULL, L"open", path, L"--app=" GAME_URL, NULL, SW_SHOWNORMAL) > 32)
            return TRUE;
    }
    return FALSE;
}

void WinMainCRTStartup(void) {
    if (open_app(L"\\Google\\Chrome\\Application\\chrome.exe") ||
        open_app(L"\\Microsoft\\Edge\\Application\\msedge.exe") ||
        (INT_PTR)ShellExecuteW(NULL, L"open", GAME_URL, NULL, NULL, SW_SHOWNORMAL) > 32)
        ExitProcess(0);
    MessageBoxW(NULL, L"Open " GAME_URL L" in your web browser.",
                L"A-Worthy Adventure", MB_OK | MB_ICONINFORMATION);
    ExitProcess(1);
}
