# QEC Form Filler 2.4

Fills the Course, Teacher and Online Learning evaluations on `portals.au.edu.pk`. It reads your subjects and teachers from the page, so it works for any student.

## What changed
- Updated the footer credit to **By Faisal**.
- Added a saved day/night theme toggle in the popup header.
- Added a visible **Auto complete** launcher directly on the QEC home page (`student-perfomas.aspx`), as well as keeping the extension toolbar popup.
- Suggested comments are visible by default. Choose **Customize comments** to edit them; switch back to **Use suggested comments** to restore the suggestions for the selected rating.

## Version 2.4
- Automatically dismisses portal JavaScript alerts that confirm a record was saved successfully.
- Keeps other alerts, including genuine validation and error messages, visible.
- Installs the alert handler in the portal page's main JavaScript world so it can intercept the portal's native `window.alert()` calls.

## Install / update
1. Extract this ZIP.
2. Open `chrome://extensions/` and enable Developer mode.
3. Choose **Load unpacked** and select the extracted folder (or click Reload if updating an existing unpacked copy).
4. Refresh the Air University portal tab.

## Use
- On the QEC home page, use the floating **QEC Form Filler · By Faisal** panel at the bottom-right. Configure your ratings, comments and selected forms in the extension popup first.
- **Automatic:** open the QEC home page or any QEC form, choose the forms, then click Auto complete twice. Keep that tab open until every selected form shows 0 left. Press Stop to halt.
- **Manual:** open a form, click Fill this page, review it, then press Submit Proforma yourself.
- **Ratings:** choose a default rating, with optional overrides for subjects or teachers listed on the open form.
- **Comments:** review the suggested comments in the popup, or choose Customize comments to edit them (100 characters maximum).

Automatic mode submits without review. Check your selected ratings and comments before starting it.
