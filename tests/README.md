# Browser checks

Use a disposable Chrome profile with no personal information.

Download **tab-rescue-1.0.0.zip** from [Releases](https://github.com/shresth-soni/tab-rescue/releases/latest) and extract it to a permanent folder. In desktop Chrome 134 or newer, open `chrome://extensions`, enable **Developer mode**, select **Load unpacked** and choose the folder containing `manifest.json`. From the source repository, select the `extension` directory. Pin the toolbar icon for easy access. Unpacked installs require manual updates.

Open five web pages across two windows, pin one tab and group two others. Save a session, relaunch Chrome and restore it. Check pins, grouping and window boundaries. Import an exported JSON backup and try restoring just one tab.

Check that unavailable inputs produce an actionable message. Verify that the popup or tab fits a narrow window and that all primary controls respond to a keyboard. Run the sample website separately to confirm that it works without an installed extension.
