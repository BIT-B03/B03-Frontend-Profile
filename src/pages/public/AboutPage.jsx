import React from 'react'
import Navbar from '../../components/layout/Navbar'
import AboutHeroSection from '../../components/public/about/AboutHeroSection'
import MissionVisionSection from '../../components/public/about/MissionVisionSection'
import TeamValuesSection from '../../components/public/about/TeamValuesSection'
import Footer from '../../components/layout/Footer'

export default function AboutPage() {
  const navItems = [
    { label: 'Home', href: '/' },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
    { label: 'People', href: '/people' },
    { label: 'Project', href: '/project' }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-black to-black text-white">
      <Navbar navItems={navItems} />
      
      <section>
        <AboutHeroSection />
      </section>

      <main className="max-w-5xl mx-auto px-6">
        <section>
          <MissionVisionSection />
        </section>

        <section>
          <TeamValuesSection />
        </section>
      </main>

      <section>
        <Footer />
      </section>
    </div>
  )
}
