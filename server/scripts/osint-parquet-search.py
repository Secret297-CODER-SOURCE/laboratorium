#!/usr/bin/env python3
"""Search a linked parquet dataset. Query/cell values are never printed."""
from __future__ import annotations

import json
import sys
from pathlib import Path


def _fail(message: str, code: int = 1) -> None:
    sys.stderr.write(message + "\n")
    sys.exit(code)


def _digits(value: str) -> str:
    return "".join(ch for ch in str(value) if ch.isdigit())


def _quote(name: str) -> str:
    return '"' + str(name).replace('"', '""') + '"'


def main() -> None:
    try:
        payload = json.load(sys.stdin)
    except Exception:
        _fail("invalid request")
    query = str(payload.get("query") or "").strip()
    record_id = payload.get("recordId")
    limit = int(payload.get("limit") or 20)
    limit = max(1, min(limit, 50))
    data = Path(str(payload.get("data") or ""))
    index = Path(str(payload.get("index") or ""))
    exact = Path(str(payload.get("exact") or ""))
    columns = [str(c) for c in (payload.get("columns") or []) if c and c != "_record_id"]
    if not data.is_file():
        json.dump({"hits": []}, sys.stdout)
        return
    if record_id is None and len(query) < 2:
        json.dump({"hits": []}, sys.stdout)
        return
    try:
        import duckdb
    except ImportError:
        _fail("duckdb missing")

    con = duckdb.connect()
    con.execute("SET threads TO 2")
    con.execute("SET memory_limit='2GB'")
    con.execute("SET preserve_insertion_order=false")
    needle = query.casefold()
    digits = _digits(query)
    ids: list[int] = []
    if record_id is not None:
        try:
            ids = [int(record_id)]
        except (TypeError, ValueError):
            json.dump({"hits": []}, sys.stdout)
            return

    def take_ids(sql: str, params: list) -> None:
        nonlocal ids
        if ids:
            return
        try:
            ids = [int(r[0]) for r in con.execute(sql, params).fetchall() if r and r[0] is not None]
        except Exception:
            ids = []

    if exact.is_file() and exact.stat().st_size > 64:
        take_ids(
            'SELECT DISTINCT "_record_id" FROM read_parquet(?) WHERE "key" = ? LIMIT ?',
            [str(exact), query, limit],
        )
        if not ids and digits and len(digits) >= 7:
            take_ids(
                'SELECT DISTINCT "_record_id" FROM read_parquet(?) WHERE "key" = ? OR contains("key", ?) LIMIT ?',
                [str(exact), digits, digits, limit],
            )
        if not ids and "@" in query:
            take_ids(
                'SELECT DISTINCT "_record_id" FROM read_parquet(?) WHERE contains(lower("key"), ?) LIMIT ?',
                [str(exact), needle, limit],
            )

    if not ids and index.is_file() and index.stat().st_size > 64:
        take_ids(
            'SELECT "_record_id" FROM read_parquet(?) WHERE contains(lower(CAST("content" AS VARCHAR)), ?) LIMIT ?',
            [str(index), needle, limit],
        )
        if not ids and len(digits) >= 7:
            take_ids(
                'SELECT "_record_id" FROM read_parquet(?) WHERE contains(CAST("digits" AS VARCHAR), ?) LIMIT ?',
                [str(index), digits, limit],
            )

    if not ids:
        json.dump({"hits": []}, sys.stdout)
        return

    cols = ", ".join(_quote(c) for c in ["_record_id", *columns[:48]])
    placeholders = ",".join("?" for _ in ids)
    cur = con.execute(
        f"SELECT {cols} FROM read_parquet(?) WHERE \"_record_id\" IN ({placeholders})",
        [str(data), *ids],
    )
    names = [d[0] for d in cur.description]
    hits = []
    for row in cur.fetchall():
        rec = dict(zip(names, row))
        record_id = rec.pop("_record_id", None)
        fields = {}
        for key, value in rec.items():
            if value is None or value is True or value is False:
                if value is True or value is False:
                    fields[key] = "1" if value else "0"
                continue
            text = str(value)
            if not text.strip():
                continue
            fields[key] = text[:400]
        hits.append({"record_id": record_id, "fields": fields})
    json.dump({"hits": hits}, sys.stdout, ensure_ascii=False)


if __name__ == "__main__":
    try:
        main()
    except Exception:
        _fail("search failed")
