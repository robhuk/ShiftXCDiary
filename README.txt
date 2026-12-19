STAFF SHIFT APP VERSION 1.3.492
NEW FEATURE: NETWORK RUNNING
Adds a Network Running screen to the hamburger menu. CrossCountry is selected by default, with an all-operators option and individual operator filters. The screen displays Traini live network summary, feed health, delayed services, cancellations, and potential disruption indicators. It includes a four-character headcode search; duplicate services are presented for explicit selection, and current-shift worked headcodes are loaded automatically from the existing local shift record. The page refreshes manually or every 60 seconds while open and visible. The Great Britain Traini stream endpoint is not currently available, so the overview uses the documented summary, status, delays and cancellations endpoints rather than claiming a complete live list of every running service.

Existing local storage, archived shifts, local backups and app pages are retained. Traini live data requires an internet connection. All app files are at the ZIP root; xc328 compatibility copy is retained.

STAFF SHIFT APP VERSION 1.3.467
NEW FEATURE: FLEET & VEHICLE REGISTER
A new Fleet & Vehicle Register is available from the hamburger menu. It uses a separate local database, supports unit and vehicle search, adding/editing/deleting units, adding/removing vehicles, adding new train classes, and JSON/CSV export with JSON restore. Initial fleet data is labelled by confidence: Class 220 vehicle sequences are historical reference data; Class 221 vehicle sequences are provisional; Class 170 units are listed with individual vehicle numbers pending verification. Verify current formations and vehicle swaps before operational use.

Staff Shift App version 1.3.408

1.3.408: Headcode Lookup map renames Voyager map to Railway map and removes Humanitarian map. Adds OpenRailwayMap line infrastructure/name and maximum-speed overlays. Adds optional nearby trains within 10 miles of the selected train position, displayed as a compact headcode board with available location, route and running status.

Staff Shift App version 1.3.408

1.3.408: Headcode journey map labels the CARTO Voyager-style base layer as Railway map and removes Humanitarian map. Adds OpenRailwayMap line infrastructure/names and maximum-speed overlays. Optional nearby-train mode displays trains with reported positions within 10 miles of the selected train, with a compact headcode board and available running details.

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


Version 1.3.407
- Added a 🚂 train marker at the latest reported location on the headcode journey map. If the live movement feed reports the train as between two mapped calling points, the map places the marker approximately halfway between them and labels it as approximate. Where no mappable location is supplied, the app does not invent one.

Version 1.3.407: Headcode Connection Checker now loads its station selector from the bundled stations.json directory. Only valid CRS codes from that list can be selected; each option displays the CRS code and station name (for example PNZ — Penzance and NCL — Newcastle).

Version 1.3.407: Headcode Connection Checker station entry is now a type-to-search field with filtered datalist suggestions. Users may type a CRS code (for example NCL), a station name (Newcastle), or a suggested CRS — station label. The submitted value is accepted only when it matches the bundled stations.json directory.

Version 1.3.407: Headcode Lookup journey map now has a full-screen view with an X close control, selectable map styles and independent visibility controls for booked route, calling points and train position.


v1.3.492: Fixes Traini API URL construction in Network Running. The API base is now https://api.traini.ac, while endpoint paths retain the /v1 prefix, preventing invalid /v1/v1 requests. Existing shift storage and backup keys are unchanged.
