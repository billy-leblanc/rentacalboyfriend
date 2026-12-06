"""
Cal Boy Friend: TAM calculator. Run: python3 research/market/tam.py

Every input is either from a public source (below) or one of Billy's assumptions (ASSUMPTIONS).
The script checks its own math a second way and stops if the two don't match.

Source: U.S. Department of Education, NCES, IPEDS (the official count of every US college).
  - Directory 2023 (HD2023): name, city, sector, metro area (CBSA)
  - Fall enrollment 2023, derived (DRVEF2023): ENRTOT total, EFUG undergrad, EFGRAD grad
  - Fall 2023 enrollment by distance education (EF2023A_DIST): exact count of students taking
    ONLY online classes. We leave those out: someone studying fully online from another state
    can't meet a Boy Friend in the city. (Example: University of the People, an online school
    registered in Pasadena with 42,867 students worldwide.)
  Fall 2023 is the newest enrollment year published (Fall 2024 was not available on Dec 5, 2026).
  Files: https://nces.ed.gov/ipeds/datacenter/data/HD2023.zip, .../DRVEF2023.zip
"""
import csv
import io
import os
import urllib.request
import zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, 'data')  # raw downloads; not committed (see .gitignore)
BASE = 'https://nces.ed.gov/ipeds/datacenter/data/'

# ---- Billy's assumptions (Dec 5, 2026): "very modest" ----
ASSUMPTIONS = {
    'share_who_book': 0.02,     # 2 out of 100 students book at least once a year
    'bookings_base': 1,         # bookings per year per booker, base case
    'bookings_upside': 2,       # upside case
    'hours': 2,                 # typical hangout
    'rate': 15,                 # $/hour (lowest sample rate)
    'tip': 10,                  # $ per hangout
    'fee': 5,                   # $ booking fee: our revenue per booking
}
SPEND_PER_BOOKING = ASSUMPTIONS['hours'] * ASSUMPTIONS['rate'] + ASSUMPTIONS['tip']  # $40

# ---- College cities (metro areas, by official CBSA code) ----
# Codes checked against known schools: Berkeley & SF State 41860, Stanford 41940, Harvard & BU
# 14460, NYU & Columbia 35620, UCLA & USC 31080, UChicago & Northwestern 16980.
CITIES = {
    'Bay Area': {'41860': 'San Francisco-Oakland', '41940': 'San Jose'},
    'Boston': {'14460': 'Boston-Cambridge-Newton'},
    'New York City': {'35620': 'New York-Newark-Jersey City'},
    'Los Angeles': {'31080': 'Los Angeles-Long Beach-Anaheim'},
    'Chicago': {'16980': 'Chicago-Naperville-Elgin'},
}
# IPEDS sectors. Main count = 4-year public + 4-year private nonprofit.
FOUR_YEAR = {'1': 'Public 4-year', '2': 'Private nonprofit 4-year'}
COMMUNITY = {'4': 'Public 2-year'}


def load(name):
    os.makedirs(DATA, exist_ok=True)
    path = os.path.join(DATA, f'{name}.zip')
    if not os.path.exists(path):
        urllib.request.urlretrieve(BASE + f'{name}.zip', path)
    with zipfile.ZipFile(path) as z:
        csv_name = next(n for n in z.namelist() if n.lower().endswith('.csv'))
        text = z.read(csv_name).decode('utf-8-sig', errors='replace')
    return list(csv.DictReader(io.StringIO(text)))


def num(value):
    return int(value) if value and value.strip().lstrip('-').isdigit() else 0


def money(x):
    return f'${x:,.0f}'


def main():
    directory = {r['UNITID']: r for r in load('HD2023')}
    enrollment = {r['UNITID']: r for r in load('DRVEF2023')}
    # Distance-ed file: one row per college per level (1 all, 2 undergrad, 12 grad).
    dist = {}
    for r in load('EF2023A_DIST'):
        dist[(r['UNITID'], r['EFDELEV'].strip())] = (num(r['EFDETOT']), num(r['EFDEEXC']))

    # Check 1: total = undergrad + grad for every college we use.
    # Only colleges in our cities are used (and checked). Nationwide, the two IPEDS files disagree
    # for exactly one college (Southern University and A&M, Louisiana), which is outside scope.
    in_scope = {code for codes in CITIES.values() for code in codes}
    rows = []
    for unitid, d in directory.items():
        e = enrollment.get(unitid)
        if not e or d['DEGGRANT'] != '1' or d['CBSA'] not in in_scope:
            continue
        total, ug, grad = num(e['ENRTOT']), num(e['EFUG']), num(e['EFGRAD'])
        assert total == ug + grad, f"{d['INSTNM']}: {total} != {ug} + {grad}"
        all_t, all_x = dist.get((unitid, '1'), (total, 0))
        ug_t, ug_x = dist.get((unitid, '2'), (ug, 0))
        gr_t, gr_x = dist.get((unitid, '12'), (grad, 0))
        # Checks 2-4: the two files agree, and the levels add up.
        assert all_t == total, f"{d['INSTNM']}: distance file total {all_t} != {total}"
        assert ug_t + gr_t == all_t, f"{d['INSTNM']}: levels {ug_t} + {gr_t} != {all_t}"
        assert ug_x + gr_x == all_x, f"{d['INSTNM']}: online-only {ug_x} + {gr_x} != {all_x}"
        rows.append({'unitid': unitid, 'name': d['INSTNM'], 'city': d['CITY'], 'state': d['STABBR'],
                     'cbsa': d['CBSA'], 'sector': d['SECTOR'], 'enrolled': total, 'online_only': all_x,
                     'undergrad': ug - ug_x, 'grad': grad - gr_x, 'total': total - all_x})

    out = os.path.join(HERE, 'city_colleges.csv')
    with open(out, 'w', newline='') as f:
        w = csv.writer(f)
        w.writerow(['metro', 'unitid', 'college', 'city', 'state', 'type', 'enrolled', 'online_only',
                    'undergrad_on_campus', 'grad_on_campus', 'on_campus', 'source'])
        results = {}
        for metro, codes in CITIES.items():
            mine = [r for r in rows if r['cbsa'] in codes]
            four = sorted([r for r in mine if r['sector'] in FOUR_YEAR], key=lambda r: -r['total'])
            cc = [r for r in mine if r['sector'] in COMMUNITY]
            for r in four:
                w.writerow([metro, r['unitid'], r['name'], r['city'], r['state'], FOUR_YEAR[r['sector']],
                            r['enrolled'], r['online_only'], r['undergrad'], r['grad'], r['total'],
                            f"https://nces.ed.gov/collegenavigator/?id={r['unitid']}"])
            results[metro] = {
                'colleges': len(four), 'students': sum(r['total'] for r in four),
                'enrolled': sum(r['enrolled'] for r in four), 'online': sum(r['online_only'] for r in four),
                'undergrad': sum(r['undergrad'] for r in four), 'grad': sum(r['grad'] for r in four),
                'cc_colleges': len(cc), 'cc_students': sum(r['total'] for r in cc),
                'top5': [(r['name'], r['total']) for r in four[:5]],
            }

    # Check 2: re-read the CSV we just wrote and total it a second, independent way.
    recount = {}
    with open(out) as f:
        for r in csv.DictReader(f):
            recount[r['metro']] = recount.get(r['metro'], 0) + int(r['undergrad_on_campus']) + int(r['grad_on_campus'])
    for metro, res in results.items():
        assert recount[metro] == res['students'], f'{metro}: recount {recount[metro]} != {res["students"]}'

    a = ASSUMPTIONS
    print('Assumptions:', a)
    print(f"Spend per booking = {a['hours']} h x ${a['rate']} + ${a['tip']} tip = ${SPEND_PER_BOOKING}\n")
    grand = 0
    for metro, r in results.items():
        s = r['students']
        grand += s
        bookers = s * a['share_who_book']
        print(f"== {metro}: {r['colleges']} four-year colleges, {s:,} on-campus students "
              f"({r['undergrad']:,} undergrad + {r['grad']:,} grad); "
              f"left out {r['online']:,} online-only of {r['enrolled']:,} enrolled")
        print(f"   biggest: " + '; '.join(f'{n} {t:,}' for n, t in r['top5']))
        print(f"   (not counted: {r['cc_colleges']} community colleges, {r['cc_students']:,} students)")
        print(f"   Ceiling (every student books once a year): {s:,} bookings -> "
              f"spend {money(s * SPEND_PER_BOOKING)}, our revenue {money(s * a['fee'])}")
        for label, k in [('Base', a['bookings_base']), ('Upside', a['bookings_upside'])]:
            b = bookers * k
            print(f"   {label} ({a['share_who_book']:.0%} book, {k}x/yr): {b:,.0f} bookings -> "
                  f"spend {money(b * SPEND_PER_BOOKING)}, our revenue {money(b * a['fee'])}")
    print(f"\nAll five cities: {grand:,} on-campus students at four-year colleges")
    b = grand * a['share_who_book'] * a['bookings_base']
    print(f"   Ceiling: spend {money(grand * SPEND_PER_BOOKING)}, our revenue {money(grand * a['fee'])}")
    print(f"   Base:    {b:,.0f} bookings -> spend {money(b * SPEND_PER_BOOKING)}, our revenue {money(b * a['fee'])}")
    print(f"\nChecks passed: total = undergrad + grad; enrollment and distance files agree; levels add up;"
          f" CSV recount matches.")
    print(f"Per-college list with sources: {os.path.relpath(out)}")


if __name__ == '__main__':
    main()
