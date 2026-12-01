XC STAFF SHIFT APP — VERSION 1.3.335

BACKUP MODE
Local device storage and optional Android Files folder backup only.
No Google Drive, Google Cloud, OAuth, Cloudflare backup service or remote archive sync is used.

LOCAL APP STORAGE
The active shift, operational log, trains, settings and archive index remain in the app's local storage on this device.

ANDROID FILES BACKUP
1. Open App Settings > Local Files backup.
2. Select Choose backup folder and choose the parent folder in Android Files.
3. The app creates XC Shift App Backups.
4. Archived shifts are written as individual JSON files:
   XC Shift App Backups/YYYY/MM/DD_MM_YY.json
5. Use Save backups now to write the latest archived shifts.
6. Use Import backups from Files to merge a previously saved archive into this device.
7. Export backup files provides individual JSON downloads if folder access is unavailable.

IMPORTANT
The browser must support the File System Access directory picker for automatic Year / Month folder creation. If Choose backup folder is unavailable in the installed browser, use Export backup files and save the downloaded JSON files through Android Files. The app's local storage remains the working copy; exported Files backups are separate recovery copies.

The app does not transmit shift or archive data to Google Drive or any cloud backup service.
