![Stock Count Tools](logo-lockup.png)

# Stock Count Tools

Two small web apps that speed up stock counting and auditing. They run in the browser, work offline once installed, and can be added to an iPhone home screen like a normal app. No account, no server, nothing uploaded.

Use the **Count | Audit** bar at the top of either page to switch between them, so one home-screen icon covers both.

**Split view on wide screens.** On an unfolded foldable phone or a tablet (at least 720 px wide and 560 px tall), Audit Check opens in a pane beside Count, so you can count and compare without switching. Folded phones and normal phones keep the single page with the Count | Audit bar. Use the split icon at the top right to turn the split view off or on; the choice is remembered on that device.

| App | File |
| --- | --- |
| Quick Stock Count (opens first) | `index.html` |
| Audit Check | `audit_check.html` |

Each app keeps its own saved data and settings.

---

## Quick Stock Count

Estimates how much stock is on a pallet without counting every case by hand.

1. Optionally type a product name.
2. Enter cases on a full layer, number of full layers, and any cases on an extra partial layer.
3. Enter sellable packs per case and individual items per pack.
4. Read the totals: outer cases, sellable packs, and individual items. The maths is shown under each number, for example `10 × 6 + 5 = 65 cases`.
5. Tap **Add to tally** to build a running total. Repeated entries for the same product merge into one line.

Copy the tally as text or CSV (with a last-counted time), or use **Share tally** to send it through the phone's share sheet.

---

## Audit Check

Compares what you count with what the system says, and tells you whether the gap is worth chasing. It works one item at a time.

1. Enter the quantity the system says, and choose cases, packs, or items.
2. Count each pallet or location that holds the item. Use **Add another pallet** for more than one.
3. Read the result:
   - **Matches**, **Probably fine**, or **Count again**
   - How far off you are, in units and as a percentage
   - **Chance it is just estimating error** (High, Medium or Low)
4. Tap **Show the maths** to check every calculation.
5. Tap **Save & next** to keep the result and move on to the next item.

**Why the estimating-error rating exists.** You cannot see inside a pallet, so every count is an estimate. A small gap is often one layer holding a case more or less than expected. The rating compares the gap with how much error that kind of estimate could realistically cause, so small differences can be ignored and large ones investigated. It is a rule of thumb, not a statistical probability.

**Tolerance.** Under the circle icon at the top right, choose **Strict**, **Normal** or **Relaxed**, or set custom values:

| Preset | % off | Layers off (per pallet) | Layer wobble (cases) |
| --- | --- | --- | --- |
| Strict | 2 | 0.5 | 0.5 |
| Normal | 5 | 1 | 1 |
| Relaxed | 10 | 1.5 | 2 |

An item is only marked **Count again** if it is off by more than the percentage and more than the layer allowance, and is outside the wobble range.

**Saved items** can be copied into a spreadsheet (tab separated, with a time column) or shared.

---

## Features in both apps

- Works offline after the first visit
- Help screen (the **?** button) explaining how to use the tool
- Light, Dark or Auto appearance, with five colour themes. Text contrast is checked automatically so it stays readable in every combination
- Backup and restore of saved data
- Large touch targets and a numeric keypad for one-handed use
- Adapts to the screen: a single column on phones and foldable cover screens, and two columns on unfolded foldables and tablets, with the result pinned on screen while you enter counts. It follows the screen live, so folding or unfolding the phone resizes it without a reload
- Undo for deletes and clears

## Install on a phone or tablet

- **iPhone or iPad:** open the site in Safari, tap **Share**, then **Add to Home Screen**.
- **Android (Samsung, Pixel, foldables, tablets):** open the site in Chrome or Samsung Internet, open the menu, then choose **Install app** or **Add to Home screen**.

Launch it from the new icon. Open it once with a connection so the offline copy is saved.

## Your data

Everything is stored only in the browser on the device you are using. Nothing is sent anywhere. Clearing browser or app data erases saved entries, so use **Copy backup** now and then. Saved data does not sync between devices.

## Limitations

- Results are **estimates**. Counts assume every full layer holds the same number of cases.
- Mixed stacking, damaged cases, or unusual pallets should be counted by hand before submitting an official inventory count.
- These tools are independent of any inventory system and do not replace an official count.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Quick Stock Count |
| `audit_check.html` | Audit Check |
| `sw.js` | Offline support (service worker) |
| `manifest.webmanifest` | App name, colours, and icons |
| `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` | App icons |
| `logo.svg`, `logo-lockup.png` | The logo (square mark, and mark with wordmark) |
| `README.md` | This file |

## Updating

Upload changed files to the repository (same names replace the old ones). When you publish a change, also bump the `VERSION` value at the top of `sw.js` so phones clear their old offline copy. People with the app installed pick up changes the next time they open it with a connection.


## Privacy

`privacy.html` is the privacy policy page. Both apps link to it from the footer. Fill in your contact email in that file before publishing the app in a store.


## Workflow features

- **Check against system:** on the Count page, this sends the current pallet (product name, cases per layer, layers, partial layer, pack sizes) to Audit Check so you only type the system number. In split view the Audit pane fills in beside Count.
- **Recount:** in Audit Check, items marked Count again have a Recount button in Saved items. The form reopens with the system number and label filled in, and saving replaces the old result. Use the To recount filter to work through the list.
- **Unit-mix-up hint:** when the gap between the system and your count is close to a whole multiple (2x, 6x, 12x), Audit Check suggests checking that both use the same unit.
- **Autosave:** Audit Check keeps the item you are working on, including every pallet block, if the page closes or reloads.
- **Backup reminder:** the Backup and restore row shows when you last copied a backup.


## Design layer

The look is set by one `<style id="v2">` block near the end of the `<head>` in `index.html` and `audit_check.html`. It holds the colours, type, spacing and component styles. Delete that block from both files to go back to the earlier look. Page structure changes (the collapsible Packaging row, the quieter tally buttons and the Compare to system button) are in the page markup.


## Barcode scanning

- The scan icon next to Product (Count) and Label (Audit Check) opens the camera and reads EAN, UPC, Code 128, Code 39, ITF (case labels), QR and Data Matrix codes. Everything is read on the device.
- The first time you scan an item, type a name. The app remembers it, so the next scan fills the name in. Names are stored on the device only.
- In Audit Check, scanning an item you already saved this session tells you, with a Recount button if it was marked Count again.
- `scan.js` is the scanner and `zxing.min.js` is the open-source reading library (ZXing, Apache 2.0). Both are cached for offline use. Upload both files along with the pages.
- The Android app needs the camera permission (included in the update).


## Entry layout

On phones the pallet numbers sit in one row (cases per layer, full layers, partial layer) and the result summary lives in the bottom bar, so there is much less scrolling. Typing is the fast path: the keypad's Next key moves to the next field, and Done on the last one closes the keyboard. Display options has an Entry layout switch (Compact or Roomy). Roomy brings back the stacked fields with the plus and minus buttons. Wide screens always use the roomy layout.


## Managing saved item names

Display options (the half-moon button) has a Saved item names list. You can search it, edit a name, delete one, or delete them all. The names are also included in Copy backup and brought back by Restore. To change a name while working, scan the item, edit the name in the field, then Save and next (Audit) or Add to tally (Count).


## Number pad

On touch screens the number boxes use the app's own number pad instead of the phone keyboard, so the layout does not resize or jump while you type. The running total (or verdict) and the main button stay just above the pad. The plus and minus buttons sit under each box. Display options > Number entry switches back to the Phone keyboard. Desktop browsers and hardware keyboards always type normally.


## Number pad on iPhone and Android

The pad hides the phone keyboard in two ways at once (`inputmode="none"` and read-only boxes), so Safari, Chrome and the home-screen app behave the same on iPhone and Android. Display options > Number entry shows whether a touch screen was detected. If scripts look out of date after an update, close and reopen the app once.


## Pallet locations (Audit Check)

Each pallet block has a Location pill next to its name. Tap it to scan a location barcode, or choose Type it instead. The pallet header then reads, for example, "Pallet 1 [A12-03] 92 cases", so you can see how many were at each location. Locations are kept in the draft and written into the working and the saved item (for example "A12-03 92 + B04-01 50 = 142 cases"), so Copy all and Share include them. Tap a location again to change it, or use Clear to remove it.


## Icon

The icon is a flat pallet with three cases inside a scan frame, in the app's navy. Sources are in `icons/` (SVG). `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` (padded for round and squircle masks) and `apple-touch-icon.png` are the files the app uses.


## OLED theme

Display options > Appearance has an OLED choice. It uses a true black background (black pixels are switched off on OLED screens, which saves battery) with near-black cards and thin outlines so they stay readable. The status and navigation bars in the Android app also turn black.


## One look for both tools

Theme and colour are now shared by Count and Audit Check, so you choose them once.


## Borders, tour, what's new, save confirmation, cheat sheet

- Number boxes and other field outlines now meet the 3:1 contrast guideline in every theme and colour.
- A three-step quick tour appears once for new users on each tool. It does not appear if the device already has saved data. Help has a Show the quick tour button.
- After an update, a short What's new note appears once. Edit the `NOTES` object at the bottom of `scan.js` for each release.
- A short checkmark confirms Add to tally and Save and next.
- `cheatsheet.html` is a one-page printout. It makes its own QR code that points to wherever the app is hosted, so open it from your published site and print it (Help has a link). `qr.js` is the QR library (MIT).
