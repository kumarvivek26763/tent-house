/**
 * CONTACT DATA
 * ============
 * The single source of truth for every business contact detail. No phone
 * number, address or link is duplicated anywhere in the components — they
 * all read from here, which is also the shape the future Spring Boot API
 * can serve (or this file can stay as static config: it already contains
 * no rendering logic).
 *
 * TEMPORARY SAMPLE MEDIA
 * The supporting photograph is licensed stock (Pexels, URL verified live
 * before embedding and hotlink-stable). It is NOT presented as work created
 * by Vivek Tent House — the section renders a visible sample-imagery note.
 */

export const CONTACT_DATA = {
  businessName: 'Vivek Tent House',

  phoneNumbers: [
    {
      id: 'phone-1',
      label: 'Primary Contact',
      number: '7677902122',
      href: 'tel:+917677902122',
    },
    {
      id: 'phone-2',
      label: 'Alternate Contact',
      number: '7050254070',
      href: 'tel:+917050254070',
    },
  ],

  whatsappNumbers: [
    {
      id: 'whatsapp-1',
      label: 'WhatsApp — 7677902122',
      number: '917677902122',
    },
    {
      id: 'whatsapp-2',
      label: 'WhatsApp — 7050254070',
      number: '917050254070',
    },
  ],

  email: 'tenthouse321@gmail.com',

  address: {
    village: 'Chengauna',
    post: 'Narkatiyaganj',
    district: 'West Champaran',
    state: 'Bihar',
    pincode: '845455',
  },
}

/** One-liner built once from the address config, reused for aria labels. */
export const fullAddress = `${CONTACT_DATA.address.village}, Post: ${CONTACT_DATA.address.post}, ${CONTACT_DATA.address.district}, ${CONTACT_DATA.address.state}, PIN: ${CONTACT_DATA.address.pincode}`

/**
 * Google Maps destination — a plain search query for the supplied address.
 * The map pin itself has NOT been verified; the link simply reproduces the
 * search a customer would type.
 */
export const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  `${CONTACT_DATA.address.village}, ${CONTACT_DATA.address.post}, ${CONTACT_DATA.address.district}, ${CONTACT_DATA.address.state} ${CONTACT_DATA.address.pincode}`,
)}`

/** Booking form option lists — content config, not presentation. */
export const EVENT_TYPES = [
  'Wedding',
  'Reception',
  'Engagement',
  'Haldi Ceremony',
  'Mehndi Ceremony',
  'Birthday Party',
  'Anniversary',
  'Corporate Event',
  'Other',
]

export const GUEST_COUNTS = [
  'Below 100',
  '100–300',
  '300–500',
  '500–1000',
  'Above 1000',
]

export const CONTACT_IMAGE = {
  src: 'https://images.pexels.com/photos/39926345/pexels-photo-39926345.jpeg?auto=compress&cs=tinysrgb&w=1600',
  alt: 'Guests gathered at an open-air wedding ceremony surrounded by elegant stage decoration',
  caption: 'Licensed sample imagery, shown while the Vivek Tent House project gallery is curated.',
}
