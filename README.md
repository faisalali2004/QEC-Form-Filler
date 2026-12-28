# QEC Form Filler

A Chrome extension designed to simplify and automate the process of completing Quality Enhancement Cell (QEC) feedback forms at Air University.

QEC Form Filler helps students save time by automating repetitive feedback submissions while allowing them to customize ratings, comments, and submission preferences.

## Features

- **Automated Form Filling:** Automatically fills QEC course and instructor evaluation forms.
- **Custom Ratings:** Configure ratings according to your preferences.
- **Custom Comments:** Use customizable feedback comments.
- **Configurable Delay:** Choose the delay between submissions, including zero seconds. The default is 2 seconds.
- **Automatic Alert Handling:** Handles browser success alerts without requiring manual confirmation.
- **User-Friendly Interface:** Simple interface for managing form-filling preferences.
- **Time Saving:** Reduces repetitive manual work when completing multiple evaluations.

## Installation

Since this extension is not currently published on the Chrome Web Store, you can install it manually.

### Step 1: Download the Extension

1. Open this GitHub repository.
2. Click the green **Code** button.
3. Select **Download ZIP**.
4. Extract the downloaded ZIP file to a folder on your computer.

### Step 2: Enable Developer Mode

1. Open Google Chrome.
2. Navigate to:

   `chrome://extensions/`

3. Enable **Developer mode** using the toggle in the top-right corner.

### Step 3: Load the Extension

1. Click **Load unpacked**.
2. Navigate to the folder where you extracted the extension.
3. Select the folder containing `manifest.json`.
4. The QEC Form Filler extension should now appear in your installed extensions.

## How to Use

1. Log in to the Air University student portal.
2. Navigate to the relevant QEC feedback section.
3. Open the QEC Form Filler extension from the Chrome toolbar.
4. Configure your ratings and feedback comments.
5. Select your preferred submission delay.
6. Start the automation.
7. Monitor the process to ensure the forms are completed correctly.

**Tip:** Test the extension with an individual evaluation before running automation across multiple courses or instructors.

## Configuration

The extension provides configurable options for managing the form-filling process.

| Setting | Description |
|---|---|
| Submission Delay | Controls the waiting time between submissions. |
| 0 Seconds | No intentional delay between submissions. |
| 2 Seconds | Default submission delay. |
| 5 Seconds | Longer delay between submissions. |
| 10 Seconds | Extended delay between submissions. |
| Ratings | Customize evaluation ratings. |
| Comments | Customize feedback text. |

## Troubleshooting

**Extension is not appearing in Chrome**
- Make sure Developer mode is enabled.
- Verify that you selected the folder containing `manifest.json`.
- Try reloading the extension.

**Automation is not working**
- Make sure you are logged in to the Air University portal.
- Refresh the portal after installing or updating the extension.
- Check whether the QEC form layout has changed.

**Extension is showing errors**
- Reload the extension from `chrome://extensions/`.
- Refresh the university portal.
- Check the browser console for relevant errors.

## Technology Stack

- JavaScript
- HTML
- CSS
- Chrome Extensions API

## Project Structure

- `manifest.json` – Extension configuration and permissions.
- `content.js` – Handles interaction with the university portal.
- `popup.html` – Extension popup interface.
- `popup.js` – Popup functionality and user settings.
- `icons/` – Extension icons.

## Disclaimer

This is an independent student-developed productivity project and is not officially affiliated with, endorsed by, or maintained by Air University.

Users are responsible for reviewing their feedback before submission and ensuring that their evaluations are honest and accurate.

## License

This project is licensed under the **GNU General Public License v3.0 (GPL-3.0)**.

You are free to use, study, modify, and distribute this software under the terms and conditions of the GPL-3.0 license.

See the [LICENSE](LICENSE) file for the complete license terms.
