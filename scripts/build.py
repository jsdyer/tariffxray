#!/usr/bin/env python3
"""Publish the transcribed CRTC subset as a standalone static index."""
from decimal import Decimal
from page_metadata import publish_metadata
import json
from pathlib import Path
import re
import shutil

ROOT = Path(__file__).resolve().parent.parent
DATA = json.loads((ROOT / "data/approved-rates.json").read_text())
DIST = ROOT / "dist"
BELL = "https://www.bce.ca/regulatory/tariffs/bell-canada"
TELUS = "https://www.telus.com/en/about/policies-and-disclosures/tariffs"


ITEM = "https://assets.ctfassets.net/fltupc9ltp8m/43q6X0TMOEevt7CO2ChLck/bd682a81a3cbb650386af6e8d9f30b34/item236.pdf#page=8"


def row(table, name, kind, amount, unit, qualifier=""):
    carrier, region, item, interim, retro = DATA["markets"][table["market"]]
    order = table["order"]
    final = order == "2026-77"
    date = "2026-04-24" if final else interim
    status = "Final" if final else "Interim"
    money = f"${Decimal(amount):,.2f} CAD"
    explanation = {
        "Fibre access": "One fibre connection to the premises, including both directions. The network owner charges the competing internet provider.",
        "Capacity billing": (
            "Shared traffic capacity for fibre-to-the-node and fibre-to-the-premises customers."
            if carrier == "Bell Canada" else "The internet provider orders shared bandwidth across fibre customers."
        ),
        "Service charge": "A qualifying installation or move. The final order also covers eligible changes.",
    }[kind]
    summary = f"{explanation} {unit}."
    fields = {
        "Provider": carrier, "Who pays": "Internet provider buying wholesale network service", "Market": region, "Tariff item family": item, "Charge type": kind,
        "Amount": money, "Billing measure": unit, "Order": f"CRTC {order}", "Order status": status,
        "Order appendix date": date,
    }
    if qualifier:
        fields["Speed band"] = qualifier
    if final:
        fields["Retroactivity"] = (
            f"Final order discusses retroactive FTTP adjustments from {retro} for applicable interim amounts. "
            "It gives separate rules for temporary service and FTTN capacity."
        )
    western_high = final and table["market"] == "telus-west" and qualifier.startswith("1,501")
    if western_high:
        fields.pop("Retroactivity")
        summary = "Includes the listed residential 3/3 and 5/5 Gbps profiles. One monthly wholesale charge per line covers both directions. Shared capacity costs extra."
        fields["Residential example"] = "3 Gbps each way fits this band. A direct TELUS customer pays the agreed retail price. This wholesale amount adds nothing to that bill."
        fields["Speed approval"] = "Item 236.4 note 9 dates these higher speeds to April 24, 2026. Earlier interim rates shown here do not cover this band."
    alias = ("BC AB western Alberta British Columbia" if table["market"] == "telus-west" else
             "QC Quebec" if table["market"] == "telus-qc" else "ON QC Ontario Quebec")
    return {
        "market": table["market"],
        "title": f"{carrier} · {name}", "date": date, "kicker": f"{region} / {status}",
        "summary": summary, "highlight": money, "a": carrier, "b": kind, "c": region,
        "keywords": ("3 Gbps 3Gbps 3000 5 Gbps 5Gbps 5000 1501 " if western_high else "") + f"{alias} fibre fiber broadband wholesale {order} {item} {qualifier}",
        "fields": fields, "compare": f"{table['market']}:{kind}:{name}",
        "links": [
            {"label": f"CRTC order {order}", "url": DATA["proceedings"][order]},
            *([{"label":"TELUS Item 236, rates and conditions (PDF)", "url":ITEM}] if final and table["market"]=="telus-west" else []),
            {"label": f"{carrier} tariffs", "url": BELL if carrier == "Bell Canada" else TELUS},
        ],
    }


def add_tool_navigation(site):
    """Include the shared finder on standalone pages that lack the hub header."""
    script = '<script defer src="/assets/tool-finder.js" referrerpolicy="no-referrer"></script>'
    shared = ("/assets/tool-metrics.js", "/assets/tool-layout.js", "/assets/page-views.js",
              "/assets/tool-finder.js", "data-no-coolcode-layout")
    for path in site.rglob("*.html"):
        html = path.read_text(encoding="utf-8")
        if any(marker in html for marker in shared):
            continue
        if re.search(r"""http-equiv\s*=\s*["']?refresh""", html, re.I):
            continue
        updated = re.sub(r"</head\s*>", script + "\n</head>", html, count=1, flags=re.I)
        if updated != html:
            path.write_text(updated, encoding="utf-8")


def main():
    records = []
    for table in DATA["tables"]:
        records.extend(row(table, speed, "Fibre access", amount, "Per connection per month", speed)
                       for speed, amount in table["access"])
        records.append(row(table, "Capacity-based billing", "Capacity billing", table["capacity"],
                           "Per 100 Mbps per month"))
        for label, amount in zip(("Install or move without a site visit", "Install or move with a site visit"), table["install"], strict=True):
            records.append(row(table, label, "Service charge", amount, "One charge per eligible transaction"))
    if len(records) != 28:
        raise ValueError(f"Unexpected number of rate rows: {len(records)}")
    catalog = {
        "slug": "tariffxray", "coverage": f"{len(records)} published rate entries", "updated": DATA["checked"],
        "method": "Amounts are transcribed from the relevant appendices. A history appears for the same carrier, region and charge when the source scope matches. The final order specifies retroactive adjustments for some rates.",
        "facets": ["Carrier", "Charge type", "Market"],
        "final": [dict(t, label={"bell":"Bell · Ontario and Quebec", "telus-west":"TELUS · Alberta and B.C.", "telus-qc":"TELUS · Quebec"}[t["market"]]) for t in DATA["tables"] if t["order"]=="2026-77"],
        "examples": ["TELUS BC 3 Gbps", "TELUS BC", "Bell 5460", "capacity", "site visit"],
        "sources": [
            {"label": "2024 interim rate order", "url": DATA["proceedings"]["2024-261"]},
            {"label": "2026 final rate order", "url": DATA["proceedings"]["2026-77"]},
            {"label": "TELUS Item 236 for Alberta and B.C. (PDF)", "url": ITEM},
            {"label": "Bell Canada tariffs", "url": BELL},
            {"label": "TELUS tariffs", "url": TELUS},
        ],
        "records": records,
    }
    shutil.copytree(ROOT / "web", DIST, dirs_exist_ok=True)
    publish_metadata(DIST, "tariffxray", "Tariff X-Ray")
    add_tool_navigation(DIST)
    (DIST / "catalog.json").write_text(json.dumps(catalog, ensure_ascii=False, separators=(",", ":")))
    print(f"Tariff X-Ray: {len(records)} approved rate entries")


if __name__ == "__main__":
    main()
