VERSION 1.3.402 ADDITION
Headcode Lookup now automatically displays an inline journey map in the full train information view. The booked origin, calling points and destination are plotted where station coordinates are available, with the latest reported train position highlighted when it can be mapped. The train position is based on railway movement reports, not continuous GPS. Map tiles and live timetable lookup require an internet connection. Existing local shift data and storage keys are unchanged.

VERSION 1.3.401 ADDITION
The hamburger navigation now includes a direct Connection checker shortcut. Headcode Lookup map view now plots the train's last-reported position and, where Traini supplies booked calling points and station coordinates are available, draws the booked route with station markers. The map tiles and live calling-point lookup require an internet connection; saved shift data and the existing local storage key are unchanged.


XC STAFF SHIFT APP — VERSION 1.3.401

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


VERSION 1.3.373 ADDITION
Railway Incident Statement Builder is available under Shift Tools / Reference. It prepares first-person staff statements for railway incident reports or submission to BTP / Police, in an MG11-style format (not the official police MG11 form). The separate page is precached for offline access.


Version 1.3.403: Headcode lookup journey map moved to the bottom of full train information and placed in a collapsible section, closed by default. Opening it triggers a Leaflet map resize so the route renders correctly.


Version 1.3.405
- Added a 🚂 train marker at the latest reported location on the headcode journey map. If the live movement feed reports the train as between two mapped calling points, the map places the marker approximately halfway between them and labels it as approximate. Where no mappable location is supplied, the app does not invent one.

Version 1.3.405: Headcode Connection Checker now loads its station selector from the bundled stations.json directory. Only valid CRS codes from that list can be selected; each option displays the CRS code and station name (for example PNZ — Penzance and NCL — Newcastle).
