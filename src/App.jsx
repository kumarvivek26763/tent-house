import { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { createSmoothScroll } from './lib/smoothScroll.js'
import { ThemeProvider } from './theme/ThemeProvider.jsx'
import { LanguageProvider } from './i18n/LanguageProvider.jsx'
import { AuthProvider } from './auth/AuthProvider.jsx'
import { RequireAuth } from './auth/RequireAuth.jsx'
import { Navigation1 } from '@/components/ui/navigation-1.jsx'
import ViewfinderHero from './components/Hero/ViewfinderHero.jsx'
import AboutSection from './components/About/AboutSection.jsx'
import ServicesSection from './components/Services/ServicesSection.jsx'
import PortfolioSection from './components/Portfolio/PortfolioSection.jsx'
import WhyChooseUsSection from './components/WhyChooseUs/WhyChooseUsSection.jsx'
import ContactBookingSection from './components/ContactBooking/ContactBookingSection.jsx'
import Footer from './components/Footer/Footer.jsx'
import AdminLoginPage from './admin/AdminLoginPage.jsx'
import AdminLayout from './admin/AdminLayout.jsx'
import AdminDashboardPage from './admin/AdminDashboardPage.jsx'
import EnquiriesPage from './admin/enquiries/EnquiriesPage.jsx'
import CustomersPage from './admin/customers/CustomersPage.jsx'
import BookingsPage from './admin/bookings/BookingsPage.jsx'

function PublicSite() {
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
    <>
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
    </>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<PublicSite />} />
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route
                path="/admin"
                element={
                  <RequireAuth>
                    <AdminLayout />
                  </RequireAuth>
                }
              >
                <Route index element={<AdminDashboardPage />} />
                <Route path="enquiries" element={<EnquiriesPage />} />
                <Route path="customers" element={<CustomersPage />} />
                <Route path="bookings" element={<BookingsPage />} />
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  )
}
