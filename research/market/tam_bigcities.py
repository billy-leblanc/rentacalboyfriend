"""
Cal Boy Friend: rough TAM for every big college city. Run: python3 research/market/tam_bigcities.py

"Big college city" = the 25 U.S. metro areas with the most on-campus students at 4-year public and
private nonprofit colleges (IPEDS fall 2023, undergrad + grad, minus online-only students). The Bay
Area's two metros (San Francisco-Oakland and San Jose) are counted together, as in tam.py.
Metro names: IPEDS HD2023 data dictionary (cbsa_names.json), OMB 2023 metro definitions.
"""
import csv
import json
import os

from tam import ASSUMPTIONS, SPEND_PER_BOOKING, load, money, num

HERE = os.path.dirname(os.path.abspath(__file__))
TOP = 25
BAY = {'41860', '41940'}


def main():
    names = json.load(open(os.path.join(HERE, 'cbsa_names.json')))
    enrollment = {r['UNITID']: r for r in load('DRVEF2023')}
    dist = {}
    for r in load('EF2023A_DIST'):
        dist[(r['UNITID'], r['EFDELEV'].strip())] = (num(r['EFDETOT']), num(r['EFDEEXC']))

    metros, flagged = {}, []
    for d in load('HD2023'):
        u = d['UNITID']
        if d['DEGGRANT'] != '1' or d['SECTOR'] not in ('1', '2') or d['CBSATYPE'] != '1' or u not in enrollment:
            continue
        e = enrollment[u]
        total, ug, grad = num(e['ENRTOT']), num(e['EFUG']), num(e['EFGRAD'])
        assert total == ug + grad, f"{d['INSTNM']}: total != undergrad + grad"
        all_t, all_x = dist.get((u, '1'), (total, 0))
        on_campus = total - all_x
        if all_t != total:  # the two files disagree: take the smaller, modest number, and flag it
            on_campus = min(total, all_t) - all_x
            flagged.append(f"{d['INSTNM']} ({total:,} vs {all_t:,}; used {on_campus:,})")
        key = 'BAY' if d['CBSA'] in BAY else d['CBSA']
        m = metros.setdefault(key, {'students': 0, 'colleges': 0})
        m['students'] += on_campus
        m['colleges'] += 1

    def label(key):
        return 'Bay Area (San Francisco-Oakland + San Jose), CA' if key == 'BAY' else names.get(key, key)

    ranked = sorted(metros.items(), key=lambda kv: -kv[1]['students'])[:TOP]
    out = os.path.join(HERE, 'big_cities.csv')
    with open(out, 'w', newline='') as f:
        w = csv.writer(f)
        w.writerow(['rank', 'metro', 'colleges', 'on_campus_students'])
        for i, (k, m) in enumerate(ranked, 1):
            w.writerow([i, label(k), m['colleges'], m['students']])
    with open(out) as f:  # independent recount
        recount = sum(int(r['on_campus_students']) for r in csv.DictReader(f))
    students = sum(m['students'] for _, m in ranked)
    assert recount == students

    a = ASSUMPTIONS
    print(f"Top {TOP} college metros by on-campus students (4-year public + nonprofit):")
    for i, (k, m) in enumerate(ranked, 1):
        print(f"{i:>2}. {label(k)}: {m['colleges']} colleges, {m['students']:,} students")
    colleges = sum(m['colleges'] for _, m in ranked)
    print(f"\nTotal: {colleges:,} colleges, {students:,} on-campus students")
    print(f"Ceiling (everyone books once): spend {money(students * SPEND_PER_BOOKING)}, "
          f"our revenue {money(students * a['fee'])}")
    for lab, k in [('Base', a['bookings_base']), ('Upside', a['bookings_upside'])]:
        b = students * a['share_who_book'] * k
        print(f"{lab} (2% book, {k}x/yr): {b:,.0f} bookings -> spend {money(b * SPEND_PER_BOOKING)}, "
              f"our revenue {money(b * a['fee'])}")
    print('\nFlagged (files disagree, used the smaller number):', '; '.join(flagged) or 'none')
    print('Checks passed: totals = undergrad + grad; CSV recount matches.')


if __name__ == '__main__':
    main()
