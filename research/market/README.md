# Market analysis: working notes

Started Dec 5, 2026. Billy is driving this step; every number needs a source, and every
calculation is done by a script (so anyone can rerun it) and checked a second way by hand.

## Step 2a: TAM (total addressable market)

**Question:** if every student who could book us did, how much would be spent?

Two numbers, kept separate, because we only earn the booking fee:
- **Spend (GMV):** everything customers pay for hangouts (the Boy Friend's rate + tips).
- **Our revenue:** $5 per booking. Boy Friends keep 100% of their rate and tips.

```
students            = sum of enrollment at the schools in scope        (sourced, per school)
bookings per year   = students × share who'd ever book × bookings per booker per year
GMV                 = bookings per year × (hours per booking × hourly rate + tip)
our revenue         = bookings per year × $5
```

Two lenses:
1. **US News top 100 national universities:** every student at those schools.
2. **College-city scenarios:** every college in one big college city or town (e.g. the Bay
   Area, Boston, NYC, LA), not just the top-100 ones.

### Decisions (Billy)
- [x] Which ranking: US News Best National Universities, **2027 edition** (newest, Sept 2026), **top 50 for now** (Billy, Dec 5). (Ties mean "top 100" can
      be a few more than 100 schools.)
- [x] Who counts: **undergrads + grad students** (Billy, Dec 5).
- [x] Cities for lens 2: **Bay Area, Boston, NYC, LA, Chicago** (Billy, Dec 5: "all cities").
- [ ] Usage assumptions: share who'd ever book, bookings per year, typical hours, rate, tip.
  - [x] Share who'd book at least once a year: **2%** (Billy, Dec 5: "2 / 100 if I am being very
        modest"). Used for the realistic case; the TAM ceiling assumes everyone could book.
  - [x] Typical hangout: **2 hours** (Billy, Dec 5).
  - [x] Typical tip: **$10** (Billy, Dec 5).
  - [x] Bookings per year per booker: **1** base case, **2** upside (Billy, Dec 5: "maybe 1 ...
        2 at most ... I want very modest numbers").
  - [x] Hourly rate: **$15** (lowest sample rate; Billy asked for very modest numbers). Only
        affects GMV, not our $5 revenue.

### Verification rule
Each school's enrollment comes with a source link. The script adds them up; a second,
independent tally (spot checks against the source + a hand total) must match before a number
goes in the report.

### Result 1: college cities (run `python3 research/market/tam.py`)

Data: IPEDS fall 2023 (newest bulk data; College Navigator already shows fall 2024 and it is ~1%
higher, e.g. Berkeley 45,882 vs 45,699, Stanford 18,625 vs 18,446, so 2023 is slightly modest).
Counted: 4-year public + private nonprofit colleges, undergrads + grads, **minus students taking
only online classes** (they can't meet in person; e.g. University of the People, 42,867 students
worldwide, registered in Pasadena). Community colleges listed separately, not counted.
"City" = the official metro area (NYC includes Long Island and north NJ; LA includes Orange County).
Spend per booking = 2 h × $15 + $10 tip = **$40**. Our revenue = **$5** per booking.

| City | Colleges | On-campus students | Ceiling: our revenue (everyone books once) | Base: 2% book once | Upside: 2% book twice |
|---|---:|---:|---:|---:|---:|
| Bay Area | 41 | 174,120 | $870,600 | $17,412 | $34,824 |
| Boston | 59 | 266,328 | $1,331,640 | $26,633 | $53,266 |
| New York City | 182 | 640,082 | $3,200,410 | $64,008 | $128,016 |
| Los Angeles | 87 | 452,170 | $2,260,850 | $45,217 | $90,434 |
| Chicago | 62 | 215,228 | $1,076,140 | $21,523 | $43,046 |
| **All five** | **431** | **1,747,928** | **$8,739,640** | **$174,793** | **$349,586** |

Total spend on hangouts (GMV, goes to Boy Friends): ceiling $69,917,120; base $1,398,342.

**Verified:** the script checks that every college's total = undergrad + grad, that the two
government files agree, that undergrad + grad online-only counts add up, and recounts its own CSV.
By hand: 174,120 × $5 = $870,600; 174,120 × 2% = 3,482.4 bookings × $40 = $139,296 spend,
× $5 = $17,412; five-city total 174,120 + 266,328 + 640,082 + 452,170 + 215,228 = 1,747,928.
Per-college list with a source link for each: `research/market/city_colleges.csv`.

### Result 2: US News 2027 top 50 (run `python3 research/market/tam_top50.py`)

51 schools (ties at #5, #9, #12, #14, #16, #20, #23, #27, #29, #31, #34, #42, #44, #49), list from
College Kickstart's copy of the U.S. News 2027 table. Same data, rules and assumptions as Result 1.

| | Students | Bookings | Spend (to Boy Friends) | Our revenue |
|---|---:|---:|---:|---:|
| On-campus students | **1,342,056** (864,619 undergrad + 477,437 grad; 113,920 online-only left out) | | | |
| Ceiling: everyone books once | | 1,342,056 | $53,682,240 | **$6,710,280** |
| Base: 2% book once | | 26,841 | $1,073,645 | **$134,206** |
| Upside: 2% book twice | | 53,682 | $2,147,290 | **$268,411** |

**Verified:** all 51 names matched exactly one college in IPEDS; same per-college checks as
Result 1; CSV recount matches. By hand: 1,342,056 × $5 = $6,710,280; × 2% = 26,841.12 bookings
× $5 = $134,205.60; × $40 = $1,073,644.80. Per-school list with sources: `top50_colleges.csv`.
Next: extend to the top 100 when we have the full list.

### Result 3: every big college city, rough (run `python3 research/market/tam_bigcities.py`)

Billy, Dec 5: "just pick the schools in every big city ... a rough estimate for now."
Big college city = the **25 metros with the most on-campus students** at 4-year public + nonprofit
colleges (same data and rules as Result 1; Bay Area = SF-Oakland + San Jose). List: `big_cities.csv`.

| | |
|---|---:|
| Metros / colleges | 25 / 861 |
| On-campus students | **4,308,453** |
| Ceiling (everyone books once): spend / **our revenue** | $172,338,120 / **$21,542,265** |
| Base (2% book once): bookings / spend / **our revenue** | 86,169 / $3,446,762 / **$430,845** |
| Upside (2% book twice): **our revenue** | **$861,691** |

Top 10: NYC 640K, LA 452K, Boston 266K, Dallas 242K, Chicago 215K, Houston 213K, Philadelphia 206K,
Miami 190K, Bay Area 174K, Washington DC 174K. #25 is College Station, TX (Texas A&M alone, 73K).
**Verified:** the five cities from Result 1 come out identical here; CSV recount matches; by hand
4,308,453 × $5 = $21,542,265 and × 2% × $5 = $430,845. One flagged college (Southern University,
Baton Rouge: the two files disagree) uses the smaller number.

### Result 4: Australia (run `python3 research/market/tam_australia.py`)

Official 2025 data (Dept. of Education, Section 2 Table 2.7). 27 universities in Sydney, Melbourne,
Brisbane, Perth, Adelaide, Canberra (`australia_cities.csv`); on campus + multi-modal, online-only
left out. **1,061,724 students**: Melbourne 376,267; Sydney 293,448; Brisbane 136,213; Perth 132,513;
Adelaide 85,339; Canberra 37,944. Ceiling revenue $5,308,620; base **$106,172**; upside $212,345.
Verified: every row adds up; rows sum to the national total 1,754,164; Sydney by hand = 293,448.

### Result 5: UK (run `python3 research/market/tam_uk.py`)

HESA 2024/25 (Tables 1 and 63; counts rounded to nearest 5). 48 universities (8,000+ students) in 14
cities incl. London (LSE, UCL, King's, Imperial...), Oxford, Cambridge (`uk_cities.csv`), minus
distance learners; online/multi-site providers left out. **1,209,815 students**: London 385,805;
Manchester 109,095; Birmingham 85,885; Glasgow 79,260; Nottingham 71,035; Leeds 69,110; Bristol
68,315; Edinburgh 60,060; Sheffield 56,545; Newcastle 55,030; Liverpool 54,815; Oxford 49,795;
Cardiff 42,875; Cambridge 22,190. Ceiling revenue $6,049,075; base **$120,982**; upside $241,963.
Verified: provider rows add up within HESA rounding; providers sum to the national 2,863,180;
Oxford by hand 26,225 + 26,095 − 2,525 = 49,795.

### Rough TAM, all big college cities (US 25 metros + Australia 6 + UK 14)

| | Students | Ceiling: our revenue | Base: our revenue (2% once) | Upside (2% twice) |
|---|---:|---:|---:|---:|
| US (25 metros) | 4,308,453 | $21,542,265 | $430,845 | $861,691 |
| UK (14 cities) | 1,209,815 | $6,049,075 | $120,982 | $241,963 |
| Australia (6 cities) | 1,061,724 | $5,308,620 | $106,172 | $212,345 |
| **Total** | **6,579,992** | **$32,899,960** | **$657,999** | **$1,315,998** |

Spend on hangouts (to Boy Friends): ceiling $263,199,680; base $5,263,994.
Caveats: data years differ (US fall 2023, UK 2024/25, Australia 2025); UK and Australia count
everyone enrolled during the year (a bit higher than the US one-day count); all prices kept in US
dollars ($40 a booking, $5 to us) for a rough comparison.

### Brazil: looked at, set aside (Billy, Dec 5)

Scaled by income (World Bank GNI per capita, Atlas method, 2025: Brazil $10,550, US $88,810,
ratio 0.119; api.worldbank.org indicator NY.GNP.PCAP.CD), a $40 US booking is about **$4.75** in
Brazil, so a flat $5 fee would be more than the whole hangout; a scaled fee is about **$0.59**.
Billy: "Brazil probably isn't worth it then." Lesson for expansion: aim at college cities in
high-income countries, where a booking is worth enough to earn on.

### Result 6: world, prices scaled to local income (run `python3 research/market/tam_world.py`)

Billy, Dec 5: scale prices to average income; add Paris, Amsterdam, Dublin, Munich, Zurich, Copenhagen.
- Europe: Eurostat `educ_uoe_enrt06`, bachelor + master + doctoral by region, latest year (Paris
  684,225 in 2024; Amsterdam 144,526 in 2025, bachelor + master only; Dublin 130,626; Zurich 94,871
  in 2024; Copenhagen 113,761). Munich: Germany only reports all of Bavaria, so LMU 52,658 + TUM
  51,954 (winter 2025/26, the universities' own pages; TUM's figure read via a summary of its page,
  worth a 10-second check on tum.de).
- Prices: $40 booking and $5 fee × (country GNI per capita ÷ US), World Bank 2025, capped at the US.

| Place | Students | Booking | Our fee | Ceiling: our revenue | Base: our revenue |
|---|---:|---:|---:|---:|---:|
| US (25 metros) | 4,308,453 | $40.00 | $5.00 | $21,542,265 | $430,845 |
| UK (14 cities) | 1,209,815 | $24.57 | $3.07 | $3,715,539 | $74,311 |
| Australia (6 cities) | 1,061,724 | $28.88 | $3.61 | $3,832,775 | $76,655 |
| Paris | 684,225 | $21.90 | $2.74 | $1,873,317 | $37,466 |
| Amsterdam | 144,526 | $30.87 | $3.86 | $557,616 | $11,152 |
| Dublin | 130,626 | $39.35 | $4.92 | $642,466 | $12,849 |
| Copenhagen | 113,761 | $34.77 | $4.35 | $494,382 | $9,888 |
| Munich | 104,612 | $27.11 | $3.39 | $354,557 | $7,091 |
| Zurich | 94,871 | $40.00 | $5.00 | $474,355 | $9,487 |
| **Total** | **7,852,613** | | | **$33,487,272** | **$669,745** |

Spend on hangouts at the ceiling: $267,898,176. Upside (2% book twice): $1,339,491 revenue.
Verified: Eurostat levels add up to its published totals; UK/Australia checks rerun; by hand:
total students 7,852,613; Paris 334,700 + 322,979 + 26,546 = 684,225, fee $5 × 48,630 ÷ 88,810 =
$2.74, ceiling $1,873,317; Munich 52,658 + 51,954 = 104,612.

## Step 2b: SAM and SOM, UC Berkeley (run `python3 research/market/sam_berkeley.py`)

SAM = what today's product can serve: Berkeley students, 18+, taking classes in person.
SOM = what we can realistically win soon: Billy's 2%, once (base) or twice (upside) a year.
Data: IPEDS fall 2023 (4 files, which agree on Berkeley's 45,699 total).

| | Students / bookings | Spend (to Boy Friends) | Our revenue |
|---|---:|---:|---:|
| Berkeley students | 45,699 (33,078 undergrad + 12,621 grad) | | |
| − online-only | 1,745 | | |
| − under 18 | 786 | | |
| **SAM** (everyone books once a year) | **43,168** | $1,726,720 | **$215,840** |
| **SOM base** (2% book once) | 863 bookings, **16.6 a week** | $34,534 | **$4,317** |
| SOM upside (2% book twice) | 1,727 bookings, 33.2 a week | $69,069 | $8,634 |

Segments measurable from the data (overlapping): **New in town**: 6,641 first-year + 2,822 transfer
undergrads = 9,463 new each fall, and 7,812 international students. Women 24,669 (54%), men 21,030.
The other segments (thrill-seekers, for the bit, LGBTQ+ guys, plus-one needers, treat-yourself)
need a survey or Billy's estimates.
Verified by hand: 45,699 − 1,745 − 786 = 43,168; × $5 = $215,840; × 2% = 863.36 bookings × $5 = $4,316.80.

## Customer segments (Billy's list, in our words)

Used later for SAM/SOM (who we can actually reach and win), not for TAM. Segments describe what
people want from a hangout, not who they are. We never segment by looks, and we never pitch
it as a cure for loneliness (see VISION.md).

| Billy's words | Segment | Why they book |
|---|---|---|
| risky girls | **Thrill-seekers** | Want the story: "I rented a Boy Friend." |
| lonely girls | **New in town** | New school or city, want someone fun to explore with. |
| not attractive girls with a lot of money | **Treat-yourself spenders** | Have a budget and want a great night. Defined by budget, not looks. |
| girls who are memeing / guys who are memeing | **For the bit** | Booking as a joke, a dare, or for content. Any gender. |
| gay guys | **LGBTQ+ guys** | Want a fun, safe, platonic plus-one or friend. |
| (from VISION.md) | **Plus-one needers** | Formals, weddings, parties, revenge plus-ones. |

## Competitors and reference points (read Dec 5, 2026)

**Boyfriend Agency** (boyfriendagency.com)
- Global and women-first, "strictly platonic". Claims "600+ ID-checked boyfriends" and "40+ cities". Its own footer lists ~100 cities, so the claims conflict.
- US price shown: "$432 / day · everything included". 30% advance; the rest is paid to him directly. Bookings start at 2 hours.
- Profiles show a "Looks score" out of 10. We never rank people; that's a difference to call out.
- Runs no criminal background checks (it says so itself).

**Yes! Oppa** (yesoppa.com)
- Korea, for foreign travelers to spend a day with a local "Crew" member.
- Its terms say it is "not a dating, escort, or companionship service."
- 33 crew (Seoul 25), 67 reviews, guests from 24 countries.
- Price "from $25/hour, 4-hour minimum, typical day $120–$160". Not verified: this came from a summary of the page, not a direct quote.

**YouTube: "I RENTED MY DREAM KOREAN GUY FOR $70"** (youtube.com/watch?v=fX445khRXH0)
- Only the title could be read. The content needs to be watched by a person.
