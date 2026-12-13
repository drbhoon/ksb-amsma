'use client';

import Link from 'next/link';
import { useState } from 'react';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/#responsible-extraction', label: 'Our Work' },
  { href: '/committee', label: 'Committee' },
  // Resources left the public navigation when the library became a
  // membership benefit; Awards takes its place. Members reach Resources
  // from their own area.
  { href: '/awards', label: 'Awards' },
  { href: '/forum', label: 'Forum' },
  { href: '/events', label: 'Events' },
  { href: '/blog', label: 'Blog' },
];

export function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="amsma-header">
      <div className="amsma-header-inner">
        <Link href="/" className="amsma-brand" aria-label="AMSMA home">
          <img src="/assets/brand/AMSMA_QuarryStrata_Option3_Primary.svg" alt="" className="amsma-brand-symbol" width="96" height="91" />
          <span className="amsma-brand-lockup">
            <span className="amsma-brand-word">AMSMA</span>
            <span className="amsma-brand-name">Aggregate and M-Sand<br />Manufacturers Association</span>
            <span className="amsma-brand-est">Est. 2026</span>
          </span>
        </Link>
        <button type="button" className="amsma-menu-toggle" aria-label={open ? 'Close main menu' : 'Open main menu'} aria-expanded={open} aria-controls="amsma-navigation" onClick={() => setOpen((value) => !value)}>
          <span>Menu</span><span className="amsma-menu-icon" aria-hidden="true" />
        </button>
        <nav id="amsma-navigation" className={`amsma-nav ${open ? 'is-open' : ''}`} aria-label="Main navigation">
          {NAV_LINKS.map((link) => <Link key={link.href} href={link.href} onClick={() => setOpen(false)}>{link.label}</Link>)}
          {/* The only way in used to be a "Login" link buried in the footer.
              This stays a plain static link so the public pages are not forced
              to render per request: /portal/login already sends anyone who is
              already signed in straight on to their own area. */}
          <Link href="/portal/login" className="amsma-nav-account" onClick={() => setOpen(false)}>Sign in</Link>
          <Link href="/membership" className="amsma-nav-cta" onClick={() => setOpen(false)}>Membership</Link>
        </nav>
      </div>
    </header>
  );
}
