# Tab Rescue

Choose yesterday’s research session and reopen the tabs you need, grouped in new windows. Leave your current workspace in place.

[Try the demo](https://shresth-soni.github.io/tab-rescue/extension/) · [Download the ZIP](https://github.com/shresth-soni/tab-rescue/releases/latest) · [Privacy](https://github.com/shresth-soni/tab-rescue/blob/main/PRIVACY.md)

![Tab Rescue preview](assets/review.png)

## Install

Download **tab-rescue-1.0.0.zip** from [Releases](https://github.com/shresth-soni/tab-rescue/releases/latest) and extract it to a permanent folder. In desktop Chrome 134 or newer, open `chrome://extensions`, enable **Developer mode**, select **Load unpacked** and choose the folder containing `manifest.json`. From the source repository, select the `extension` directory. Pin the toolbar icon for easy access. Unpacked installs require manual updates.

## Use Tab Rescue

1. Click Tab Rescue with regular web pages open. Choose Save session to keep a named copy.
2. Search the timeline by title, domain or group, then untick any tabs you want to skip.
3. Restore into new windows or export a JSON backup. HTML links open in a regular browser.

Only HTTP and HTTPS tabs in normal windows are saved. Private windows, browser settings, unsent form text, history and scroll position are excluded. Recovery starts after the first successful snapshot. Snapshots are checked every five minutes and about 30 seconds after significant changes. Unchanged sets are skipped. Up to 50 automatic snapshots fit alongside named sessions, subject to local storage capacity. A badge with an exclamation point indicates a save failure. Back up important sessions before uninstalling.

## Development

Self-contained Chrome Manifest V3 extension. No build step, account, server or API key is required. Use a local static web server from the repository root to preview the demo at `/extension/` with sample data. The demo has no access to your browser profile.

Run `node --test` with Node 22+ for the unit tests. See [browser checks](tests/README.md) for an integration test procedure. To package a release, ZIP the contents of `extension/` with the manifest at the archive root.

Tabs reads URLs, titles and pinning to save and reopen sessions. Tab groups reads and rebuilds group membership and labels. Alarms schedules snapshots. Storage keeps snapshots on this device.



[Report an issue](https://github.com/shresth-soni/tab-rescue/issues) with your Chrome version and a public or synthetic example. Keep private information out of reports.

MIT license for the project code. Third-party components retain their respective licenses.
