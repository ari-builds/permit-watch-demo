# permit-watch-demo
Permit Watch demo, live Calgary homeowner permits

## Open permit fetchers

`fetchers/` contains a source registry and command line fetcher for 84 verified open permit sources across the US and Canada.

```bash
python3 fetchers/fetch.py --list
python3 fetchers/fetch.py --source us-ny-nyc --limit 100
python3 fetchers/fetch.py --test-all
```

See `fetchers/README.md` for source ids, filters, stale flags, and output formats.

## Contractors draft page

`contractors/index.html` is an unlinked draft product page for contractors. It uses the verified coverage counts from the source test and the canonical pricing ($1,500 setup plus 7.5% of closed leads, $1,500 setup refunded if not recouped in 90 days). Not linked from the live site yet.
