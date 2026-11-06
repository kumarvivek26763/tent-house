/**
 * ENGLISH COPY — the default language for every visitor.
 * All user-facing strings live here (or in hi.js) so components never carry
 * display copy; business values (numbers, address, option values) stay in
 * src/data/contactData.js and are only labelled through these maps.
 */
export const en = {
  navbar: {
    primaryAria: 'Primary',
    mobileAria: 'Mobile navigation',
    menuToggle: 'Toggle navigation menu',
    sheetTitle: 'Navigation menu',
    brandHome: 'Vivek Tent House — go to top',
    brandAlt: 'Vivek Tent House',
    links: {
      home: 'Home',
      about: 'About Us',
      services: 'Services',
      portfolio: 'Portfolio',
      'why-choose-us': 'Why Choose Us',
      contact: 'Contact',
    },
    footerContact: 'Contact & Booking',
    planEvent: 'Plan Your Event',
  },

  a11y: {
    switchToLight: 'Switch to light theme',
    switchToDark: 'Switch to dark theme',
    languageGroup: 'Select language',
    english: 'English',
    hindi: 'हिन्दी',
  },

  hero: {
    sectionAria: 'Vivek Tent House — weddings and event decoration',
    eyebrow: 'VIVEK TENT HOUSE PRESENTS',
    headingLead: 'We turn your special moments into',
    headingAccent: 'beautiful memories.',
    description:
      'From elegant wedding decorations to grand tent arrangements, we bring creativity, quality, and care to every celebration. Let us make your special day truly unforgettable.',
    labels: ['WEDDINGS', 'TENT DECORATION', 'STAGE DESIGN', 'LIGHTING'],
    labelsAria: 'Services',
    scroll: 'Scroll',
    primaryCta: { label: 'EXPLORE OUR WORK', href: '#portfolio' },
    secondaryCta: { label: 'PLAN YOUR EVENT', href: '#contact' },
    imageAlt:
      'Sample photography — a grand Indian wedding mandap dressed in red rose garlands and golden pillars, framed by a scalloped courtyard arch.',
    imageNote:
      'Sample photography (Pexels). Not a completed project by Vivek Tent House.',
  },

  about: {
    eyebrow: 'About Vivek Tent House',
    heading: 'We turn your celebrations into timeless memories.',
    copy: 'At Vivek Tent House, we believe every celebration deserves to be extraordinary. We bring your special occasions to life with beautifully designed tent setups, elegant decorations and thoughtfully arranged event spaces. From intimate family gatherings to grand wedding celebrations, our focus is on creating welcoming, beautiful and memorable experiences. With creativity, dedication and attention to every detail, we help turn your vision into a celebration worth remembering.',
    tagline:
      'Your celebration. Our creativity. Memories that last forever.',
    cta: 'Discover our story',
    imageAlt:
      'Wedding tent fully decorated by Vivek Tent House, with a floral canopy, stage drapes and celebration lighting',
    highlights: [
      {
        index: '01',
        title: 'Creative Designs',
        text: 'Beautifully planned spaces that reflect the spirit of every celebration.',
      },
      {
        index: '02',
        title: 'Attention to Detail',
        text: 'Thoughtful arrangements with a focus on quality and presentation.',
      },
      {
        index: '03',
        title: 'Memorable Celebrations',
        text: 'Creating beautiful environments for life’s special occasions.',
      },
    ],
  },

  services: {
    eyebrow: 'What we offer',
    heading: 'Every detail makes the celebration.',
    copy: 'From beautifully designed wedding venues to unforgettable celebrations, we bring every event to life with creativity, elegance and attention to detail.',
    cardCta: 'Explore',
    closeDetails: 'Close service details',
    enquireNow: 'Enquire now',
    fullVenueView: (title) => `${title} — full venue view`,
    galleryPhoto: (title, n) => `${title}, gallery photograph ${n}`,
    items: {
      'wedding-tent': {
        title: 'Wedding Tent Decoration',
        description:
          'From elegant pyramid canopies to grand pavilions, we design and dress tents that frame your celebration — drapes, florals, linens and seating orchestrated into one welcoming space.',
        features: [
          'Custom canopy layouts',
          'Premium drapes & linens',
          'Floral canopy styling',
          'Weather-ready rigging',
        ],
      },
      'wedding-stage': {
        title: 'Wedding Stage Decoration',
        description:
          'The place every eye returns to. We build stages with layered drapes, floral panels and focused lighting so the couple stays the centre of every frame.',
        features: [
          'Designer backdrops',
          'Floral stage panels',
          'Couple-zone styling',
          'Aisle & riser décor',
        ],
      },
      'lighting-sound': {
        title: 'Lighting & Sound',
        description:
          'Warm, well-balanced light and clear sound. We plan fixtures, colour and coverage around your venue so evenings glow and every word lands.',
        features: [
          'Ambient & fairy lighting',
          'Stage wash & spotlights',
          'PA & microphone coverage',
          'Synchronised entry sequences',
        ],
      },
      'event-decoration': {
        title: 'Event Decoration',
        description:
          'Complete decoration for the occasions around the big day — mehendi, sangeet, receptions and anniversaries — consistent with your theme from start to finish.',
        features: [
          'Entrance & pathway styling',
          'Table & stage dressing',
          'Theme props & backdrops',
          'On-day coordination',
        ],
      },
    },
  },

  portfolio: {
    eyebrow: 'The Portfolio',
    headingLines: [
      'Every celebration has a story.',
      'We make it unforgettable.',
    ],
    lead: 'From intimate haldi mornings to century-banquet receptions, browse a selection of the stages, canopies and light we love to build. Every frame below is a starting point for the one we will craft with you.',
    notice:
      'Imagery shown here is licensed sample media while the Vivek Tent House project archive is curated — every design we deliver is built to your brief, not to a template.',
    filtersAria: 'Filter portfolio by category',
    categories: {
      All: 'All',
      Weddings: 'Weddings',
      'Tent Decoration': 'Tent Decoration',
      'Stage Decoration': 'Stage Decoration',
      Lighting: 'Lighting',
    },
    photo: 'Photo',
    video: 'Video',
    kindPhoto: 'Photograph',
    kindVideo: 'Video',
    openPhoto: (title) => `${title} — open larger view`,
    openVideo: (title) => `${title} — open video player`,
    lightboxClose: 'Close viewer',
    previous: 'Previous item',
    next: 'Next item',
    videoFallback: 'Your browser does not support embedded video.',
    items: {
      1: {
        title: 'Royal Courtyard Mandap',
        description:
          'Ornate draped mandap framed by floral garlands in an open courtyard.',
      },
      2: {
        title: 'A Wedding in Motion',
        description:
          'A cinematic clip of rose arrangements being dressed at a celebration venue.',
      },
      3: {
        title: 'Palace Venue Draping',
        description:
          'Grand outdoor venue arranged with florals under a clear blue sky.',
      },
      4: {
        title: 'Golden Stage Columns',
        description:
          'Gilded pillars and colour-forward florals dressing a wedding stage.',
      },
      5: {
        title: 'Tables Aglow at Night',
        description:
          'Illuminated dining tables and an open-air stage after dark.',
      },
      6: {
        title: 'Silk Canopy in Daylight',
        description:
          'Pastel drapes and white seating arranged across a courtyard setting.',
      },
      7: {
        title: 'Floral Devotion in Motion',
        description:
          'Close view of ceremonial florals around a brass lamp lit for the occasion.',
      },
      8: {
        title: 'Garden Strings at Dusk',
        description:
          'Fairy-light strings laced through greenery as evening settles in.',
      },
      9: {
        title: 'Ceremony Stage in Whites',
        description:
          'All-white floral stage built for vows in an outdoor ceremony.',
      },
      10: {
        title: 'First Dance Under Lights',
        description:
          'A couple’s first dance beneath overhead fairy-light strings.',
      },
      11: {
        title: 'Reception in White',
        description:
          'Arranged reception seating with white chairs and elegant florals.',
      },
      12: {
        title: 'Evening Under the Canopy',
        description:
          'Generous canopy-lit arrangement with terracotta table styling.',
      },
    },
  },

  wcu: {
    eyebrow: 'Why Choose Us',
    headingLines: [
      'We don’t just decorate.',
      'We create experiences.',
    ],
    copy: 'Every celebration deserves something extraordinary. At Vivek Tent House, we combine creative ideas, thoughtful planning, quality decoration, and dedicated execution to transform your special occasions into beautiful memories.',
    features: {
      'creative-designs': {
        title: 'Creative Designs',
        description:
          'Every event has its own story. We create thoughtful decoration concepts that reflect your vision, style, and celebration.',
      },
      'premium-quality': {
        title: 'Premium Quality',
        description:
          'From elegant fabrics to beautiful floral arrangements, we focus on quality materials and attention to every detail.',
      },
      'experienced-team': {
        title: 'Experienced Team',
        description:
          'Our dedicated team works together to coordinate decorations, arrangements, and event setups with care and professionalism.',
      },
      'reliable-execution': {
        title: 'Reliable Execution',
        description:
          'We value your time and trust. Our team focuses on organized planning, timely setup, and smooth event execution.',
      },
    },
    imageAlt:
      'Couple under a vividly decorated mandap with hanging floral garlands at a wedding venue',
    imageCaption:
      'Licensed sample imagery, shown while the Vivek Tent House project gallery is curated.',
  },

  contact: {
    eyebrow: 'Let’s create something beautiful',
    headingLines: ['Your celebration', 'starts with a', 'conversation.'],
    copy: 'Planning a wedding, reception, or special celebration? Tell us about your vision. Our team at Vivek Tent House would love to help bring your ideas to life.',
    supporting:
      'Share your event details and let us help you plan something unforgettable.',
    imageAlt:
      'Guests gathered at an open-air wedding ceremony surrounded by elegant stage decoration',
    imageCaption:
      'Licensed sample imagery, shown while the Vivek Tent House project gallery is curated.',
    infoNote:
      'Share your event details and let us help you plan something unforgettable.',
    phoneLabels: {
      'phone-1': 'Primary Contact',
      'phone-2': 'Alternate Contact',
    },
    emailLabel: 'Email',
    addressLabel: 'Business Address',
    getDirections: 'Get directions',
    mapsAria: 'Open Google Maps search for the address (new tab)',
    callAria: (number, label) => `Call ${number} — ${label}`,
    emailAria: (email) => `Email ${email}`,
    whatsappHeading: 'WhatsApp',
    whatsappLabels: {
      'whatsapp-1': 'WhatsApp — 7677902122',
      'whatsapp-2': 'WhatsApp — 7050254070',
    },
    whatsappNewTab: '(opens WhatsApp in a new tab)',
    form: {
      aria: 'Event booking enquiry form',
      title: 'Book Your Event',
      support:
        'Tell us a little about your celebration. We’ll get in touch to discuss your requirements.',
      labels: {
        fullName: 'Full name',
        phone: 'Phone number',
        email: 'Email address',
        eventType: 'Event type',
        eventDate: 'Event date',
        guestCount: 'Expected guest count',
        eventLocation: 'Event location',
        message: 'Additional message',
      },
      optional: '— optional',
      placeholders: {
        phone: 'e.g. +91 76779 02122',
        message:
          'Tell us more about your event, decoration ideas, or requirements...',
      },
      selectEventType: 'Select event type',
      selectRange: 'Select range',
      submit: 'Send Enquiry',
      status:
        'Your enquiry details are ready below — pick a WhatsApp number, review the pre-filled message on WhatsApp, and send it from there.',
      continueWith: (label) => `Continue with ${label}`,
      continueAria: (label) =>
        `Continue with ${label} — opens WhatsApp in a new tab with your enquiry pre-filled`,
      note: 'WhatsApp opens with your enquiry pre-filled. You review it and press send there — nothing is sent automatically.',
      eventTypes: {
        Wedding: 'Wedding',
        Reception: 'Reception',
        Engagement: 'Engagement',
        'Haldi Ceremony': 'Haldi Ceremony',
        'Mehndi Ceremony': 'Mehndi Ceremony',
        'Birthday Party': 'Birthday Party',
        Anniversary: 'Anniversary',
        'Corporate Event': 'Corporate Event',
        Other: 'Other',
      },
      guestCounts: {
        'Below 100': 'Below 100',
        '100–300': '100–300',
        '300–500': '300–500',
        '500–1000': '500–1000',
        'Above 1000': 'Above 1000',
      },
    },
    validation: {
      fullNameRequired: 'Please enter your full name.',
      fullNameShort: 'Name looks too short.',
      phoneRequired: 'Please enter your phone number.',
      phoneInvalid:
        'Enter a valid Indian mobile number, e.g. 7677902122 or +91 76779 02122.',
      emailInvalid: 'Enter a valid email address.',
      eventTypeRequired: 'Please choose your event type.',
      eventDateRequired: 'Please choose your event date.',
      eventDatePast: 'Pick a date that is not in the past.',
      eventLocationRequired: 'Please tell us where the event is.',
    },
  },

  footer: {
    ctaLine: 'Let’s make your next celebration unforgettable.',
    ctaButton: 'Plan Your Event',
    explore: 'Explore',
    ourServices: 'Our Services',
    reachUs: 'Reach Us',
    navAria: 'Footer',
    brandTagline:
      'Creating beautiful spaces. Making celebrations unforgettable.',
    brandDescription:
      'From elegant wedding decorations to grand event setups, we bring creativity, quality, and care to every celebration.',
    services: [
      'Wedding Decoration',
      'Tent Decoration',
      'Stage Decoration',
      'Lighting Decoration',
      'Event Arrangements',
    ],
    copyright: (year) => `© ${year} Vivek Tent House. All Rights Reserved.`,
    note: 'Designed with care.',
  },
}
