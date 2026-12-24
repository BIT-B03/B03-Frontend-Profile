import React from 'react';
import Navbar from '../../components/layout/Navbar';
import GuestMemberBackground from '../../components/layout/GuestMemberBackground';
import ContactHero from '../../components/public/contact/ContactHero';
import ContactInfoGrid from '../../components/public/contact/ContactInfoGrid';
import ContactMapCard from '../../components/public/contact/ContactMapCard';

export default function Contact() {
const navItems = [
    { label: 'Home', href: '/' },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
    { label: 'People', href: '/people' },
    { label: 'Project', href: '/project' }
];

    return (
        <GuestMemberBackground>
            <Navbar navItems={navItems} />
            <main className="max-w-5xl mx-auto px-6 text-white">
                <div className='pt-4'>
                    <ContactHero />
                    <ContactInfoGrid />
                    <ContactMapCard />
                </div>
            </main>
        </GuestMemberBackground>
    );
}
