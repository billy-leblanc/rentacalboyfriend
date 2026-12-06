"""
Cal Boy Friend: rough world TAM across big college cities, with prices scaled to local incomes.
Run: python3 research/market/tam_world.py   (run tam_bigcities.py first; it writes big_cities.csv)

Students:
  US     25 biggest college metros (tam_bigcities.py, IPEDS fall 2023)
  UK     14 cities (tam_uk.py, HESA 2024/25)
  AUS    6 cities (tam_australia.py, Dept. of Education 2025)
  Europe Eurostat educ_uoe_enrt06 (students in tertiary education by NUTS 2 region), bachelor +
         master + doctoral (ISCED 6-8; short-cycle ISCED 5 left out, like US community colleges),
         latest year each region reports. Munich: Germany only reports by state (all of Bavaria),
         so Munich = LMU + TUM from the universities' own published counts.
Prices: a $40 US booking and $5 fee, scaled by World Bank GNI per capita (Atlas, current US$, 2025,
indicator NY.GNP.PCAP.CD), capped at the US level (never priced above the US).
"""
import csv
import json
import os
import urllib.request

import tam_australia
import tam_uk
from tam import ASSUMPTIONS, SPEND_PER_BOOKING, money

HERE = os.path.dirname(os.path.abspath(__file__))
EUROSTAT = ('https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/educ_uoe_enrt06'
            '?format=JSON&lang=EN&sex=T&geo=FR10&geo=NL32&geo=IE06&geo=CH04&geo=DK01&sinceTimePeriod=2022')
WORLD_BANK = ('https://api.worldbank.org/v2/country/USA;FRA;NLD;IRL;DEU;CHE;DNK;GBR;AUS/indicator/'
              'NY.GNP.PCAP.CD?format=json&date=2025&per_page=50')
EU_CITIES = {  # region code -> (city, country)
    'FR10': ('Paris (Ile-de-France)', 'FRA'), 'NL32': ('Amsterdam (Noord-Holland)', 'NLD'),
    'IE06': ('Dublin (Eastern and Midland)', 'IRL'), 'CH04': ('Zurich (canton)', 'CHE'),
    'DK01': ('Copenhagen (Capital Region)', 'DNK'),
}
MUNICH = {  # university's own published headcount, winter semester 2025/26
    'LMU Munich': (52658, 'https://www.lmu.de/de/die-lmu/die-lmu-auf-einen-blick/zahlen-und-fakten/'),
    'TU Munich': (51954, 'https://www.tum.de/en/about-tum/facts-and-figures/tum-in-figures (as of 1 Dec 2025)'),
}


def get_json(url):
    with urllib.request.urlopen(url, timeout=90) as r:
        return json.load(r)


def eurostat():
    d = get_json(EUROSTAT)
    dims, sizes = d['id'], d['size']
    idx = {k: d['dimension'][k]['category']['index'] for k in dims}

    def val(**kw):
        pos = 0
        for k, s in zip(dims, sizes):
            pos = pos * s + idx[k][kw[k]]
        return d['value'].get(str(pos))

    out = {}
    for geo in EU_CITIES:
        for year in sorted(idx['time'], reverse=True):  # latest year with bachelor + master data
            v = {lvl: val(freq='A', unit='NR', sex='T', geo=geo, time=year, isced11=lvl)
                 for lvl in ('ED5-8', 'ED5', 'ED6', 'ED7', 'ED8')}
            if v['ED6'] is None or v['ED7'] is None:
                continue
            if v['ED5-8'] is not None:  # check: levels add up to the published total
                assert v['ED5'] + v['ED6'] + v['ED7'] + v['ED8'] == v['ED5-8'], (geo, year, v)
            note = '' if v['ED8'] is not None else 'doctoral not published; bachelor + master only'
            out[geo] = (v['ED6'] + v['ED7'] + (v['ED8'] or 0), year, note)
            break
    return out


def main():
    gni = {r['countryiso3code']: r['value'] for r in get_json(WORLD_BANK)[1]}
    scale = {c: min(1.0, v / gni['USA']) for c, v in gni.items()}

    with open(os.path.join(HERE, 'big_cities.csv')) as f:
        us = sum(int(r['on_campus_students']) for r in csv.DictReader(f))
    uk_cities, _ = tam_uk.compute()
    au_cities, _ = tam_australia.compute()
    rows = [('US', '25 biggest college metros', us, 'USA', 'IPEDS fall 2023'),
            ('UK', '14 cities', sum(c['students'] for c in uk_cities.values()), 'GBR', 'HESA 2024/25'),
            ('Australia', '6 cities', sum(c['students'] for c in au_cities.values()), 'AUS', 'Dept. of Education 2025')]
    for geo, (students, year, note) in eurostat().items():
        city, country = EU_CITIES[geo]
        rows.append((city, 'region', students, country, f'Eurostat {year}' + (f'; {note}' if note else '')))
    munich = sum(n for n, _ in MUNICH.values())
    rows.append(('Munich', 'LMU + TUM', munich, 'DEU', 'universities, winter 2025/26'))

    a = ASSUMPTIONS
    totals = {'students': 0, 'ceiling_spend': 0, 'ceiling_rev': 0, 'base_rev': 0, 'upside_rev': 0}
    print(f"{'Place':<32}{'Students':>11}{'Booking':>9}{'Fee':>7}{'Ceiling rev':>14}{'Base rev':>11}  Source")
    for place, scope, students, country, source in rows:
        k = scale[country]
        booking, fee = SPEND_PER_BOOKING * k, a['fee'] * k
        ceiling_rev = students * fee
        base_rev = students * a['share_who_book'] * a['bookings_base'] * fee
        totals['students'] += students
        totals['ceiling_spend'] += students * booking
        totals['ceiling_rev'] += ceiling_rev
        totals['base_rev'] += base_rev
        totals['upside_rev'] += base_rev * a['bookings_upside'] / a['bookings_base']
        print(f"{place:<32}{students:>11,}{'$%.2f' % booking:>9}{'$%.2f' % fee:>7}"
              f"{money(ceiling_rev):>14}{money(base_rev):>11}  {source}")
    t = totals
    print(f"\nTotal: {t['students']:,} students in {len(rows)} places")
    print(f"Ceiling (everyone books once): spend {money(t['ceiling_spend'])}, our revenue {money(t['ceiling_rev'])}")
    print(f"Base (2% book once): our revenue {money(t['base_rev'])};  Upside (2% twice): {money(t['upside_rev'])}")
    print('Checks passed: Eurostat levels add up to published totals; UK and Australia checks passed.')


if __name__ == '__main__':
    main()
