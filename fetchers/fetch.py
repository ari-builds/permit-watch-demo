#!/usr/bin/env python3
"""Permit Watch fetchers for verified open permit sources.

Usage:
  python3 fetchers/fetch.py --list
  python3 fetchers/fetch.py --info us-ny-nyc
  python3 fetchers/fetch.py --source us-ny-nyc --limit 100
  python3 fetchers/fetch.py --source us-ny-nyc --limit 100 --jsonl
  python3 fetchers/fetch.py --test-all
"""

import argparse
import csv
import io
import json
import os
import sys
import time

import requests

HERE = os.path.dirname(os.path.abspath(__file__))
REGISTRY = os.path.join(HERE, 'sources.json')
USER_AGENT = 'PermitWatch-Fetcher/1.0 (open data client; +https://ari-builds.github.io/permit-watch-demo/)'
S = requests.Session()
S.headers['User-Agent'] = USER_AGENT


def load_sources():
    with open(REGISTRY, 'r', encoding='utf-8') as f:
        data = json.load(f)
    return data.get('sources', [])


def get_source(source_id):
    for src in load_sources():
        if src['id'] == source_id:
            return src
    raise KeyError(f'unknown source id: {source_id}')


def guess_date_field(src):
    fields = src.get('fields') or []
    best = None
    for f in fields:
        lf = f.lower()
        if any(x in lf for x in ('expir', 'final', 'complete', 'close', 'cancel', 'void', 'update', 'edit', 'created', 'status', 'year')):
            continue
        score = 0
        if 'issue' in lf and 'date' in lf:
            score = 100
        elif 'issued' in lf:
            score = 95
        elif ('applied' in lf or 'filed' in lf or 'filing' in lf) and 'date' in lf:
            score = 80
        elif ('open' in lf or 'enter' in lf) and ('date' in lf or lf in ('opened', 'opend')):
            score = 70
        elif 'date' in lf:
            score = 50
        if score and (best is None or score > best[0]):
            best = (score, f)
    return best[1] if best else None


def request_json(url, params=None, timeout=30):
    r = S.get(url, params=params, timeout=timeout)
    if r.status_code != 200:
        raise RuntimeError(f'HTTP {r.status_code} from {r.url}: {r.text[:160]}')
    try:
        return r.json()
    except ValueError as e:
        raise RuntimeError(f'non-JSON response from {r.url}: {r.text[:160]}') from e


def fetch_socrata(src, limit, offset=0, where=None, order=None, timeout=30):
    params = {'$limit': min(limit, 50000), '$offset': offset}
    if where:
        params['$where'] = where
    if not order:
        df = guess_date_field(src)
        order = (df + ' DESC') if df else None
    if order:
        params['$order'] = order
    rows = request_json(src['query_url'], params=params, timeout=timeout)
    if not isinstance(rows, list):
        raise RuntimeError('unexpected Socrata response shape')
    return rows[:limit], {'http': 200, 'rows': len(rows[:limit])}


def fetch_arcgis(src, limit, offset=0, where=None, order=None, timeout=30):
    url = src.get('layer_url') or src['query_url']
    rows = []
    remaining = limit
    cur_offset = offset
    http = 200
    if not order:
        df = guess_date_field(src)
        order = (df + ' DESC') if df else None
    while remaining > 0:
        page_size = min(2000, remaining)
        params = {
            'where': where or '1=1',
            'outFields': '*',
            'returnGeometry': 'false',
            'resultRecordCount': page_size,
            'resultOffset': cur_offset,
            'f': 'json',
        }
        if order:
            params['orderByFields'] = order
        r = S.get(url + '/query', params=params, timeout=timeout)
        http = r.status_code
        if r.status_code != 200:
            raise RuntimeError(f'HTTP {r.status_code} from {r.url}: {r.text[:160]}')
        try:
            j = r.json()
        except ValueError as e:
            raise RuntimeError(f'non-JSON response from {r.url}: {r.text[:160]}') from e
        if j.get('error'):
            raise RuntimeError('ArcGIS error: ' + str(j['error'].get('message'))[:160])
        feats = j.get('features') or []
        batch = [f.get('attributes') or {} for f in feats]
        rows.extend(batch)
        remaining -= len(batch)
        cur_offset += len(batch)
        if not batch:
            break
        if len(batch) < page_size and not j.get('exceededTransferLimit'):
            break
        if len(rows) >= 20000 and limit > 20000:
            break
    return rows[:limit], {'http': http, 'rows': len(rows[:limit])}


def fetch_ods(src, limit, offset=0, timeout=30):
    url = src['query_url']
    rows = []
    cur_offset = offset
    remaining = limit
    http = 200
    while remaining > 0:
        page_size = min(100, remaining)
        r = S.get(url, params={'limit': page_size, 'offset': cur_offset}, timeout=timeout)
        http = r.status_code
        if r.status_code != 200:
            raise RuntimeError(f'HTTP {r.status_code} from {r.url}: {r.text[:160]}')
        try:
            j = r.json()
        except ValueError as e:
            raise RuntimeError(f'non-JSON response from {r.url}: {r.text[:160]}') from e
        batch = j.get('results') or []
        rows.extend(batch)
        remaining -= len(batch)
        cur_offset += len(batch)
        total = j.get('total_count')
        if not batch or (total is not None and cur_offset >= total):
            break
    return rows[:limit], {'http': http, 'rows': len(rows[:limit]), 'total': total}


def fetch_ckan(src, limit, offset=0, where=None, sort=None, timeout=30):
    url = src['query_url']
    rows = []
    cur_offset = offset
    remaining = limit
    http = 200
    total = None
    while remaining > 0:
        page_size = min(1000, remaining)
        params = {'resource_id': src['resource_id'], 'limit': page_size, 'offset': cur_offset}
        if sort:
            params['sort'] = sort
        if where:
            params['filters'] = json.dumps({'q': where})
        r = S.get(url, params=params, timeout=timeout)
        http = r.status_code
        if r.status_code != 200:
            raise RuntimeError(f'HTTP {r.status_code} from {r.url}: {r.text[:160]}')
        try:
            j = r.json()
        except ValueError as e:
            raise RuntimeError(f'non-JSON response from {r.url}: {r.text[:160]}') from e
        if not j.get('success', True):
            raise RuntimeError('CKAN error: ' + str(j.get('error'))[:160])
        result = j.get('result') or {}
        batch = result.get('records') or []
        total = result.get('total')
        rows.extend(batch)
        remaining -= len(batch)
        cur_offset += len(batch)
        if not batch or (total is not None and cur_offset >= total):
            break
    return rows[:limit], {'http': http, 'rows': len(rows[:limit]), 'total': total}


def fetch_csv(src, limit, offset=0, timeout=60):
    r = S.get(src['download_url'], timeout=timeout)
    if r.status_code != 200:
        raise RuntimeError(f'HTTP {r.status_code} from {r.url}: {r.text[:160]}')
    text = r.content.decode('utf-8-sig', errors='replace').replace('\r\n', '\n').replace('\r', '\n')
    rows = list(csv.DictReader(io.StringIO(text)))
    sliced = rows[offset:offset + limit]
    return sliced, {'http': 200, 'rows': len(sliced), 'total': len(rows)}


def fetch_source(src, limit=100, offset=0, where=None, order=None, sort=None, timeout=30):
    kind = src['kind']
    if kind == 'socrata':
        return fetch_socrata(src, limit, offset, where=where, order=order, timeout=timeout)
    if kind == 'arcgis':
        return fetch_arcgis(src, limit, offset, where=where, order=order, timeout=timeout)
    if kind == 'ods':
        return fetch_ods(src, limit, offset, timeout=timeout)
    if kind == 'ckan':
        return fetch_ckan(src, limit, offset, where=where, sort=sort, timeout=timeout)
    if kind == 'csv':
        return fetch_csv(src, limit, offset, timeout=timeout)
    raise RuntimeError(f'unsupported source kind: {kind}')


def emit(rows, fmt):
    if fmt == 'jsonl':
        for row in rows:
            print(json.dumps(row, ensure_ascii=False))
    elif fmt == 'csv':
        if not rows:
            return
        keys = list(rows[0].keys())
        w = csv.DictWriter(sys.stdout, fieldnames=keys, extrasaction='ignore')
        w.writeheader()
        for row in rows:
            w.writerow(row)
    else:
        print(json.dumps(rows, indent=2, ensure_ascii=False))


def cmd_list(as_json=False):
    sources = load_sources()
    if as_json:
        print(json.dumps(sources, indent=2, ensure_ascii=False))
        return
    print(f"{'ID':34} {'LOC':6} {'TYPE':15} {'STALE':5} NAME")
    for s in sorted(sources, key=lambda x: (x['country'], x['state'], x['id'])):
        loc = s['country'] + '-' + s['state']
        print(f"{s['id']:34} {loc:6} {s['portal_type'][:15]:15} {'yes' if s.get('stale') else 'no':5} {s['name']}")


def cmd_test_all(timeout=30):
    sources = load_sources()
    failures = []
    stale_count = 0
    print(f"Testing {len(sources)} sources with limit=2...")
    for i, src in enumerate(sources, 1):
        t0 = time.time()
        marker = ' [stale]' if src.get('stale') else ''
        try:
            rows, meta = fetch_source(src, limit=2, timeout=timeout)
            if not rows:
                raise RuntimeError('0 rows returned')
            stale_count += 1 if src.get('stale') else 0
            print(f"{i:2}/{len(sources)} OK   {src['id']:34} rows={len(rows)} total={meta.get('total')}{marker} ({time.time()-t0:.1f}s)", flush=True)
        except Exception as e:
            failures.append((src['id'], str(e)))
            print(f"{i:2}/{len(sources)} FAIL {src['id']:34} {str(e)[:120]}{marker} ({time.time()-t0:.1f}s)", flush=True)
    print(f"\nPassed {len(sources) - len(failures)}/{len(sources)}; stale flagged: {stale_count}")
    if failures:
        print('Failures:')
        for sid, err in failures:
            print(f'  {sid}: {err}')
        return 1
    return 0


def main():
    p = argparse.ArgumentParser(description='Fetch open building permit records from verified portal APIs.')
    p.add_argument('--list', action='store_true', help='list all registered sources')
    p.add_argument('--list-json', action='store_true', help='print source registry as JSON')
    p.add_argument('--info', metavar='ID', help='show registry entry for one source')
    p.add_argument('--source', metavar='ID', help='fetch rows from one source')
    p.add_argument('--limit', type=int, default=100, help='number of rows to return (default 100)')
    p.add_argument('--offset', type=int, default=0, help='starting offset (default 0)')
    p.add_argument('--where', help='server-side where/filter string for Socrata or ArcGIS')
    p.add_argument('--order', help='server-side order for Socrata or ArcGIS (example: issued_date DESC)')
    p.add_argument('--sort', help='server-side sort for CKAN datastore_search (example: issued_date desc)')
    p.add_argument('--format', choices=['json', 'jsonl', 'csv'], default='json', help='output format (default json)')
    p.add_argument('--timeout', type=int, default=30, help='request timeout in seconds (default 30)')
    p.add_argument('--test-all', action='store_true', help='fetch 2 rows from every source and report pass/fail')
    args = p.parse_args()

    if args.list:
        cmd_list()
        return 0
    if args.list_json:
        cmd_list(as_json=True)
        return 0
    if args.info:
        try:
            src = get_source(args.info)
        except KeyError as e:
            print(str(e), file=sys.stderr)
            return 2
        print(json.dumps(src, indent=2, ensure_ascii=False))
        return 0
    if args.test_all:
        return cmd_test_all(timeout=args.timeout)
    if not args.source:
        p.print_help()
        return 2
    if args.limit < 1:
        print('--limit must be 1 or greater', file=sys.stderr)
        return 2
    try:
        src = get_source(args.source)
    except KeyError as e:
        print(str(e), file=sys.stderr)
        return 2
    if src.get('stale'):
        print(f"note: {src['id']} is flagged stale: {src.get('notes', '')}", file=sys.stderr)
    try:
        rows, meta = fetch_source(src, limit=args.limit, offset=args.offset, where=args.where,
                                  order=args.order, sort=args.sort, timeout=args.timeout)
    except Exception as e:
        print(f"error: {e}", file=sys.stderr)
        return 1
    emit(rows, args.format)
    return 0


if __name__ == '__main__':
    sys.exit(main())
