# global_data/

This folder holds bundled, static reference datasets that a tool can offer
as a loadable starting point. A "Load preset" control in the relevant tool
fetches the matching file locally (no live network request) and populates
editable fields; nothing here is ever fetched from a remote server.

```
global_data/
  tax-brackets/{region}-2026.json          # progressive income tax brackets
  retirement-limits/{region}-2026.json     # annual retirement contribution reference limit
  capital-gains-rates/{region}-2026.json   # short-/long-term capital gains rates
```

Regions covered (file prefix): `us`, `in` (India), `cn` (China), `jp`
(Japan), `kr` (South Korea), `uk`, `de` (Germany), `fr` (France).

**Accuracy note:** the US income tax bracket figures were verified against
current 2026 reporting at the time of writing. Every other figure in this
folder — all retirement limits, all capital gains rates, and the non-US tax
brackets — is a representative approximation based on recently known public
rates, not a freshly verified figure. Tax and pension rules are complex,
change often, and vary by filing status, region/state, and personal
circumstances. Each file carries a `note` and `source`/`asOf` field
describing its basis and limitations. Always verify against an official or
current source before relying on these figures, and treat the "Load preset"
feature as a starting point to edit, not a finished answer.

Germany's dataset in particular is a simplified step approximation of a
continuous progressive formula; see that file's `note` for detail.
