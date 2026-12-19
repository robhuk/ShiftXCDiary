XC DOORCODE PWA

Files:
- index.html, styles.css, app.js: application
- manifest.webmanifest: XC DoorCode install metadata and unique app ID
- xc-doorcode-sw.js: dedicated service worker with its own cache namespace
- icon.svg: XC-colour DoorCode app icon

BRANDING
CrossCountry-inspired palette: burgundy #A50034, gold #FFC72C, charcoal and white. The icon is an original door/access symbol. This is an independent utility and is not an official CrossCountry product.

RUN / INSTALL
A PWA must be served from HTTPS (or localhost); opening index.html directly will show the interface but installation and offline caching will not activate.

GitHub Pages:
1. Create a new GitHub repository.
2. Upload the contents of this folder to the repository root.
3. In Settings > Pages, deploy from the main branch and root folder.
4. Open the resulting HTTPS URL on your phone.
5. iPhone: Safari > Share > Add to Home Screen. Android: Chrome > menu > Install app.

SERVICE WORKER / UPDATES
This app registers xc-doorcode-sw.js, uses the unique cache namespace xc-doorcode-pwa-v17 and manifest ID xc-doorcode-pwa-v17. It checks for an update every time the app is launched, bypassing the browser's HTTP cache for the service-worker script. If a new worker takes control while the app is open, the page reloads to use the updated files. The worker only removes old caches in its own xc-doorcode-pwa- namespace and does not clear unrelated app caches.

DATA & BACKUPS
Entries are stored in localStorage in the browser on that device. Export JSON regularly if you need a backup or want to move the directory to another device. Import replaces the current directory.

SECURITY
This is an offline personal directory, not a secure credential vault. Codes are not encrypted and may be visible to anyone with access to the device/browser profile. Protect the device and exported JSON files. Avoid storing high-security access credentials here.

Keypad note: CLEAR and ENTER are literal code tokens and are saved as part of the door code. The separate backspace key (⌫) removes the last character or token. Done transfers the composed sequence into the door-code field.

Version 4 update: Added X, Y, Z and C character keys to the custom door keypad. These are stored as literal code characters, like digits, * and #. CLEAR and ENTER remain literal keypad instructions.

PDF EXPORT
Open Settings > Export PDF. The print-ready table includes every location, door, keypad sequence, access note and last-updated date. Choose Save as PDF in the print dialog. It exports all locations, regardless of current filters or collapsed state.

VERSION 6 CHANGES
Page zoom is enabled (including double-tap and pinch zoom where supported by the browser). Every door code for each expanded location is displayed together on the location card; no door-selection dropdown is required. Locations can still be expanded and collapsed.

VERSION 7 CHANGES
Screen zoom is disabled using the viewport settings. Existing directory data is retained.


VERSION 8 CHANGES
When KEYPAD is selected for an existing saved door code, the app asks for confirmation before opening the keypad editor. Choosing Cancel leaves the saved code unchanged.


VERSION 9 CHANGES
The PWA now checks for service-worker updates on every launch rather than once every 12 hours. A newly activated update reloads the app so the latest application files are used. Existing local directory data remains stored under the same localStorage key.


VERSION 10 CHANGES
Removed the KEYPAD button from location cards. Door codes are edited from the location Edit menu by selecting the relevant code field, which opens the custom keypad. Added COPY ALL to each location card; it copies the location name, every door name and code, and access notes where present. Individual COPY buttons remain available.


VERSION 11 CHANGES
Added a Sort locations selector with A–Z and Last updated options. Last updated sorts newest first, with alphabetical order used when timestamps match. Favourite locations remain prioritised in either sort mode. Existing saved data is preserved.


VERSION 12 CHANGES
Replaced the separate location action controls with a three-dot menu on each location. The menu provides Copy (copies the full location details and all door codes), Edit, and Delete. Delete asks for confirmation before removing the location and its door codes. Favourite control remains separate.


VERSION 13 CHANGES
Added an optional note field to every door entry. Door-specific notes are saved with each code, shown beneath that door in the location card, included in Copy All output and included in the PDF export as a separate column. Existing backups import with blank door notes when no note is present; existing saved data remains compatible.


VERSION 14 CHANGES
Added Export JPEG to each location's three-dot menu. It creates a downloadable, formatted JPEG image for that location, including every door name, code, door-specific note and location access note, with a confidentiality footer. Export is per location and does not depend on whether the location card is expanded or collapsed.


VERSION 15 CHANGES
All app modal popups (location editor, settings and keypad) have a visible X close control. PDF export is now a neutral Door Access Directory without app branding or references. The PDF includes only individual door notes, not location-level notes. The confidentiality warning remains and now advises that access codes should be changed regularly and whenever security may have been compromised.


VERSION 16 CHANGES
Export JPEG now opens an in-app preview modal with an X close button; use Save JPEG within the preview to download the image. Removed the individual large COPY buttons beside door codes. The Copy action remains available from the location three-dot menu.


VERSION 17
- JPEG export now uses the native device share sheet when file sharing is supported.
- On iPhone, choose “Save Image” in the iOS share sheet to save the JPEG into Photos.
- Other browsers retain a direct JPEG download fallback.
- The app cannot request unrestricted direct Photos-library access as a web app; iOS controls saving through its share sheet.

VERSION 18
- PDF export now opens an in-app preview with a visible close control.
- Create / Share PDF opens the device print options for the complete directory.
- Choose Save as PDF or the system share option to save or share the PDF.
- The PDF retains its A4 landscape table, repeat table headings and confidentiality warning.

VERSION 19
- All saved locations are collapsed by default whenever the app is opened or reloaded. Locations can still be expanded individually.

VERSION 20
- Added a device-local 4–8 digit PIN gate, required on each app launch/reload.
- Settings includes Lock now to require the PIN again during an app session.
- PIN verifier is stored as a salted SHA-256 hash; existing directory data key is unchanged.

VERSION 21
- JPEG export header now reads “DOOR CODES FOR” above the location name.

VERSION 22
- Updated the Location field example to “e.g staff messroom platform 10”.

VERSION 23
- Last updated labels stay in the default colour for up to 6 months, turn orange after 6 months, and red after 12 months.
- Added optional rail station lookup to each location. Search by station name or CRS code and save the official three-letter CRS code alongside the descriptive door location.
- CRS lookup uses the public National Rail API community CRS endpoint while online; a CRS code can also be entered manually when offline.
- PDF and JPEG exports now open a door selection step. Individual doors can be excluded, or included with the code censored.
- CRS codes are shown on location cards and included in PDF/JPEG export metadata.
- Existing local directory storage key remains doorcode_directory_v1.


VERSION 24
- Aligned the DoorCode station lookup with the Staff App station-directory behaviour: one search field accepts station names or CRS codes, and matching stations are presented as selectable results.
- Selecting a station stores its canonical station name and uppercase three-letter CRS code.
- Manual offline entry accepts exactly three letters and auto-capitalises the CRS code; arbitrary text is not saved as a CRS code.
- Existing saved locations and the local storage key are preserved.

Version 25: Station lookup now uses the supplied stations.json directory (2,605 station records with station names and three-letter CRS codes). Lookup works offline and no longer calls an external CRS lookup service.

Version 26: JSON backups are encrypted with AES-256-GCM. The app PIN is used as the passphrase, strengthened with PBKDF2-HMAC-SHA-256 (310,000 iterations) and a fresh random salt; each backup also uses a fresh random 96-bit IV. Import decrypts with the currently unlocked app PIN. Legacy plaintext JSON backups remain importable; newly exported backups are encrypted. A backup encrypted with a previous PIN must be imported while using that same PIN.

Version 27: Added Refresh app to Settings. It checks for an available service-worker update and reloads the app without clearing localStorage, so saved locations and door codes are retained. The confirmation warns that unsaved edits in an open form may be lost.


Version 28 update: Added Change PIN in Settings. The current PIN must be verified before a new 4–8 digit PIN can be saved. Saved locations and door codes are unchanged. Future encrypted JSON backups use the new PIN; older encrypted backups still require the PIN used when they were created.


Version 29 update: Added a 🔐 quick-lock control in the top bar beside Add, and a Copy to clipboard export in Settings. Clipboard export lets you include/exclude individual doors, censor selected codes, and independently choose whether to include location access notes and door-specific notes.


Version 30 update: Clipboard copying now produces a simple tab-separated table with Location, Door, Code, Door notes and Additional access notes columns. The selection screen lets the user choose which individual door codes to copy and tick individual codes for censoring. Removed the duplicate Change PIN row from Settings.


Version 31 update: Censored codes in clipboard tables now display exactly six asterisks (******).


Version 32 update: Clarified the clipboard selection screen so each individual door code is explicitly selectable, displays its door/code identifier, and can independently be marked for censoring. Censored codes copy as ******. Clipboard output uses real tab/newline delimiters for a clean pasted table.


Version 33 update: The location three-dot Copy action now opens the same individual door selection and censoring screen as the Settings clipboard export. Clipboard text is now human-readable plain text, with each door on its own line (for example, “Main Door: 1234”), optional “Note:” lines, and the location name at the end of each block.


Version 34 update: Clipboard copy places each location name first, followed by its selected door codes and notes. Multiple locations are separated by a dedicated “————————” divider line.


Version 35 update: Combined the separate Location and Rail station / CRS lookup inputs into one field. Users can enter any free-text location or search/select a station from the offline station directory; selecting a station stores its official name and CRS code. Existing saved location names and station metadata are retained when edited without changing the field.
