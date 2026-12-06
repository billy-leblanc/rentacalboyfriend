"""
Cal Boy Friend: rough TAM for Australia's big university cities.
Run: python3 research/market/tam_australia.py

Source: Australian Government Department of Education, Selected Higher Education Statistics,
2025 Student data, Section 2 - All students, Table 2.7 (students by institution and mode of
attendance), published Nov 2026. File: data/2025_Section2_All_Students.xlsx (downloaded by Billy).
https://www.education.gov.au/higher-education-statistics/student-data

Counted: universities only (no non-university / private Table C providers), students attending
Internal (on campus) or Multi-modal (some in person). Left out: External (online-only).
Cities: australia_cities.csv maps each university to its main-campus city; regional universities
are not counted. Note: Australia counts everyone enrolled during 2025 (a full-year count), while the
US counts fall enrollment on one date, so Australia's numbers run a little higher.
"""
import csv
import os
import sys
import zipfile
import tempfile

from tam import ASSUMPTIONS, SPEND_PER_BOOKING, money

HERE = os.path.dirname(os.path.abspath(__file__))
XLSX = os.path.join(HERE, 'data', '2025_Section2_All_Students.xlsx')


def table_27():
    tmp = tempfile.mkdtemp()
    zipfile.ZipFile(XLSX).extractall(tmp)
    cwd = os.getcwd()
    os.chdir(tmp)
    sys.path.insert(0, HERE)
    import xlsx_read
    rows = xlsx_read.rows('2.7')
    os.chdir(cwd)
    header = [rows[2][c] for c in 'ABCDEFG']
    assert header == ['State', 'Institution', 'Internal', 'External', 'Multi-modal', 'Not provided', 'Total'], header
    data, total_row = [], None
    for r in rows[3:]:
        if r.get('A') == 'Total':
            total_row = r
            break
        data.append(r)
    return data, total_row


def compute():
    data, total_row = table_27()
    # Check 1: every row adds up, and all rows add to the table's own national total.
    for r in data:
        parts = [int(r[c]) for c in 'CDEF']
        assert sum(parts) == int(r['G']), f"{r['B']}: parts {sum(parts)} != total {r['G']}"
    assert sum(int(r['G']) for r in data) == int(total_row['G']), 'rows do not add to national total'

    by_name = {r['B']: r for r in data}
    cities = {}
    with open(os.path.join(HERE, 'australia_cities.csv')) as f:
        for m in csv.DictReader(f):
            r = by_name[m['institution']]  # Check 2: every mapped name exists in the table
            in_person = int(r['C']) + int(r['E'])
            c = cities.setdefault(m['city'], {'unis': 0, 'students': 0, 'online': 0})
            c['unis'] += 1
            c['students'] += in_person
            c['online'] += int(r['D'])

    return cities, int(total_row['G'])


def main():
    cities, national = compute()
    a = ASSUMPTIONS
    students = sum(c['students'] for c in cities.values())
    print('Australia, 2025 (universities in the six big cities; on campus + multi-modal):')
    for name, c in sorted(cities.items(), key=lambda kv: -kv[1]['students']):
        print(f"  {name}: {c['unis']} universities, {c['students']:,} students "
              f"(left out {c['online']:,} online-only)")
    print(f"Total: {sum(c['unis'] for c in cities.values())} universities, {students:,} students")
    print(f"Ceiling (everyone books once): spend {money(students * SPEND_PER_BOOKING)}, "
          f"our revenue {money(students * a['fee'])}")
    for lab, k in [('Base', a['bookings_base']), ('Upside', a['bookings_upside'])]:
        b = students * a['share_who_book'] * k
        print(f"{lab} (2% book, {k}x/yr): {b:,.0f} bookings -> spend {money(b * SPEND_PER_BOOKING)}, "
              f"our revenue {money(b * a['fee'])}")
    print('Checks passed: every row adds up; rows add to the national total '
          f"({national:,}); all {sum(c['unis'] for c in cities.values())} mapped names found.")


if __name__ == '__main__':
    main()
