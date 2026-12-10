# Date & Time Utilities

A suite of sixteen date and time utilities that run entirely in the browser, with no backend, no build step and no third-party runtime network requests.

## Overview

Date & Time Utilities is a single-page application providing a collection of independent tools for converting, calculating, generating, referencing, formatting and displaying dates and times. Each tool is self-contained and accessible from a shared dashboard and navigation panel.

## Contents

- 16 tools across 6 groups: Conversion, Calculation, Generation, Reference, Formatting, Clocks
- A shared dashboard, theme toggle, and data export/import/clear controls
- No vendored third-party libraries — every tool is implemented with native JavaScript and the `Intl` API

## Features

- **Dashboard** listing every tool, grouped and searchable by browsing
- **Light and dark themes**, following the system preference by default, togglable and persisted
- **Export / Import / Clear** for all locally saved tool inputs and preferences, as a single JSON file
- **Per-tool input persistence** — most tool inputs are remembered between visits (secrets and file inputs are never persisted)
- **Responsive layout** with a collapsible navigation panel on narrow screens
- **Accessible by default**: labelled form controls, visible focus states, `aria-live` result regions, keyboard navigable

## Tools

### Conversion

| Tool | Capabilities | Dependencies |
|---|---|---|
| Timestamp Converter | Converts between Unix seconds, Unix milliseconds, ISO 8601 and a human-readable string in a chosen timezone | Native (`Intl`) |
| Timezone Converter | Converts a wall-clock date/time from one IANA timezone to another, showing UTC offsets | Native (`Intl`) |
| Date Format Converter | Parses ISO 8601, RFC 2822, US (MM/DD/YYYY) or EU (DD/MM/YYYY) dates and reformats with a custom token pattern, with selectable locale for month names | Native (`Intl`) |

### Calculation

| Tool | Capabilities | Dependencies |
|---|---|---|
| Date Difference | Computes the difference between two date/times as a calendar breakdown (years/months/days/hours/minutes/seconds) and as totals (days, weeks, hours, minutes, seconds) | Native |
| Add/Subtract Time | Adds or subtracts years, months, days, hours and minutes from a date/time | Native |
| Age Calculator | Computes exact age in years/months/days from a birth date and an optional reference date, plus days until the next birthday | Native |
| Business Days Calculator | Counts business days between two dates, or adds/subtracts a number of business days from a start date, excluding weekends and an optional holiday list, with configurable weekend days | Native |

### Generation

| Tool | Capabilities | Dependencies |
|---|---|---|
| Countdown/Countup Timer | Shows a live countdown to a future date/time or elapsed time since a past one, updating every second | Native |
| Random Date Generator | Generates one or more random dates/times within a specified range | Native |
| Recurring Date Generator | Generates up to 500 occurrences of a daily, weekly, monthly or yearly recurrence, stopping after a count or at an end date; rule configurations can be saved under a name and reloaded | Native |

### Reference

| Tool | Capabilities | Dependencies |
|---|---|---|
| Calendar Viewer | Renders a month/year calendar grid, optionally highlighting a specific date and marking today | Native |
| Day/Week/ISO Info | Reports weekday, day of year, week of year, ISO 8601 week number, quarter, days in month and leap year status for a date | Native |
| Cron Expression Parser | Parses a standard 5-field cron expression into a human-readable description and lists the next upcoming run times (scanned up to 2 years ahead) | Native |

### Formatting

| Tool | Capabilities | Dependencies |
|---|---|---|
| Duration Formatter | Converts raw seconds into a readable duration (e.g. "2d 4h 15m") and parses a readable duration back into seconds | Native |
| Relative Time Formatter | Formats a date/time relative to now or another reference time (e.g. "3 hours ago", "in 2 days"), with a selectable locale | Native (`Intl.RelativeTimeFormat`) |

### Clocks

| Tool | Capabilities | Dependencies |
|---|---|---|
| Multi-Timezone Clock | Displays live, continuously updating clocks for a user-managed list of timezones, persisted between visits | Native (`Intl`) |

## Getting Started

Navigate to the project folder:

```bash
cd date-time-util
```

The application must be served over HTTP(S); opening `index.html` directly via `file://` will not work because browsers block ES module imports from the file system.

From the project directory, using any static file server, for example:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in a browser.

The project also works unchanged when hosted on GitHub Pages or any other static host.

## Vendored Dependencies

This suite uses no vendored third-party libraries. Every tool is implemented with vanilla JavaScript and browser-native APIs (`Date`, `Intl.DateTimeFormat`, `Intl.RelativeTimeFormat`, `Intl.supportedValuesOf`). There is no `vendor/` directory in this project.

## Project Structure

```
date-time-util/
├── index.html
├── README.md
├── css/
│   └── style.css
├── js/
│   ├── app.js
│   ├── ui.js
│   ├── storage.js
│   ├── components/
│   │   ├── dashboard.js
│   │   ├── tool-view.js
│   │   ├── timestamp-converter.js
│   │   ├── timezone-converter.js
│   │   ├── date-format-converter.js
│   │   ├── date-difference.js
│   │   ├── add-subtract-time.js
│   │   ├── age-calculator.js
│   │   ├── business-days-calculator.js
│   │   ├── countdown-timer.js
│   │   ├── random-date-generator.js
│   │   ├── recurring-date-generator.js
│   │   ├── calendar-viewer.js
│   │   ├── day-week-info.js
│   │   ├── cron-parser.js
│   │   ├── duration-formatter.js
│   │   ├── relative-time-formatter.js
│   │   └── multi-timezone-clock.js
│   └── tools/
│       ├── timestamp-converter.js
│       ├── timezone-converter.js
│       ├── date-format-converter.js
│       ├── date-difference.js
│       ├── add-subtract-time.js
│       ├── age-calculator.js
│       ├── business-days-calculator.js
│       ├── countdown-timer.js
│       ├── random-date-generator.js
│       ├── recurring-date-generator.js
│       ├── calendar-viewer.js
│       ├── day-week-info.js
│       ├── cron-parser.js
│       ├── duration-formatter.js
│       ├── relative-time-formatter.js
│       └── multi-timezone-clock.js
```

## Module Responsibilities

- **`app.js`** — holds the tool registry (grouped) and the application interface passed to every component: `state` (persisted key/value under a `state:` prefix), `storage` (the raw storage module), `notify`/`onNotify` (toast messaging), and `getTool`.
- **`ui.js`** — hash-based routing, mounting/unmounting the active component, navigation rendering, theme management, and the export/import/clear controls. Unmounts the previous component before mounting the next; an empty or unrecognized hash opens the dashboard.
- **`storage.js`** — the only module that touches `localStorage`. Exposes `get`, `set`, `remove`, `exportAll`, `importAll`, `clearAll`, all namespaced under a `date-time-util:` prefix and wrapped in `try/catch`.
- **`components/dashboard.js`** — renders the grouped tool cards on the dashboard.
- **`components/tool-view.js`** — the shared factory (`createToolView`) used by most tools; renders labelled inputs, a result block with `aria-live`, an optional rich output area, a Copy button and an optional Regenerate button.
- **`components/multi-timezone-clock.js`** — the one custom component that implements `mount`/`unmount` directly rather than using `createToolView`, because it needs a dynamic, user-editable list of clocks and a continuously ticking display.
- **`tools/*.js`** — pure logic modules with no DOM dependency, each independently testable in Node.

## Architecture

Each standard tool is defined as a component built with `createToolView(config)`, where `config` includes:

- `id`, `title`, `description`
- `inputs`: an array of `{ name, label, type, options?, default?, persist? }` field descriptors (`text`, `textarea`, `select`, `number`, `checkbox`, `file`)
- `run(values)`: returns a string, or `{ text, rich(el) }` for tools needing custom DOM output (e.g. the Calendar Viewer's table)
- `refresh`: optional; `{ intervalMs }` enables auto re-running on a timer (used by the Countdown/Countup Timer), or `true` to show a Regenerate button without auto-refresh (used by the Random Date Generator)

`tool-view.js` handles input collection, persistence (skipping `persist: false` and file fields), stale-result discarding via a run token, and the empty/loading/success/error result states.

Two components do not rely solely on this factory:

- The **Multi-Timezone Clock** implements `mount(container, app)`/`unmount()` directly, since its state (a list of zones) and live-updating card layout do not fit the single-result-per-run model.
- The **Recurring Date Generator** wraps a standard `createToolView` instance with an additional "Saved Rules" panel (also implementing `mount`/`unmount` directly), letting a rule configuration be saved under a name, reloaded (by writing values back into the wrapped tool-view's inputs and dispatching `input` events), or deleted. Saved rules are stored under their own key via `app.storage`, separate from the tool's own per-field persistence.

## Adding a Tool

1. Add a pure logic module under `js/tools/<tool-name>.js`, independently testable in Node.
2. Add a component under `js/components/<tool-name>.js` wrapping the logic in `createToolView` (or a custom component if the interaction model doesn't fit).
3. Add a registry entry to `js/app.js`, in the appropriate group, adjacent to related tools.
4. Add a row to the appropriate group table in this README.
5. Add Node tests for the new logic module and re-run the full test suite.

## Data and Privacy

All data stays in the browser's `localStorage`, namespaced under `date-time-util:`. No analytics, telemetry, or data transmission of any kind occurs. File inputs and any field marked `persist: false` are never saved. The Export control downloads all saved data as a JSON file; Import restores from such a file; Clear removes only this suite's saved keys, after confirmation.

## Browser Support

Requires a modern evergreen browser with support for ES modules, `Intl.DateTimeFormat`, and `Intl.RelativeTimeFormat`. `Intl.supportedValuesOf` (used to populate full IANA timezone lists) is supported in recent versions of Chrome, Edge, Firefox and Safari; in its absence, timezone selectors fall back to a short list (Local, UTC).

## Limitations

- The Cron Expression Parser scans minute-by-minute up to 2 years ahead to find upcoming run times; expressions whose next match falls beyond that window will report an error.
- The Recurring Date Generator caps output at 500 occurrences.
- Timezone conversion uses a standard two-step `Intl`-based algorithm; it does not special-case the rare ambiguous or skipped wall-clock times that occur exactly at a DST transition.
- Saved recurring-date rules are stored as raw field strings and are not validated until loaded and run; a saved rule that no longer parses (e.g. an edited field that doesn't match the expected format) will surface its error only when run.
- The browser UI (rendering, navigation, live updates, accessibility behavior) is not covered by the Node test suite described below; manual verification in a browser is required for those aspects.

## Roadmap

- Weekday names (not just numbers) in the Business Days Calculator's weekend-day input
- Export/import of individual saved recurring-date rules alongside the suite-wide data export
