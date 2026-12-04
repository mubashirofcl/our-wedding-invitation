// ✏️ Edit everything about the wedding here.
export const wedding = {
  groom: 'Muhammed Shahil',
  groomParents: '', // e.g. 'Mr & Mrs ...' — leave empty to hide
  bride: 'Usna',
  brideParents: '',

  // Date & time of the Nikkah (YYYY-MM-DDTHH:MM, local time)
  date: '2026-12-21T17:00',

  // Monogram shown at the top of the intro film
  monogram: ['S', 'U'],

  // Intro film shown behind the names after the envelope opens (muted, loops). Set to '' to use the drawn arch instead.
  introVideo: '/intro.mp4',
  introVideoNext: '/intro-2.mp4', // continues the first clip; the two crossfade into each other
  introPoster: '/intro-poster.jpg',

  blessing: 'With the blessings of Allah Almighty and the love of our families,',
  message:
    'request the pleasure of your presence at their Nikkah Ceremony as they begin their beautiful journey of love, faith, and togetherness.',

  // Wishes wall: paste your Google Apps Script web-app link here (see WISHES_SETUP.md).
  // While it's empty, wishes are only kept in your own browser so you can preview the section.
  wishesUrl: 'https://script.google.com/macros/s/AKfycbyI1EtAPVfjHCXMzdKTyuKiq39qHQNdYhd-GqooaM0yHaTwMm-wIl42ip3cUKmVbJjnDw/exec',

  // icon: arch | bride | moon | dish | camera
  timeline: [
    { time: '5:00 pm', title: 'Nikkah Ceremony', icon: 'arch' },
    { time: '6:00 pm', title: 'Bride Entrance', icon: 'bride' },
    { time: 'After the bride arrives', title: 'Let the Fun Begin', icon: 'camera' },
  ],

  venue: {
    city: 'Meppadi, Wayanad',
    address: 'Chembothara Palavayal Rd, Chembothara, Meppadi, Kottappadi, Kerala 673577',
    name: 'Farm Fit Garden',
    mapQuery: '11.5743244,76.1205896', // exact pin for the embedded map (Farm fit swimming pool)
    mapLink: 'https://maps.app.goo.gl/qNSZaQuGLiSb74Vt5', // opened by the Get directions button
  },

  dressCode: {
    before: 'We kindly invite our guests to dress in',
    highlight: 'Traditional Attire',
    after: 'in soft pastel shades.',
    shades: ['#cdbfdc', '#d8b38c', '#e9d3c8'],
    shadeNames: ['Lavender', 'Caramel', 'Blush'],
    // Short requests for guests, shown under the shades. Leave the list empty to hide.
    // e.g. 'Please avoid wearing ivory and gold, as they are reserved for the bride and groom.'
    notes: [],
  },
}
