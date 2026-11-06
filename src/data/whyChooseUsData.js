/**
 * WHY CHOOSE US DATA
 * ==================
 * Structural content, separate from presentation. Titles and descriptions
 * live in src/i18n (wcu.features) keyed by `id` so language can change
 * without touching this file.
 *
 * TEMPORARY SAMPLE MEDIA
 * The supporting photograph is licensed stock (Pexels, URL verified live
 * before embedding and hotlink-stable). It is NOT presented as work created
 * by Vivek Tent House — the section renders a visible sample-imagery note
 * whose copy comes from src/i18n.
 *
 * `icon` carries a lucide-react component reference. When the Spring Boot
 * API replaces this file, map its icon identifier strings through a small
 * lookup in the feature component instead of importing icons here.
 */

import { Sparkles, Gem, Users, CalendarCheck } from 'lucide-react'

export const WHY_CHOOSE_US_FEATURES = [
  { id: 'creative-designs', icon: Sparkles },
  { id: 'premium-quality', icon: Gem },
  { id: 'experienced-team', icon: Users },
  { id: 'reliable-execution', icon: CalendarCheck },
]

export const WHY_CHOOSE_US_IMAGE = {
  src: 'https://images.pexels.com/photos/36836726/pexels-photo-36836726.jpeg?auto=compress&cs=tinysrgb&w=1600',
}
