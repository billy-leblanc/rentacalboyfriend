"""
Cal Boy Friend: SAM and SOM for UC Berkeley. Run: python3 research/market/sam_berkeley.py

SAM = the part of the market today's product can serve: UC Berkeley students who are 18+ and take
at least some classes in person (we only do in-person hangouts for verified 18+ Cal/Stanford students).
SOM = what we can realistically win soon: Billy's 2% who book, once (base) or twice (upside) a year.

Source: IPEDS fall 2023 (newest bulk data), UC Berkeley UNITID 110635:
  DRVEF2023 (totals, first-year and transfer undergrads), EF2023A_DIST (online-only students),
  EF2023B (age and gender), EF2023A (nonresident/international students).
Fall 2024 (College Navigator) is a little higher: 45,882 total, so these numbers are slightly modest.
"""
import csv
import io
import os
import urllib.request
import zipfile

from tam import ASSUMPTIONS, SPEND_PER_BOOKING, load, money, num

BERKELEY = '110635'
HERE = os.path.dirname(os.path.abspath(__file__))


def load_csv(name):  # same as tam.load, for files tam.py doesn't fetch
    path = os.path.join(HERE, 'data', f'{name}.zip')
    if not os.path.exists(path):
        urllib.request.urlretrieve(f'https://nces.ed.gov/ipeds/datacenter/data/{name}.zip', path)
    with zipfile.ZipFile(path) as z:
        n = next(x for x in z.namelist() if x.lower().endswith('.csv'))
        rows = csv.DictReader(io.StringIO(z.read(n).decode('utf-8-sig', errors='replace')))
        return [{k.strip(): v for k, v in r.items()} for r in rows]  # some headers have stray spaces


def main():
    e = next(r for r in load('DRVEF2023') if r['UNITID'] == BERKELEY)
    total, ug, grad = num(e['ENRTOT']), num(e['EFUG']), num(e['EFGRAD'])
    first_year, transfers = num(e['EFUG1ST']), num(e['EFUGTRN'])

    dist = {r['EFDELEV'].strip(): (num(r['EFDETOT']), num(r['EFDEEXC']))
            for r in load('EF2023A_DIST') if r['UNITID'] == BERKELEY}
    online_only = dist['1'][1]

    ages = {(r['EFBAGE'].strip(), r['LSTUDY'].strip()): r for r in load_csv('EF2023B') if r['UNITID'] == BERKELEY}
    all_ages = ages[('1', '1')]
    under_18 = num(ages[('3', '1')]['EFAGE09'])
    men, women = num(all_ages['EFAGE07']), num(all_ages['EFAGE08'])

    race = {r['EFALEVEL'].strip(): r for r in load_csv('EF2023A') if r['UNITID'] == BERKELEY}
    intl = num(race['1']['EFNRALT'])

    # Checks: the four files agree on Berkeley's total, and the parts add up.
    assert total == ug + grad == dist['1'][0] == num(all_ages['EFAGE09']) == num(race['1']['EFTOTLT'])
    assert men + women == total
    assert num(race['2']['EFNRALT']) + num(race['12']['EFNRALT']) == intl

    in_person = total - online_only
    sam = in_person - under_18  # modest: assume every under-18 student is on campus
    a = ASSUMPTIONS
    print(f'UC Berkeley, fall 2023: {total:,} students ({ug:,} undergrad + {grad:,} grad)')
    print(f'  minus {online_only:,} online-only = {in_person:,} in person')
    print(f'  minus {under_18:,} under 18      = SAM {sam:,} students\n')
    print(f'SAM, everyone books once a year: {sam:,} bookings -> spend {money(sam * SPEND_PER_BOOKING)}, '
          f'our revenue {money(sam * a["fee"])}')
    for label, k in [('SOM base', a['bookings_base']), ('SOM upside', a['bookings_upside'])]:
        b = sam * a['share_who_book'] * k
        print(f'{label} (2% book, {k}x/yr): {b:,.0f} bookings ({b / 52:.1f} a week) -> '
              f'spend {money(b * SPEND_PER_BOOKING)}, our revenue {money(b * a["fee"])}')
    print('\nSegments the data can measure (they overlap, so don\'t add them):')
    print(f'  New in town: {first_year:,} first-year + {transfers:,} transfer undergrads = '
          f'{first_year + transfers:,} new this fall; {intl:,} international students')
    print(f'  Women {women:,} ({women / total:.0%}), men {men:,} ({men / total:.0%})')
    print('Checks passed: four IPEDS files agree on the total; men + women = total; intl levels add up.')


if __name__ == '__main__':
    main()
