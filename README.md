# Quick Stock Count

A small, single-page web app for quickly estimating how much stock is on a pallet. It is built to speed up a repetitive process: instead of counting every case and doing the multiplication by hand, you enter the pallet layout and packaging once and get the totals instantly.

## What it does

Enter how the pallet is stacked and how the product is packaged, and the app calculates:

- **Total outer cases** on the pallet
- **Sellable packs** (cases × packs per case)
- **Individual items** (packs × items per pack)

Every result shows its working, for example `10 × 6 + 5 = 65 cases`, so each number can be double-checked at a glance.

## How to use it

1. Optionally type a product name.
2. Enter **cases on a full layer**, **number of full layers**, and any **cases on an extra partial layer**.
3. Enter **sellable packs per case** and **individual items per pack**.
4. Read the totals and the maths underneath them.
5. Tap **Add to tally** to log the pallet and start a running total for the session.

## Features

- Large +/- buttons and a numeric keypad, designed for one-handed use on a phone
- Running tally that merges repeated entries for the same product
- Undo for removed entries and cleared tallies
- Warning when a number looks unusually large (likely a typo)
- Copy a single count, the whole tally, or the tally as CSV for pasting into a spreadsheet
- Display options (small icon at the top right): Auto, Light or Dark appearance, plus a choice of accent colour

## Running it on an iPhone

Open the site in Safari, tap **Share**, then **Add to Home Screen**. It then opens full-screen like a normal app.

## Your data

Everything runs in the browser. Entries and display settings are saved only on the device you are using, in its browser storage. Nothing is sent to a server, and no account is needed. Clearing browser or app data will erase saved entries.

## Limitations

- Results are **estimates**. The calculation assumes every full layer holds the same number of cases.
- Mixed stacking, damaged cases, or unusual pallets should be counted by hand before submitting an official inventory count.
- Saved entries live on one device and do not sync between devices.

## Files

- `index.html` is the entire app (HTML, CSS and JavaScript in one file).
- `README.md` is this file.
