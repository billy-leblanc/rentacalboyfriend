/*
 * Companion profiles. This is the ONLY file you need to edit to add, change, or remove a companion.
 *
 * To add a real companion, copy this template into the list below and fill it in:
 *
 *   {
 *     id: 'jake',                 // unique, lowercase, no spaces (used for booking)
 *     name: 'Jake',               // first name or display name only. Never a last name.
 *     photo: 'jake.jpg',          // file in the site folder, or null to show initials
 *     school: 'UC Berkeley',      // 'UC Berkeley' or 'Stanford'
 *     year: '3rd year',
 *     major: 'Economics',
 *     from: 'San Diego',
 *     heightIn: 71,               // height in inches (5'11" = 71)
 *     hair: 'Brown',              // e.g. 'Black', 'Brown', 'Blonde', 'Red'
 *     eyes: 'Brown',              // e.g. 'Brown', 'Blue', 'Green', 'Hazel'
 *     bio: 'A couple of friendly sentences in their own words.',
 *     interests: ['Cafes', 'Basketball'],
 *     activities: ['Coffee & boba', 'Study buddy'],
 *     rate: '$20/hr',             // what they charge, in their words (they set it, not us)
 *     sample: false
 *   },
 *
 * Only add someone after you've checked their photo ID in person (18+) and their student status.
 */
window.SHOW_SAMPLE_PROFILES = true; // set to false once real companions are added

window.COMPANIONS = [
  // ---- SAMPLE PROFILES: placeholders to preview the layout. Not real people, and they can't be booked. ----
  {
    id: 'sample-tyler', name: 'Tyler', photo: 'images/samples/tyler.svg', school: 'Stanford', year: '3rd year', major: 'Human Biology', from: 'San Luis Obispo',
    heightIn: 72, hair: 'Blonde', eyes: 'Green',
    bio: 'Sample profile. Six feet of golden-retriever energy. Beach volleyball, farmers markets, and hyping you up at any party.',
    interests: ['Volleyball', 'Surfing', 'Farmers markets'], activities: ['Events & parties', 'Outdoors', 'Formal events'], rate: '$25/hr', sample: true
  },
  {
    id: 'sample-jordan', name: 'Jordan', photo: 'images/samples/jordan.svg', school: 'UC Berkeley', year: '3rd year', major: 'Economics', from: 'San Diego',
    heightIn: 72, hair: 'Brown', eyes: 'Brown',
    bio: 'Sample profile. Loves finding new cafes and the best study spots. The friend you grab coffee with before a big exam.',
    interests: ['Cafes', 'Basketball', 'Podcasts'], activities: ['Coffee & boba', 'Study buddy'], rate: '$20/hr', sample: true
  },
  {
    id: 'sample-marcus', name: 'Marcus', photo: 'images/samples/marcus.svg', school: 'Stanford', year: '4th year', major: 'Computer Science', from: 'Chicago',
    heightIn: 74, hair: 'Black', eyes: 'Brown',
    bio: 'Sample profile. Formal-event pro: suit ready, great at small talk, will dance if required.',
    interests: ['Jazz', 'Cooking', 'Startups'], activities: ['Formal events', 'Dinner', 'Concerts'], rate: '$30/hr', sample: true
  },
  {
    id: 'sample-ethan', name: 'Ethan', photo: 'images/samples/ethan.svg', school: 'UC Berkeley', year: '2nd year', major: 'Environmental Science', from: 'Portland',
    heightIn: 69, hair: 'Blonde', eyes: 'Blue',
    bio: 'Sample profile. Happiest outside. Fire Trails, Tilden, or a sunset at the Big C.',
    interests: ['Hiking', 'Photography', 'Climbing'], activities: ['Outdoors', 'Walks', 'Exploring the city'], rate: '$15/hr', sample: true
  },
  {
    id: 'sample-leo', name: 'Leo', photo: 'images/samples/leo.svg', school: 'Stanford', year: 'Grad student', major: 'Art History', from: 'Miami',
    heightIn: 67, hair: 'Brown', eyes: 'Green',
    bio: 'Sample profile. Museums, bookstores, and long conversations about nothing and everything.',
    interests: ['Museums', 'Books', 'Film'], activities: ['Museums', 'Movies', 'Coffee & boba'], rate: '$25/hr', sample: true
  },
  {
    id: 'sample-sam', name: 'Sam', photo: 'images/samples/sam.svg', school: 'UC Berkeley', year: '4th year', major: 'Music', from: 'Oakland',
    heightIn: 71, hair: 'Red', eyes: 'Hazel',
    bio: "Sample profile. Knows every live-music spot in the East Bay. Concert buddy so you don't have to go alone.",
    interests: ['Live music', 'Guitar', 'Vinyl'], activities: ['Concerts', 'Events & parties', 'Walks'], rate: '$20/hr', sample: true
  }
];
