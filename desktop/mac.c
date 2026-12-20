#include <limits.h>
#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>

#define GAME_URL "https://adventure.a-worthy.com/"

static void open_app(const char *base, const char *browser) {
    char path[PATH_MAX];
    int length = snprintf(path, sizeof path, "%s/Applications/%s.app", base, browser);
    if (length > 0 && length < (int)sizeof path && access(path, X_OK) == 0)
        execl("/usr/bin/open", "open", "-n", "-a", path, "--args", "--app=" GAME_URL, (char *)NULL);
}

int main(void) {
    const char *home = getenv("HOME");
    const char *browsers[] = {"Google Chrome", "Microsoft Edge"};
    for (unsigned i = 0; i < sizeof browsers / sizeof browsers[0]; ++i) {
        open_app("", browsers[i]);
        if (home && home[0] == '/')
            open_app(home, browsers[i]);
    }
    execl("/usr/bin/open", "open", GAME_URL, (char *)NULL);
    return 1;
}
