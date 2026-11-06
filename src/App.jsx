import { useEffect } from 'react'
import { createSmoothScroll } from './lib/smoothScroll.js'
import { ThemeProvider } from './theme/ThemeProvider.jsx'
import { LanguageProvider } from './i18n/LanguageProvider.jsx'
import { Navigation1 } from '@/components/ui/navigation-1.jsx'
import ViewfinderHero from './components/Hero/ViewfinderHero.jsx'
import AboutSection from './components/About/AboutSection.jsx'
import ServicesSection from './components/Services/ServicesSection.jsx'
import PortfolioSection from './components/Portfolio/PortfolioSection.jsx'
import WhyChooseUsSection from './components/WhyChooseUs/WhyChooseUsSection.jsx'
import ContactBookingSection from './components/ContactBooking/ContactBookingSection.jsx'
import Footer from './components/Footer/Footer.jsx'

export default function App() {
  // Lenis owns wheel/touch inertia and reports through the GSAP ticker, so
  // the sections' pinned scrubs inherit the same easing instead of fighting
  // native scroll.
  useEffect(() => {
    const smooth = createSmoothScroll()
    return () => {
      smooth?.destroy()
    }
  }, [])

  return (
    <ThemeProvider>
      <LanguageProvider>
        {/* Header + hero share the #home anchor so the navbar's Home link —
            and the brand logo — land at the very top of the document (y = 0). */}
        <div id="home">
          <header className="relative z-30">
            <Navigation1 />
          </header>

          <ViewfinderHero />
        </div>

        <AboutSection />

        <ServicesSection />

        <PortfolioSection />

        <WhyChooseUsSection />

        <ContactBookingSection />

        <Footer />
      </LanguageProvider>
    </ThemeProvider>
  )
}
