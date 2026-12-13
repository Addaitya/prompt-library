# Prompt Library

A Chrome extension that stores prompts on your computer and copies one with a click.

Prompts stay in `chrome.storage.local` in this browser. The extension does not send them anywhere, and it does not need an account or an API key.

Privacy policy: [https://addaitya.github.io/prompt-library/privacy.html](https://addaitya.github.io/prompt-library/privacy.html)

## Requirements

- Chrome or Edge with Manifest V3
- Nothing to install with npm, and nothing to build

## Install

1. Clone or download this repository.
2. Open `chrome://extensions` (in Edge, `edge://extensions`).
3. Turn on **Developer mode**.
4. Choose **Load unpacked** and select this folder (the one that contains `manifest.json`).

The Prompt Library icon appears in the toolbar. Pin it if you do not see it.

## Use

- **Add.** Click **+**, enter a title and the prompt, then save.
- **Copy.** Click a prompt card. A “copied” notice appears, and the full prompt is on the clipboard. Edit and delete do not copy.
- **Edit.** Click the pencil. Save or cancel in the window that opens.
- **Delete.** Click the trash icon and confirm.
- **Sort.** Click the three dots. Choose Created, Last accessed, or Updated, and use the arrow to switch between descending and ascending. The default is last accessed, newest first. Copying a prompt counts as access. The menu closes after you choose.
- **Search.** Type in the search field. The list updates about 300 ms after you stop typing. Every word must appear in the title or the prompt. A match in the title is highlighted there, and that card is listed before a body-only match. Each match in the prompt is shown with five words on either side and highlighted. If the match is only in the title, the card still shows the first 10 words. Clear the field, or click the cross, to restore the sorted list. The sort button stays visible and does nothing while a search is active. No matches shows “No matching prompts.”

You can store up to 500 prompts. Each prompt can be up to 1,024 words and 10,240 characters.

## Design notes

The `prompts/` folder holds the original feature notes. The extension does not load those files.

Toolbar icons are from [Lucide](https://lucide.dev/) (`lucide-static` v0.460.0), used under the ISC license. Each SVG in `icons/` includes that license comment.
