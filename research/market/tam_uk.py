"""
Cal Boy Friend: rough TAM for the UK's big university cities. Run: python3 research/market/tam_uk.py

Source: HESA (Higher Education Statistics Agency), academic year 2024/25, CC BY 4.0. Downloaded by Billy:
  - DT051 Table 1, HE student enrolments by HE provider: https://www.hesa.ac.uk/data-and-analysis/students/table-1
  - DT051 Table 63, HE student enrolments by HE provider and distance learning marker:
    https://www.hesa.ac.uk/data-and-analysis/students/table-63
HESA rounds every count to the nearest 5. Like Australia, HESA counts students registered during the
year, not on one date, so it runs a little higher than the US fall count.

Counted: universities with 8,000+ students in 14 big student cities (uk_cities.csv), minus students
who study by distance learning (Table 63). Left out: small private colleges, and online / multi-site
providers (Open University, Arden, BPP, University of Law, Multiverse); Anglia Ruskin left out because
much of its enrolment is taught at partner colleges elsewhere.
"""
import csv
import os

from tam import ASSUMPTIONS, SPEND_PER_BOOKING, money

HERE = os.path.dirname(os.path.abspath(__file__))


def hesa(name):
    lines = open(os.path.join(HERE, 'data', name), encoding='utf-8-sig').read().split('\n')
    start = next(i for i, l in enumerate(lines) if l.startswith('"UKPRN"'))
    rows = [r for r in csv.reader(lines[start:]) if len(r) >= 5]
    header, body = rows[0], rows[1:]
    return header, [r for r in body if r[0]], next(r for r in body if r[1] == 'Total')


def n(x):
    return int(x.replace(',', ''))


def compute():
    h1, t1, total1 = hesa('dt051-table-1.csv')
    assert h1 == ['UKPRN', 'HE provider', 'Female', 'Male', 'Unknown', 'Total'], h1
    h63, t63, _ = hesa('dt051-table-63.csv')
    assert h63[-1] == 'Total' and 'Distance learning' in h63[2], h63
    enrolled = {r[0]: n(r[5]) for r in t1}
    distance = {r[0]: n(r[4]) for r in t63}
    # Check: female + male + unknown = total for each provider (within HESA's rounding to 5s),
    # and the national total row is consistent with the sum of providers (within rounding).
    for r in t1:
        assert abs(n(r[2]) + n(r[3]) + n(r[4]) - n(r[5])) <= 10, r
    national = n(total1[5])
    assert abs(sum(enrolled.values()) - national) <= 5 * len(enrolled), (sum(enrolled.values()), national)

    cities = {}
    with open(os.path.join(HERE, 'uk_cities.csv')) as f:
        for m in csv.DictReader(f):
            total = enrolled[m['ukprn']]  # every mapped provider must exist in Table 1
            online = distance.get(m['ukprn'], 0)
            assert online <= total, m
            c = cities.setdefault(m['city'], {'unis': 0, 'students': 0, 'online': 0})
            c['unis'] += 1
            c['students'] += total - online
            c['online'] += online

    return cities, national


def main():
    cities, national = compute()
    a = ASSUMPTIONS
    students = sum(c['students'] for c in cities.values())
    print(f'UK 2024/25 (national total {national:,}); 14 big university cities, minus distance learners:')
    for name, c in sorted(cities.items(), key=lambda kv: -kv[1]['students']):
        print(f"  {name}: {c['unis']} universities, {c['students']:,} students (left out {c['online']:,} distance)")
    print(f"Total: {sum(c['unis'] for c in cities.values())} universities, {students:,} students")
    print(f"Ceiling (everyone books once): spend {money(students * SPEND_PER_BOOKING)}, "
          f"our revenue {money(students * a['fee'])}")
    for lab, k in [('Base', a['bookings_base']), ('Upside', a['bookings_upside'])]:
        b = students * a['share_who_book'] * k
        print(f"{lab} (2% book, {k}x/yr): {b:,.0f} bookings -> spend {money(b * SPEND_PER_BOOKING)}, "
              f"our revenue {money(b * a['fee'])}")
    print('Checks passed: provider rows add up (HESA rounding); providers sum to the national total; '
          'every mapped university found.')


if __name__ == '__main__':
    main()
