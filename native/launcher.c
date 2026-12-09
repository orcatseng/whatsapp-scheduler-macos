#include <libgen.h>
#include <limits.h>
#include <mach-o/dyld.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <unistd.h>

int main(void) {
    char exe_buf[PATH_MAX];
    uint32_t size = sizeof(exe_buf);
    if (_NSGetExecutablePath(exe_buf, &size) != 0) {
        return 1;
    }

    char real_buf[PATH_MAX];
    const char *base = realpath(exe_buf, real_buf) ? real_buf : exe_buf;
    char dir_copy[PATH_MAX];
    strncpy(dir_copy, base, sizeof(dir_copy) - 1);
    dir_copy[sizeof(dir_copy) - 1] = '\0';
    char *macos_dir = dirname(dir_copy);

    char script_path[PATH_MAX];
    snprintf(script_path, sizeof(script_path), "%s/../Resources/launch.sh", macos_dir);

    char *const args[] = {"/bin/bash", script_path, NULL};
    execv("/bin/bash", args);
    perror("execv");
    return 1;
}
