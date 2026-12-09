#import <Foundation/Foundation.h>
#import <AppKit/AppKit.h>

int main(int argc, const char * argv[]) {
    @autoreleasepool {
        if (argc < 2) {
            fprintf(stderr, "Usage: clipboard_file <path> [path2 ...]\n");
            return 1;
        }
        NSMutableArray<NSURL *> *urls = [NSMutableArray array];
        NSFileManager *fm = [NSFileManager defaultManager];
        for (int i = 1; i < argc; i++) {
            NSString *path = [NSString stringWithUTF8String:argv[i]];
            if (![fm fileExistsAtPath:path]) {
                fprintf(stderr, "FILE_NOT_FOUND: %s\n", argv[i]);
                return 2;
            }
            [urls addObject:[NSURL fileURLWithPath:path]];
        }
        NSPasteboard *pb = [NSPasteboard generalPasteboard];
        if (!pb) {
            fprintf(stderr, "PASTEBOARD_UNAVAILABLE\n");
            return 3;
        }
        [pb clearContents];
        BOOL ok = [pb writeObjects:urls];
        if (!ok) {
            fprintf(stderr, "PASTEBOARD_WRITE_FAILED\n");
            return 4;
        }
    }
    return 0;
}
