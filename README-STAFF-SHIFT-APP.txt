STAFF SHIFT APP VERSION 1.3.492
1.3.492: Adds Network Running screen, CrossCountry-default operator filter, Traini four-character headcode search with duplicate-service selection, current-shift worked-train shortcuts, live delays/cancellations/feed status, disruption alerts, manual refresh and 60-second polling while open. Existing local storage and backup keys unchanged.

Staff Shift App version 1.3.408

1.3.408: Headcode Lookup map renames Voyager map to Railway map and removes Humanitarian map. Adds OpenRailwayMap line infrastructure/name and maximum-speed overlays. Adds optional nearby trains within 10 miles of the selected train position, displayed as a compact headcode board with available location, route and running status.

Staff Shift App version 1.3.408

1.3.408: Headcode journey map labels the CARTO Voyager-style base layer as Railway map and removes Humanitarian map. Adds OpenRailwayMap line infrastructure/names and maximum-speed overlays. Optional nearby-train mode displays trains with reported positions within 10 miles of the selected train, with a compact headcode board and available running details.

XC STAFF SHIFT APP — VERSION 1.3.402

HEADCODE LOOKUP MAP
Opening full train information now automatically builds an inline journey map. It plots the booked route using the origin, calling points and destination where coordinates are available, and highlights the train's latest reported location when that location can be matched to a station coordinate. The marker represents the latest railway movement report, not continuous GPS tracking. Internet access is required for map tiles and live calling-point data.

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


VERSION 1.3.399 ADDITION
Railway Incident Statement Builder is available under Shift Tools / Reference. It prepares first-person staff statements for railway incident reports or submission to BTP / Police, in an MG11-style format (not the official police MG11 form). The separate page is precached for offline access.


VERSION 1.3.399 ADDITION
Headcode Connection Checker is available under Shift Tools / Reference (not the hamburger navigation). Enter a station name or CRS code, two headcodes and a service date. The feature uses Traini service and calling-point data to show operator, origin, destination, booked / expected times, expected platform where supplied, and the difference between expected times. Live-feed fields may be unavailable for some services or stations. The time difference is informational and does not guarantee a valid passenger interchange.


VERSION 1.3.399 ADDITION
Headcode Connection Checker is available under Shift Tools / Reference (not the hamburger navigation). Enter a station name or CRS code, two headcodes and a service date. The feature uses Traini service and calling-point data to show operator, origin, destination, booked / expected times, expected platform where supplied, and the difference between expected times. Live-feed fields may be unavailable for some services or stations. The time difference is informational and does not guarantee a valid passenger interchange.


VERSION 1.3.399 CHANGE
Headcode Connection Checker station input now accepts exactly three alphabetic characters (CRS code) only. The field uppercases input, rejects spaces and station names, and limits entry to three characters.


VERSION 1.3.399 ADDITION
- Hamburger navigation now displays the current shift number and Book on / Book off times in compact text beneath Shift details.
- Hamburger navigation shows compact headcode chips beneath Trains for trains recorded on the active shift.
- Added a direct Headcode Lookup shortcut to the hamburger menu.
- Existing Shift Tools / Reference Headcode Lookup remains available.


VERSION 1.3.399 ADDITIONS
- Hamburger menu shows the number of operational log entries recorded on the selected shift date.
- Headcode Lookup opens at the top of the screen and no longer automatically opens the on-screen keyboard.


VERSION 1.3.400 ADDITION
Shift Tools / Reference is now arranged into four expandable categories. Tools are alphabetically ordered within each category, and category headers have a grey background for visual distinction.


Version 1.3.403: Headcode lookup journey map moved to the bottom of full train information and placed in a collapsible section, closed by default. Opening it triggers a Leaflet map resize so the route renders correctly.


Version 1.3.407
- Added a 🚂 train marker at the latest reported location on the headcode journey map. If the live movement feed reports the train as between two mapped calling points, the map places the marker approximately halfway between them and labels it as approximate. Where no mappable location is supplied, the app does not invent one.

Version 1.3.407: Headcode Connection Checker now loads its station selector from the bundled stations.json directory. Only valid CRS codes from that list can be selected; each option displays the CRS code and station name (for example PNZ — Penzance and NCL — Newcastle).

Version 1.3.407: Headcode Connection Checker station entry is now a type-to-search field with filtered datalist suggestions. Users may type a CRS code (for example NCL), a station name (Newcastle), or a suggested CRS — station label. The submitted value is accepted only when it matches the bundled stations.json directory.

Version 1.3.407: Headcode Lookup journey map now has a full-screen view with an X close control, selectable map styles and independent visibility controls for booked route, calling points and train position.


v1.3.492: Fixes Traini API URL construction in Network Running. The API base is now https://api.traini.ac, while endpoint paths retain the /v1 prefix, preventing invalid /v1/v1 requests. Existing shift storage and backup keys are unchanged.
