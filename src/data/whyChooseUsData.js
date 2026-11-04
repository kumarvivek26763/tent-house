/**
 * WHY CHOOSE US DATA
 * ==================
 * Content lives here, separate from the presentation components, so a future
 * Spring Boot API can serve the same shape without touching the UI.
 *
 * TEMPORARY SAMPLE MEDIA
 * The supporting photograph is licensed stock (Pexels, URL verified live
 * before embedding and hotlink-stable). It is NOT presented as work created
 * by Vivek Tent House — the section renders a visible sample-imagery note.
 *
 * `icon` carries a lucide-react component reference. When the Spring Boot
 * API replaces this file, map its icon identifier strings through a small
 * lookup in the feature component instead of importing icons here.
 */

import { Sparkles, Gem, Users, CalendarCheck } from 'lucide-react'

export const WHY_CHOOSE_US_FEATURES = [
  {
    id: 'creative-designs',
    title: 'Creative Designs',
    description:
      'Every event has its own story. We create thoughtful decoration concepts that reflect your vision, style, and celebration.',
    icon: Sparkles,
  },
  {
    id: 'premium-quality',
    title: 'Premium Quality',
    description:
      'From elegant fabrics to beautiful floral arrangements, we focus on quality materials and attention to every detail.',
    icon: Gem,
  },
  {
    id: 'experienced-team',
    title: 'Experienced Team',
    description:
      'Our dedicated team works together to coordinate decorations, arrangements, and event setups with care and professionalism.',
    icon: Users,
  },
  {
    id: 'reliable-execution',
    title: 'Reliable Execution',
    description:
      'We value your time and trust. Our team focuses on organized planning, timely setup, and smooth event execution.',
    icon: CalendarCheck,
  },
]

export const WHY_CHOOSE_US_IMAGE = {
  src: 'https://images.pexels.com/photos/36836726/pexels-photo-36836726.jpeg?auto=compress&cs=tinysrgb&w=1600',
  alt: 'Couple under a vividly decorated mandap with hanging floral garlands at a wedding venue',
  caption:
    'Licensed sample imagery, shown while the Vivek Tent House project gallery is curated.',
}
