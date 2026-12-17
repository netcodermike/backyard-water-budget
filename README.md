# Backyard Water Budget

Model rain capture, overflow, irrigation demand and shortages across an ordered series of days.

![Sample run from Backyard Water Budget](docs/demo.webp)

## Run

Install Node.js 22 or newer. Run these commands from the repository root.

```sh
node app.mjs sample.json
```

Replace `sample.json` with a JSON file following the same structure. The app prints a JSON report to standard output.

Each day supplies [rain in millimeters, water demand in liters]. Rain arrives before demand. One millimeter on one square meter yields one liter before losses. Enter a capture efficiency from 0 to 1. The model is a planning estimate.

## Verify

Run `python check.py` with Python 3.11 or newer after the build step when applicable. The check verifies the bundled scenario and confirms that an invalid input returns an error.

## Report field `suppliedLiters`

Totals demand actually served by the tank, including starting water and excluding spills. Input files can use UTF-8 with or without a byte order mark.
