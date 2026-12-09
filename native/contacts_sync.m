#import <Foundation/Foundation.h>
#import <Contacts/Contacts.h>

static NSString *cleanLabel(NSString *rawLabel) {
    if (!rawLabel || rawLabel.length == 0) return @"";
    NSString *localized = [CNLabeledValue localizedStringForLabel:rawLabel];
    return localized.length > 0 ? localized : rawLabel;
}

int main(int argc, const char * argv[]) {
    @autoreleasepool {
        NSString *outputPath = nil;
        for (int i = 1; i < argc; i++) {
            NSString *arg = [NSString stringWithUTF8String:argv[i]];
            if ([arg isEqualToString:@"--out"] && i + 1 < argc) {
                outputPath = [NSString stringWithUTF8String:argv[++i]];
            }
        }

        CNContactStore *store = [[CNContactStore alloc] init];
        CNAuthorizationStatus status = [CNContactStore authorizationStatusForEntityType:CNEntityTypeContacts];

        if (status == CNAuthorizationStatusNotDetermined) {
            dispatch_semaphore_t sem = dispatch_semaphore_create(0);
            __block BOOL granted = NO;
            [store requestAccessForEntityType:CNEntityTypeContacts completionHandler:^(BOOL g, NSError * _Nullable err) {
                (void)err;
                granted = g;
                dispatch_semaphore_signal(sem);
            }];
            dispatch_semaphore_wait(sem, dispatch_time(DISPATCH_TIME_NOW, (int64_t)(60 * NSEC_PER_SEC)));
            status = granted ? CNAuthorizationStatusAuthorized : [CNContactStore authorizationStatusForEntityType:CNEntityTypeContacts];
        }

        if (status != CNAuthorizationStatusAuthorized) {
            fprintf(stderr, "CONTACTS_ACCESS_DENIED\n");
            return 2;
        }

        NSArray<id<CNKeyDescriptor>> *keys = @[
            CNContactGivenNameKey,
            CNContactMiddleNameKey,
            CNContactFamilyNameKey,
            CNContactNicknameKey,
            CNContactOrganizationNameKey,
            CNContactPhoneNumbersKey,
            [CNContactFormatter descriptorForRequiredKeysForStyle:CNContactFormatterStyleFullName]
        ];

        CNContactFetchRequest *request = [[CNContactFetchRequest alloc] initWithKeysToFetch:keys];
        NSMutableArray<NSDictionary *> *items = [NSMutableArray array];
        NSError *fetchErr = nil;

        BOOL ok = [store enumerateContactsWithFetchRequest:request error:&fetchErr usingBlock:^(CNContact * _Nonnull contact, BOOL * _Nonnull stop) {
            (void)stop;
            if (contact.phoneNumbers.count == 0) return;

            NSString *name = [CNContactFormatter stringFromContact:contact style:CNContactFormatterStyleFullName];
            if (!name || name.length == 0) {
                if (contact.organizationName.length > 0) name = contact.organizationName;
                else if (contact.nickname.length > 0) name = contact.nickname;
                else name = @"";
            }
            name = [name stringByTrimmingCharactersInSet:[NSCharacterSet whitespaceAndNewlineCharacterSet]];
            if (name.length == 0) return;

            for (CNLabeledValue<CNPhoneNumber *> *labeled in contact.phoneNumbers) {
                NSString *rawPhone = [labeled.value.stringValue ?: @"" stringByTrimmingCharactersInSet:[NSCharacterSet whitespaceAndNewlineCharacterSet]];
                if (rawPhone.length == 0) continue;
                [items addObject:@{
                    @"name": name,
                    @"raw_phone": rawPhone,
                    @"label": cleanLabel(labeled.label)
                }];
            }
        }];

        if (!ok) {
            fprintf(stderr, "CONTACTS_FETCH_ERROR: %s\n", fetchErr.localizedDescription.UTF8String ?: "unknown");
            return 3;
        }

        NSISO8601DateFormatter *isoFmt = [[NSISO8601DateFormatter alloc] init];
        isoFmt.timeZone = [NSTimeZone localTimeZone];
        NSDictionary *payload = @{
            @"synced_at": [isoFmt stringFromDate:[NSDate date]],
            @"count": @(items.count),
            @"contacts": items
        };

        NSError *jsonErr = nil;
        NSData *jsonData = [NSJSONSerialization dataWithJSONObject:payload options:0 error:&jsonErr];
        if (!jsonData) {
            fprintf(stderr, "JSON_ERROR\n");
            return 4;
        }

        if (outputPath) {
            NSString *tmpPath = [outputPath stringByAppendingString:@".tmp"];
            NSError *writeErr = nil;
            if (![jsonData writeToFile:tmpPath options:NSDataWritingAtomic error:&writeErr]) {
                fprintf(stderr, "WRITE_ERROR\n");
                return 5;
            }
            NSFileManager *fm = [NSFileManager defaultManager];
            if ([fm fileExistsAtPath:outputPath]) [fm removeItemAtPath:outputPath error:nil];
            if (![fm moveItemAtPath:tmpPath toPath:outputPath error:&writeErr]) {
                fprintf(stderr, "MOVE_ERROR\n");
                return 5;
            }
            printf("SYNCED %lu\n", (unsigned long)items.count);
        } else {
            fwrite(jsonData.bytes, 1, jsonData.length, stdout);
        }
    }
    return 0;
}
