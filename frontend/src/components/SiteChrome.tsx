"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Menu, Phone, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HOTEL_PHONE } from "@/lib/rooms";

const sections = [
  ["About", "about"], ["Rooms", "rooms"], ["Amenities", "amenities"], ["Gallery", "gallery"], ["Contact", "contact"],
] as const;

/**
 * Site header. On the home page the links are in-page anchors (`#rooms`); on other
 * pages they point back to the home page's sections (`/#rooms`).
 */
export function SiteHeader({ onHome = false, ctaHref, ctaLabel = "Enquire now" }: { onHome?: boolean; ctaHref?: string; ctaLabel?: string }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const base = onHome ? "" : "/";
  const cta = ctaHref ?? `${base}#booking`;

  return (
    <>
      <header className="site-header">
        <Link className="brand-lockup" href={onHome ? "#home" : "/"} aria-label="JK Residency home">
          <span className="brand-mark">JK</span>
          <span><strong>JK RESIDENCY</strong><small>Your Comfort, Our Priority</small></span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {sections.map(([label, id]) => <a key={id} href={`${base}#${id}`}>{label}</a>)}
        </nav>
        <Button asChild className="header-book"><a href={cta}>{ctaLabel} <ArrowUpRight /></a></Button>
        <Button variant="ghost" size="icon" className="menu-toggle" aria-label={menuOpen ? "Close menu" : "Open menu"} onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X /> : <Menu />}
        </Button>
      </header>
      {menuOpen && (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          {sections.map(([label, id]) => <a key={id} href={`${base}#${id}`} onClick={() => setMenuOpen(false)}>{label}</a>)}
          <a className="mobile-book" href={cta} onClick={() => setMenuOpen(false)}>{ctaLabel} <ArrowRight /></a>
        </nav>
      )}
    </>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <Link className="brand-lockup footer-brand" href="/"><span className="brand-mark">JK</span><span><strong>JK RESIDENCY</strong><small>Your Comfort, Our Priority</small></span></Link>
        <p>Comfortable accommodation in Hyerpet, Chirala.</p>
        <a className="footer-phone" href={`tel:${HOTEL_PHONE}`}><Phone size={15} /> {HOTEL_PHONE}</a>
      </div>
      <div className="footer-bottom">
        <span>© 2026 JK Residency. All Rights Reserved.</span>
        <span>Room details and hotel policies should be confirmed directly with the property.</span>
        <a href="https://www.justdial.com/Chirala/JK-Residency-Opp-Street-To-Hdfc-Bank-Hyerpet/99" target="_blank" rel="noreferrer">Local listing <ArrowUpRight size={13} /></a>
      </div>
    </footer>
  );
}
