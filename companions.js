/*
 * Companion profiles. This is the ONLY file you need to edit to add, change, or remove a companion.
 *
 * To add a real companion, copy Billy's entry and fill it in:
 *   id          unique, lowercase, no spaces (used for booking)
 *   name        first name or display name only. Never a last name.
 *   photo       file name in the site folder (e.g. 'jake.jpg'), or null to show initials
 *   school      'UC Berkeley' or 'Stanford'
 *   heightIn    height in inches (5'10" = 70), or null if unknown
 *   hair        e.g. 'Black', 'Brown', 'Blonde', 'Red', or null
 *   eyes        e.g. 'Brown', 'Blue', 'Green', 'Hazel', or null
 *   rate        what they charge, in their words (they set it, not us)
 *   sample      true ONLY for placeholder profiles. Samples can't be booked.
 *
 * Only add someone after you've checked their photo ID in person (18+) and their student status.
 */
window.SHOW_SAMPLE_PROFILES = true; // set to false once real companions are added

window.COMPANIONS = [
  {
    id: 'billy',
    name: 'Billy',
    photo: 'Billy.jpg',
    school: 'UC Berkeley',
    year: 'Transfer student',
    major: 'Math & Classics',
    from: 'New York',
    heightIn: null, // TODO: fill in
    hair: null, // TODO: fill in
    eyes: null, // TODO: fill in
    bio: "Hey! I'm a 24-year-old transfer student from NY, majoring in Math and Classics. I started this because I know how hard it can be to branch out and meet new people on campus. This is a fun, silly way to break out of our social bubbles!",
    interests: ['Math', 'Classics', 'Food spots', 'Exploring the city'],
    activities: ['Coffee & boba', 'Dinner', 'Events & parties', 'Study buddy'],
    rate: 'Free during pilot, tips welcome',
    sample: false
  },

  // ---- SAMPLE PROFILES: placeholders to preview the layout. Not real people. ----
  {
    id: 'sample-jordan', name: 'Jordan', photo: null, school: 'UC Berkeley', year: '3rd year', major: 'Economics', from: 'San Diego',
    heightIn: 72, hair: 'Brown', eyes: 'Brown',
    bio: 'Sample profile. Loves finding new cafes and the best study spots. The friend you grab coffee with before a big exam.',
    interests: ['Cafes', 'Basketball', 'Podcasts'], activities: ['Coffee & boba', 'Study buddy'], rate: '$20/hr', sample: true
  },
  {
    id: 'sample-marcus', name: 'Marcus', photo: null, school: 'Stanford', year: '4th year', major: 'Computer Science', from: 'Chicago',
    heightIn: 74, hair: 'Black', eyes: 'Brown',
    bio: 'Sample profile. Formal-event pro: suit ready, great at small talk, will dance if required.',
    interests: ['Jazz', 'Cooking', 'Startups'], activities: ['Formal events', 'Dinner', 'Concerts'], rate: '$30/hr', sample: true
  },
  {
    id: 'sample-ethan', name: 'Ethan', photo: null, school: 'UC Berkeley', year: '2nd year', major: 'Environmental Science', from: 'Portland',
    heightIn: 69, hair: 'Blonde', eyes: 'Blue',
    bio: 'Sample profile. Happiest outside. Fire Trails, Tilden, or a sunset at the Big C.',
    interests: ['Hiking', 'Photography', 'Climbing'], activities: ['Outdoors', 'Walks', 'Exploring the city'], rate: '$15/hr', sample: true
  },
  {
    id: 'sample-leo', name: 'Leo', photo: null, school: 'Stanford', year: 'Grad student', major: 'Art History', from: 'Miami',
    heightIn: 67, hair: 'Brown', eyes: 'Green',
    bio: 'Sample profile. Museums, bookstores, and long conversations about nothing and everything.',
    interests: ['Museums', 'Books', 'Film'], activities: ['Museums', 'Movies', 'Coffee & boba'], rate: '$25/hr', sample: true
  },
  {
    id: 'sample-sam', name: 'Sam', photo: null, school: 'UC Berkeley', year: '4th year', major: 'Music', from: 'Oakland',
    heightIn: 71, hair: 'Red', eyes: 'Hazel',
    bio: "Sample profile. Knows every live-music spot in the East Bay. Concert buddy so you don't have to go alone.",
    interests: ['Live music', 'Guitar', 'Vinyl'], activities: ['Concerts', 'Events & parties', 'Walks'], rate: '$20/hr', sample: true
  }
];
