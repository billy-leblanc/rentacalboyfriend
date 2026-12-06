"""
Cal Boy Friend: TAM for the U.S. News 2027 top 50 national universities.
Run: python3 research/market/tam_top50.py

Ranking: U.S. News Best National Universities, 2027 edition (published Sept 2026), as listed by
College Kickstart: https://www.collegekickstart.com/blog/item/u-s-news-world-report-posts-2027-college-rankings
Ties make the top 50 = 51 schools (#1 through the three tied at #49). usnews_2027_top50.csv maps
each U.S. News name to the exact IPEDS name; every name must match exactly one college.
Enrollment, assumptions and checks: same as tam.py (IPEDS fall 2023, undergrad + grad, minus
students taking only online classes).
"""
import csv
import os

from tam import ASSUMPTIONS, SPEND_PER_BOOKING, load, money, num

HERE = os.path.dirname(os.path.abspath(__file__))


def main():
    by_name = {}
    for r in load('HD2023'):
        by_name.setdefault(r['INSTNM'], []).append(r)
    enrollment = {r['UNITID']: r for r in load('DRVEF2023')}
    dist = {}
    for r in load('EF2023A_DIST'):
        dist[(r['UNITID'], r['EFDELEV'].strip())] = (num(r['EFDETOT']), num(r['EFDEEXC']))

    schools = []
    with open(os.path.join(HERE, 'usnews_2027_top50.csv')) as f:
        for row in csv.DictReader(f):
            hits = by_name.get(row['ipeds_name'], [])
            assert len(hits) == 1, f"{row['ipeds_name']}: {len(hits)} matches"
            d = hits[0]
            u = d['UNITID']
            e = enrollment[u]
            total, ug, grad = num(e['ENRTOT']), num(e['EFUG']), num(e['EFGRAD'])
            all_t, all_x = dist[(u, '1')]
            ug_t, ug_x = dist.get((u, '2'), (ug, 0))
            gr_t, gr_x = dist.get((u, '12'), (grad, 0))
            assert total == ug + grad, f'{d["INSTNM"]}: total != undergrad + grad'
            assert all_t == total, f'{d["INSTNM"]}: distance file disagrees'
            assert ug_t + gr_t == all_t and ug_x + gr_x == all_x, f'{d["INSTNM"]}: levels do not add up'
            schools.append({'rank': row['rank'], 'usnews': row['usnews_name'], 'unitid': u,
                            'city': f"{d['CITY']}, {d['STABBR']}", 'enrolled': total, 'online_only': all_x,
                            'undergrad': ug - ug_x, 'grad': grad - gr_x, 'on_campus': total - all_x})
    assert len(schools) == 51, len(schools)

    out = os.path.join(HERE, 'top50_colleges.csv')
    with open(out, 'w', newline='') as f:
        w = csv.writer(f)
        w.writerow(['rank_2027', 'college', 'city', 'enrolled', 'online_only', 'undergrad_on_campus',
                    'grad_on_campus', 'on_campus', 'source'])
        for s in schools:
            w.writerow([s['rank'], s['usnews'], s['city'], s['enrolled'], s['online_only'], s['undergrad'],
                        s['grad'], s['on_campus'], f"https://nces.ed.gov/collegenavigator/?id={s['unitid']}"])

    # Second, independent tally: re-read the CSV and add undergrad + grad columns.
    with open(out) as f:
        recount = sum(int(r['undergrad_on_campus']) + int(r['grad_on_campus']) for r in csv.DictReader(f))
    students = sum(s['on_campus'] for s in schools)
    assert recount == students, f'recount {recount} != {students}'

    a = ASSUMPTIONS
    ug = sum(s['undergrad'] for s in schools)
    gr = sum(s['grad'] for s in schools)
    online = sum(s['online_only'] for s in schools)
    print(f"U.S. News 2027 top 50 (51 schools with ties): {students:,} on-campus students "
          f"({ug:,} undergrad + {gr:,} grad); left out {online:,} online-only")
    print(f"Spend per booking = ${SPEND_PER_BOOKING}; our revenue = ${a['fee']} per booking\n")
    print(f"Ceiling (every student books once a year): {students:,} bookings -> "
          f"spend {money(students * SPEND_PER_BOOKING)}, our revenue {money(students * a['fee'])}")
    for label, k in [('Base', a['bookings_base']), ('Upside', a['bookings_upside'])]:
        b = students * a['share_who_book'] * k
        print(f"{label} ({a['share_who_book']:.0%} book, {k}x/yr): {b:,.0f} bookings -> "
              f"spend {money(b * SPEND_PER_BOOKING)}, our revenue {money(b * a['fee'])}")
    print('\nBiggest:', '; '.join(f"{s['usnews']} {s['on_campus']:,}"
                                  for s in sorted(schools, key=lambda s: -s['on_campus'])[:5]))
    print(f"Checks passed: 51 names matched once each; totals add up; files agree; CSV recount matches.")
    print(f"Per-school list with sources: {os.path.relpath(out)}")


if __name__ == '__main__':
    main()
