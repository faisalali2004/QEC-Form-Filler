# QEC Form Filler

A Chrome extension that fills Air University QEC course, teacher, and online learning evaluations on [portals.au.edu.pk](https://portals.au.edu.pk/). It reads the subjects and teachers shown on the page, so it works with your current evaluations.

## Screenshot

*Illustrative preview of the extension popup.*

![QEC Form Filler popup showing rating, form, and comment settings](screenshots/popup-settings.png)

## Install

Choose either download method below. Both install the same extension files.

### Download as a ZIP

1. Open this repository on GitHub and click **Code** → **Download ZIP**.
2. Extract the downloaded ZIP file.
3. In Chrome, open [`chrome://extensions/`](chrome://extensions/) and turn on **Developer mode**.
4. Click **Load unpacked** and select the extracted `QEC-Form-Filler` folder—the folder containing `manifest.json`.
5. Sign in to the Air University portal and refresh the page.

### Clone with Git

If Git is installed, open a terminal and run:

```bash
git clone https://github.com/faisalali2004/QEC-Form-Filler.git
cd QEC-Form-Filler
```

Then open [`chrome://extensions/`](chrome://extensions/), enable **Developer mode**, and click **Load unpacked**. Select the cloned `QEC-Form-Filler` folder containing `manifest.json`.

To update a cloned copy later, run `git pull` in the project folder, then click **Reload** for the extension on `chrome://extensions/` and refresh the portal tab. For a ZIP installation, replace the files in your extracted folder with the latest ZIP contents, then click **Reload** and refresh the portal tab.

## Use

1. Sign in to the Air University portal and open the QEC home page or an evaluation form.
2. Open **QEC Form Filler** from Chrome's Extensions menu to choose forms, a rating, and comments. Settings are saved between visits.
3. Choose a workflow:
   - **Manual:** select **Manual (I submit)**, click **Fill this page**, review the answers, then submit the form yourself.
   - **Automatic:** leave **Automatic** selected, choose the forms to complete, then click **Auto complete** twice to confirm. You can also start from the floating launcher on the QEC home page. Keep the portal tab open while it runs; click **Stop** to halt it.

You can set a default rating and optional subject or teacher overrides. Suggested comments adjust to the selected rating; choose **Customize comments** to edit them (up to 100 characters per answer).

> **Important:** Automatic mode submits forms without review. Check your ratings and comments before starting it.

## Privacy and permissions

The extension uses Chrome's `storage` permission to save your settings locally. Its page scripts run on `https://portals.au.edu.pk/*`.

## Version 2.4

- Automatically dismisses portal alerts that confirm a record was saved successfully.
- Keeps validation and error alerts visible.
- Installs the alert handler in the portal page's main JavaScript world so it can intercept the portal's native `window.alert()` calls.
