# Permit Watch fetchers

Working fetchers for 84 verified open permit sources across 46 US jurisdictions (45 states plus DC) and 7 Canadian provinces. Every source returned HTTP 200 with live rows in the 2026-12-20 test.

## Files

- `sources.json` - source registry with ids, endpoints, fields, update notes, and stale flags
- `fetch.py` - command line fetcher for Socrata/SODA, ArcGIS REST, CKAN datastore, OpenDataSoft, and CSV sources

## Requirements

Python 3 and `requests`.

```bash
python3 -m pip install requests
```

## Usage

List sources:

```bash
python3 fetchers/fetch.py --list
```

Fetch up to 100 rows from a source (Socrata and ArcGIS default to newest issued date when a date field is detected):

```bash
python3 fetchers/fetch.py --source us-ny-nyc --limit 100
```

Filter and sort where supported by the portal:

```bash
python3 fetchers/fetch.py --source us-az-mesa --limit 50 --where "issued_date >= '2026-12-01'" --order "issued_date DESC"
```

Print source metadata:

```bash
python3 fetchers/fetch.py --info us-ca-san-francisco
```

Output JSON Lines or CSV:

```bash
python3 fetchers/fetch.py --source us-tx-austin --limit 25 --format jsonl
python3 fetchers/fetch.py --source us-tx-austin --limit 25 --format csv
```

Test every registered source with a 2-row live fetch:

```bash
python3 fetchers/fetch.py --test-all
```

## Source ids

Ids use `us-<state>-<city-or-agency>` and `ca-<province>-<city>`. Examples: `us-ny-nyc`, `us-ca-san-francisco`, `us-il-chicago`, `us-tx-austin`, `ca-ab-calgary-building`, `ca-bc-vancouver`, `ca-on-toronto`.

## Stale and limited sources

The following ids are kept for completeness but flagged `"stale": true` in `sources.json`. Do not use them for live lead claims without a newer feed:

- `us-al-montgomery` - latest issued 2024-03-01
- `us-de-delaware` - latest permit year 2018
- `us-hi-honolulu` - dataset ends June 30, 2025
- `us-me-scarborough` - 2022 snapshot
- `us-mn-saint-paul` - latest issued 2025-06-30 (Minneapolis is current)
- `us-ms-gulfport` - last data edit 2025-01-17
- `us-mt-bozeman` - last data edit 2017-08-11 (use `us-mt-missoula` for current Montana data)
- `us-nm-albuquerque` - latest issued 2025-01-16
- `us-ri-providence` - dataset ends 2018
- `us-nd-fargo` - 2025 permit year only (Bismarck is separate)
- `us-sc-charleston` - 2025 permit year only
- `us-ut-provo` - planning applications only, not building permits
- `us-wi-milwaukee` - CSV snapshot, latest issued 2026-06-15

Partial geography feeds cover only the named city or county, not the whole state or province. Check `jurisdiction` in `sources.json` before treating a count as statewide.

## Notes

- ArcGIS fetch uses the resolved layer URL and paginates with `resultOffset` up to the requested `--limit`. Large services such as NYC, Las Vegas, and Austin are huge; start with a small limit and a `--where` filter.
- Socrata fetch supports `$where` and `$order` through `--where` and `--order`.
- CKAN fetch uses `datastore_search`. Toronto active permits and Montreal work through the datastore resources listed in `sources.json`.
- Milwaukee is a CSV download because the CKAN datastore table is empty while the CSV resource has 16,685 rows.
- Ottawa's monthly permit report is Excel only and is not part of this registry.
