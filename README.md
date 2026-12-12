# Stock Count Tools

Two small, single-page web apps built to speed up repetitive stock counting and auditing. Each one runs in the browser, works well on a phone, and can be added to an iPhone home screen like a normal app.

| App | Address | File |
| --- | --- | --- |
| Quick Stock Count | the main page | `index.html` |
| Audit Check | `/audit_check.html` | `audit_check.html` |

They are separate apps. Each keeps its own saved data and settings. A switch bar at the top of each page moves between them, so only one home-screen icon is needed.

---

## Quick Stock Count

Estimates how much stock is on a pallet without counting every case by hand.

**What it does**

Enter how the pallet is stacked and how the product is packaged, and the app calculates:

- **Total outer cases** on the pallet
- **Sellable packs** (cases x packs per case)
- **Individual items** (packs x items per pack)

Every result shows its working, for example `10 x 6 + 5 = 65 cases`, so each number can be double-checked at a glance.

**How to use it**

1. Optionally type a product name.
2. Enter cases on a full layer, number of full layers, and any cases on a partial layer.
3. Enter sellable packs per case and individual items per pack.
4. Read the totals and the maths underneath.
5. Tap **Add to tally** to log the pallet and build a running total.

**Features**

- Large +/- buttons and a numeric keypad for one-handed use
- Running tally that merges repeated entries for the same product
- Undo for removed entries and cleared tallies
- Warning when a number looks unusually large (likely a typo)
- Copy a single count, the whole tally, or the tally as CSV for a spreadsheet

---

## Audit Check

Compares what you find on the floor with what the system says, and tells you whether the gap is big enough to worry about. It works one item at a time.

**What it does**

1. Enter the quantity the system says you have, and whether it is in cases, packs, or items.
2. Count the item using one block per pallet or location (cases on a full layer, full layers, partial layer). Add as many pallets as you need.
3. See the result:
   - **Matches**, **Probably fine**, or **Count again**
   - How far off you are, in units and as a percentage
   - **Chance it is just estimating error** (High, Medium or Low)
4. Tap **Show the maths** to see every calculation.
5. Tap **Save & next** to keep the result in the saved list and move on to the next item.

**Why the estimating-error rating exists**

You cannot see inside a pallet, so every count is an estimate based on the top layer multiplied by the number of layers. A small gap is often just one layer holding one case more or less than expected. The rating compares the gap with how much error that kind of estimate could realistically cause, so small differences can be ignored and large ones can be investigated.

**Settings** (small circle icon at the top right)

- Appearance: Auto, Light or Dark
- Colour: green, blue, purple, amber or slate
- Tolerances: how many percent and layers off before an item is flagged, and how many cases each layer could be off by

**Saved items**

Saved items stay on the device. **Copy all** pastes into a spreadsheet, one item per row.

---

## Running on an iPhone

Open each address in Safari, tap **Share**, then **Add to Home Screen**. Do this separately for each app to get two icons.

## Your data

Everything runs in the browser. Entries and settings are saved only on the device you are using. Nothing is sent to a server, and no account is needed. Clearing browser or app data will erase saved entries.

## Limitations

- Results are **estimates**. Counts assume every full layer holds the same number of cases.
- Mixed stacking, damaged cases, or unusual pallets should be counted by hand before submitting an official inventory count.
- Saved entries live on one device and do not sync between devices.

## Files

- `index.html`: Quick Stock Count
- `audit_check.html`: Audit Check
- `README.md`: this file
