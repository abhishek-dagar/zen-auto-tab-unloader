# Zen Auto Tab Unloader

Automatically unload inactive tabs in [Zen Browser](https://zen-browser.app/) after a configurable amount of time.

The extension uses Firefox's native tab discard functionality, so unloaded tabs remain visible in Zen and can use Zen's native faded/dimmed appearance.

## Features

* Automatically unload inactive tabs
* Configure the unload time from the Options page
* Supports minutes and hours
* Skip pinned tabs
* Skip tabs currently playing audio
* Configure how frequently inactive tabs are checked
* Uses the native `browser.tabs.discard()` API
* Works with Zen's native unloaded-tab visual state

## Configuration

Open the extension's **Options** page to configure:

### Enable automatic unloading

Enable or disable automatic tab unloading.

### Unload inactive tabs after

Choose how long a tab needs to remain inactive before it is unloaded.

Examples:

```text
5 minutes
10 minutes
30 minutes
1 hour
2 hours
```

### Never unload pinned tabs

When enabled, pinned tabs will never be automatically unloaded.

### Never unload tabs playing audio

When enabled, tabs currently playing audio will not be unloaded.

### Check interval

Controls how often the extension checks for tabs that should be unloaded.

For example:

```text
Unload after: 10 minutes
Check interval: 1 minute
```

The extension checks every minute and unloads tabs that have been inactive for at least 10 minutes.

## Installation

### Temporary installation

This is useful while developing or testing the extension.

1. Open Zen Browser.
2. Navigate to:

```text
about:debugging
```

3. Select **This Firefox** / **This Zen**.
4. Click **Load Temporary Add-on**.
5. Select the extension's:

```text
manifest.json
```

The extension will now be loaded.

## Configure the extension

After installing:

1. Open the extension's Options page.
2. Enable **Automatic tab unloading**.
3. Set your desired timeout.
4. Configure which tabs should be ignored.
5. Click **Save Settings**.

For example:

```text
Automatic unloading: ON
Unload after:        10 minutes
Skip pinned:         ON
Skip audio:          ON
Check interval:      1 minute
```

## Zen faded tabs

Zen has its own visual state for unloaded/pending tabs.

To make sure Zen dims unloaded tabs, check:

```text
about:config
```

Search for:

```text
zen.tabs.dim-pending
```

Set it to:

```text
true
```

The extension does **not** fake the faded appearance with CSS.

Instead, it actually discards the tab using:

```js
browser.tabs.discard(tab.id);
```

Zen can then render the tab using its normal unloaded-tab appearance.

## How it works

The extension keeps track of when each tab was last active.

```text
User opens tab
      ↓
Tab becomes active
      ↓
Activity timestamp recorded
      ↓
User switches to another tab
      ↓
Inactivity timer starts
      ↓
Configured timeout reached
      ↓
Extension checks the tab
      ↓
Pinned? ────────→ Skip
Audio playing? ─→ Skip
Active? ────────→ Skip
      ↓
browser.tabs.discard()
      ↓
Tab becomes unloaded
      ↓
Zen displays the unloaded/pending state
```

## Important behavior

### The active tab is never unloaded

The extension always skips the currently active tab.

### Pinned tabs

If **Never unload pinned tabs** is enabled, pinned tabs are protected.

### Audio tabs

If **Never unload tabs playing audio** is enabled, tabs currently playing audio are protected.

### Special pages

Some browser pages cannot be discarded, such as certain `about:` pages and extension pages. These are handled by Firefox/Zen and may remain loaded.

### Browser restart

The extension tracks inactivity while it is running.

After restarting Zen, existing tabs start a new inactivity period rather than immediately being considered inactive for the entire configured timeout.

## Testing

For a quick test, configure:

```text
Unload after: 1 minute
Check interval: 1 minute
```

Then:

1. Open two normal web pages.
2. Switch to the second tab.
3. Leave the first tab inactive.
4. Wait approximately 1–2 minutes.
5. Switch back to the first tab.

The discarded page should reload when activated.

If Zen has:

```text
zen.tabs.dim-pending = true
```

the unloaded tab should also receive Zen's normal dimmed/faded appearance.

## Project structure

```text
zen-auto-tab-unloader/
│
├── manifest.json
├── background.js
├── options.html
├── options.js
└── README.md
```

### `manifest.json`

Defines the extension, permissions, background script, and Options page.

### `background.js`

Responsible for:

* Tracking tab activity
* Running the periodic check
* Reading configuration
* Determining which tabs can be unloaded
* Calling `browser.tabs.discard()`

### `options.html`

Provides the configuration interface.

### `options.js`

Loads and saves the user's settings using:

```js
browser.storage.local
```

## Development

After changing the extension code, reload the temporary extension from:

```text
about:debugging
```

Then test the behavior again.

## Limitations

This extension intentionally uses the browser's native tab discard API.

It does not:

* Kill browser processes
* Forcefully terminate web pages
* Close tabs
* Hide tabs
* Inject CSS to fake an unloaded state
* Unload the active tab

The tab remains open and is restored when the user activates it.

## License

MIT
