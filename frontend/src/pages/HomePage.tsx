import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  ChevronDown,
  Clock,
  ExternalLink,
  MapPin,
  Phone,
  Sparkles,
  X,
} from 'lucide-react';
import { HeroScene3D } from '../components/three/HeroScene3D';
import { MenuExplorer } from '../components/MenuExplorer';
import { ReservationWidget } from '../components/ReservationWidget';
import type { RestaurantInfo } from '../types';

gsap.registerPlugin(ScrollTrigger);

const GRILL_SHOWCASE = [
  {
    title: 'Al Faham',
    subtitle: 'Charcoal-Spiced Heritage',
    description: 'Marinated in garlic, pepper, and citrus before finishing slowly over live glowing embers.',
    image: '/images/al-faham.jpg',
    slug: 'al-faham',
  },
  {
    title: 'BBQ Chicken',
    subtitle: 'Flame-Kissed Skewers',
    description: 'Indo-Arabic skewered cuts and house-style BBQ platters plated with cooling dips.',
    image: '/images/bbq-chicken.jpg',
    slug: 'bbq-chicken',
  },
  {
    title: 'Grilled Chicken',
    subtitle: 'Sumac & Golden Herb',
    description: 'Bright citrus-and-herb grilled chicken paired with charred vegetables and saffron yogurt.',
    image: '/images/grilled-chicken.jpg',
    slug: 'grilled-chicken',
  },
];

const GALLERY_ITEMS = [
  { src: '/images/hero-fallback.jpg', caption: 'The Arabian Arch · Concept Visual', span: 'wide' },
  { src: '/images/chicken-mandi.jpg', caption: 'Classic Chicken Mandi (Sample)', span: '' },
  { src: '/images/mutton-mandi.jpg', caption: 'Signature Mutton Mandi (Sample)', span: '' },
  { src: '/images/dining-atmosphere.jpg', caption: 'Evening Lantern Atmosphere', span: 'wide' },
  { src: '/images/starters.jpg', caption: 'Arabian Mezze Starters (Sample)', span: '' },
  { src: '/images/desserts.jpg', caption: 'Warm Pistachio Kunafa (Sample)', span: '' },
  { src: '/images/rice-dishes.jpg', caption: 'Saffron Spiced Rice (Sample)', span: 'wide' },
  { src: '/images/story-spices.jpg', caption: 'Whole Arabian Spices', span: '' },
  { src: '/images/al-faham.jpg', caption: 'Charcoal Al Faham (Sample)', span: '' },
];

export const HomePage: React.FC<{ info?: RestaurantInfo | null }> = ({ info }) => {
  const pageRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const scrollProgressRef = useRef(0);

  const [staticMode, setStaticMode] = useState(false);
  const [lightbox, setLightbox] = useState<{ src: string; caption: string } | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setStaticMode(true);
      return;
    }

    const ctx = gsap.context(() => {
      // Reveal branding after opening lanterns/arch beat
      gsap.from('.hero-reveal', {
        y: 34,
        opacity: 0,
        duration: 1.15,
        stagger: 0.14,
        delay: 0.9,
        ease: 'power3.out',
      });

      // Scroll-linked 3D camera progress for Section 1 -> Section 2
      if (heroRef.current) {
        ScrollTrigger.create({
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
          onUpdate: (self) => {
            scrollProgressRef.current = self.progress;
          },
        });
      }

      // Section scroll-triggered reveals
      gsap.utils.toArray<HTMLElement>('.gsap-reveal').forEach((el) => {
        gsap.from(el, {
          y: 42,
          opacity: 0,
          duration: 0.95,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 84%',
            once: true,
          },
        });
      });

      // Parallax zoom on atmosphere banner
      gsap.fromTo(
        '.atmosphere-parallax-img',
        { scale: 1.12, yPercent: -5 },
        {
          scale: 1,
          yPercent: 5,
          ease: 'none',
          scrollTrigger: {
            trigger: '.atmosphere-banner',
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        },
      );
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const mapsUrl = info?.location.mapsUrl || 'https://maps.app.goo.gl/fpxs7w3a9JyhtWWq5';
  const phone = info?.phone || '+91 97016 23377';

  return (
    <div ref={pageRef}>
      {/* SECTION 1: Cinematic 3D Introduction */}
      <section ref={heroRef} className="hero-stage" aria-label="ARABEiQ Restaurant Hero">
        <div className="hero-canvas-layer">
          <HeroScene3D scrollProgressRef={scrollProgressRef} forceStatic={staticMode} />
        </div>
        <div className="hero-vignette" />

        <div className="hero-content">
          <p className="hero-location hero-reveal">Mangalam · Tirupati · Andhra Pradesh</p>
          <h1 className="hero-brand hero-reveal">
            ARABEiQ
            <span className="hero-brand-sub">RESTAURANT</span>
          </h1>
          <p className="hero-tagline hero-reveal">“A Taste of Arabia.”</p>
          <div className="hero-ctas hero-reveal">
            <Link to="/menu" className="btn btn-primary btn-lg">
              Explore Menu <ArrowRight size={16} />
            </Link>
            <Link to="/reservations" className="btn btn-outline btn-lg">
              Reserve a Table
            </Link>
          </div>
        </div>

        <a href="#signature-mandi" className="hero-scroll-hint" aria-label="Scroll to explore">
          <span>Scroll</span>
          <span className="scroll-line" />
          <ChevronDown size={14} />
        </a>

        <button
          type="button"
          className="btn btn-ghost btn-sm hero-mode-toggle"
          onClick={() => setStaticMode((v) => !v)}
          aria-pressed={staticMode}
        >
          <Sparkles size={13} /> {staticMode ? 'Enable 3D Stage' : 'Static View'}
        </button>
      </section>

      {/* SECTION 2: Signature Mandi Platter Showcase */}
      <section id="signature-mandi" className="section section-charcoal">
        <div className="container">
          <div className="split-grid gsap-reveal">
            <div className="arch-frame">
              <img
                src="/images/mutton-mandi.jpg"
                alt="Signature Arabian Mutton Mandi platter on antique brass tray"
                className="split-visual-aspect"
              />
            </div>

            <div>
              <span className="eyebrow">Signature Craft</span>
              <h2 className="display-title">The Ceremonial Mandi Platter</h2>
              <p className="editorial-sub">Layered saffron basmati, slow-roasted spice &amp; golden hospitality.</p>
              <p className="section-desc">
                Designed around communal Arabian dining, our Mandi showcase pairs long-grain fragrant rice infused with cardamom, black lime, and saffron with tender spiced chicken and mutton platters. Presented with toasted nuts, caramelized onions, and cooling house-style chutneys.
              </p>

              <div className="highlight-stats">
                <div>
                  <span className="stat-value">08</span>
                  <span className="stat-label">Menu Categories</span>
                </div>
                <div>
                  <span className="stat-value">INR (₹)</span>
                  <span className="stat-label">Local Currency</span>
                </div>
                <div>
                  <span className="stat-value">Sample</span>
                  <span className="stat-label">Prices Pending Verify</span>
                </div>
              </div>

              <div style={{ marginTop: '2rem', display: 'flex', gap: '0.85rem', flexWrap: 'wrap' }}>
                <Link to="/menu?category=chicken-mandi" className="btn btn-primary">
                  Chicken Mandi
                </Link>
                <Link to="/menu?category=mutton-mandi" className="btn btn-outline">
                  Mutton Mandi
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: Al Faham & Grilled Chicken Showcase */}
      <section className="section">
        <div className="container">
          <div className="section-header center gsap-reveal">
            <span className="eyebrow">From The Charcoal Pit</span>
            <h2 className="display-title">Al Faham &amp; Fire-Grilled Cuts</h2>
            <p className="section-desc">
              A showcase of smoky Arabian marinades, tender flame-charred skewers, and bright lemon-sumac grilled plates curated for Tirupati evenings.
            </p>
          </div>

          <div className="grill-grid gsap-reveal">
            {GRILL_SHOWCASE.map((card) => (
              <Link key={card.slug} to={`/menu?category=${card.slug}`} className="editorial-card">
                <div className="editorial-card-media">
                  <img src={card.image} alt={card.title} loading="lazy" />
                </div>
                <div className="editorial-card-body">
                  <span style={{ fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--gold)' }}>
                    {card.subtitle}
                  </span>
                  <h3 className="editorial-card-title">{card.title}</h3>
                  <p style={{ margin: 0, color: 'var(--stone)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                    {card.description}
                  </p>
                  <span
                    style={{
                      marginTop: 'auto',
                      paddingTop: '0.85rem',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: '0.74rem',
                      letterSpacing: '0.14em',
                      textTransform: 'uppercase',
                      color: 'var(--gold-bright)',
                    }}
                  >
                    Explore Selection <ArrowRight size={14} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: Arabian Dining Atmosphere */}
      <section className="section" style={{ paddingTop: '1.5rem' }}>
        <div className="container gsap-reveal">
          <div className="atmosphere-banner">
            <img
              src="/images/dining-atmosphere.jpg"
              alt="Arabian restaurant interior concept with sculpted arches and glowing brass lanterns"
              className="atmosphere-parallax-img"
              loading="lazy"
            />
            <div className="atmosphere-overlay">
              <div style={{ maxWidth: 640 }}>
                <span className="eyebrow">Atmosphere</span>
                <h2 className="display-title" style={{ marginBottom: '0.75rem' }}>
                  Warm Lanterns, Deep Stone &amp; Quiet Grandeur
                </h2>
                <p className="section-desc" style={{ marginBottom: '1.6rem' }}>
                  Inspired by timeless Arabian courtyards and architectural arches, Arabeiq brings an elevated Indo-Arabic hospitality aesthetic to Mangalam, Tirupati — designed for family gatherings, celebrations, and unhurried dinners.
                </p>
                <Link to="/reservations" className="btn btn-primary">
                  Book Your Evening <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: Interactive Food Menu Preview */}
      <section id="menu-preview" className="section section-charcoal">
        <div className="container gsap-reveal">
          <div className="section-header" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', maxWidth: '100%', gap: '1rem' }}>
            <div style={{ maxWidth: 640 }}>
              <span className="eyebrow">Interactive Menu</span>
              <h2 className="display-title" style={{ marginBottom: '0.5rem' }}>Curated Arabian Selections</h2>
              <p className="section-desc">
                Filter across all eight categories, search dishes, inspect details, and build your order. All displayed prices are editable sample placeholders pending owner confirmation.
              </p>
            </div>
            <Link to="/menu" className="btn btn-outline">
              Full Menu Page <ArrowRight size={14} />
            </Link>
          </div>

          <MenuExplorer compactLimit={9} />
        </div>
      </section>

      {/* SECTION 6: Restaurant Story */}
      <section className="section">
        <div className="container">
          <div className="split-grid gsap-reveal">
            <div>
              <span className="eyebrow">Our Story</span>
              <h2 className="display-title">{info?.storyHeadline || 'Rooted in Patience, Smoke & Hospitality'}</h2>
              {(
                info?.storyParagraphs || [
                  'At Arabeiq Restaurant in Mangalam, Tirupati, the dining table draws inspiration from Arabian hospitality traditions — where shared platters of fragrant saffron rice, slow-cooked meats, and glowing charcoal grills bring families and friends together.',
                  'All brand claims, sourcing stories, opening hours, and dish pricing shown in this build are editable placeholders marked for confirmation by the restaurant owner prior to public launch.',
                ]
              ).map((para, idx) => (
                <p key={idx} className="section-desc" style={{ marginBottom: '1rem' }}>
                  {para}
                </p>
              ))}
              <span className="badge badge-warn">Editable Draft Copy · Confirm Before Launch</span>
            </div>

            <div className="arch-frame">
              <img
                src="/images/story-spices.jpg"
                alt="Whole Arabian spices including saffron, cardamom, dried black lime, and cinnamon in brass bowls"
                className="split-visual-aspect"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: Gallery */}
      <section id="gallery" className="section section-charcoal">
        <div className="container gsap-reveal">
          <div className="section-header center">
            <span className="eyebrow">Visual Journal</span>
            <h2 className="display-title">Gallery of Light &amp; Spice</h2>
            <p className="section-desc">
              Editorial concept imagery showcasing Arabian arches, lantern light, and signature Indo-Arabic presentations. Replace with live venue photography when available.
            </p>
          </div>

          <div className="gallery-grid">
            {GALLERY_ITEMS.map((item, idx) => (
              <button
                key={idx}
                type="button"
                className={`gallery-tile ${item.span}`}
                onClick={() => setLightbox(item)}
                style={{ padding: 0, background: 'none', textAlign: 'left' }}
                aria-label={`View gallery image: ${item.caption}`}
              >
                <img src={item.src} alt={item.caption} loading="lazy" />
                <div className="gallery-caption">{item.caption}</div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 8: Table Reservation */}
      <section id="reserve" className="section">
        <div className="container">
          <div className="split-grid gsap-reveal" style={{ alignItems: 'start' }}>
            <div>
              <span className="eyebrow">Table Reservation</span>
              <h2 className="display-title">Reserve Your Table at ARABEiQ</h2>
              <p className="editorial-sub">Live availability validated directly against our dining ledger.</p>
              <p className="section-desc" style={{ marginBottom: '1.5rem' }}>
                Select your date, party size, and preferred seating style. Our backend enforces live slot capacity and prevents duplicate bookings automatically.
              </p>
              <div className="surface-card" style={{ padding: '1.25rem' }}>
                <strong style={{ color: 'var(--gold-bright)', fontSize: '0.78rem', letterSpacing: '0.14em', textTransform: 'uppercase', display: 'block', marginBottom: 6 }}>
                  Booking Note
                </strong>
                <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--stone)' }}>
                  Time slots and seating capacity shown here are editable sample defaults managed via the admin dashboard until confirmed by ARABEiQ management.
                </p>
              </div>
            </div>

            <ReservationWidget />
          </div>
        </div>
      </section>

      {/* SECTION 9: Location & Contact */}
      <section id="contact" className="section section-charcoal">
        <div className="container gsap-reveal">
          <div className="split-grid">
            <div className="surface-card" style={{ padding: 'clamp(1.75rem, 4vw, 2.75rem)' }}>
              <span className="eyebrow">Location &amp; Contact</span>
              <h2 className="display-title" style={{ fontSize: 'clamp(1.8rem, 3.2vw, 2.5rem)' }}>
                Find Us in Mangalam, Tirupati
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', margin: '1.75rem 0' }}>
                <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'flex-start' }}>
                  <MapPin size={20} color="var(--gold)" style={{ marginTop: 3, flexShrink: 0 }} />
                  <div>
                    <strong style={{ display: 'block', fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--gold)' }}>
                      Address
                    </strong>
                    <span style={{ color: 'var(--ivory-soft)' }}>
                      {info?.location.addressLine || 'Mangalam, Tirupati, Andhra Pradesh, India (Exact street address to be verified)'}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'flex-start' }}>
                  <Phone size={20} color="var(--gold)" style={{ marginTop: 3, flexShrink: 0 }} />
                  <div>
                    <strong style={{ display: 'block', fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--gold)' }}>
                      Publicly Listed Phone
                    </strong>
                    <span style={{ color: 'var(--ivory-soft)' }}>
                      {phone}{' '}
                      {!info?.phoneVerified && (
                        <span className="badge badge-warn" style={{ marginLeft: 8 }}>Verify Before Launch</span>
                      )}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'flex-start' }}>
                  <Clock size={20} color="var(--gold)" style={{ marginTop: 3, flexShrink: 0 }} />
                  <div>
                    <strong style={{ display: 'block', fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--gold)' }}>
                      Opening Hours
                    </strong>
                    <span style={{ color: 'var(--ivory-soft)' }}>
                      {info?.hoursVerified
                        ? 'Updated live from restaurant settings.'
                        : 'Pending owner confirmation — editable in Admin Dashboard.'}
                    </span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap' }}>
                <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                  Open Google Maps <ExternalLink size={15} />
                </a>
                <a href={`tel:${phone.replace(/\s+/g, '')}`} className="btn btn-outline">
                  Call Listed Number
                </a>
              </div>
            </div>

            <div className="arch-frame">
              <img
                src="/images/chicken-mandi.jpg"
                alt="ARABEiQ Restaurant Mangalam Tirupati featured Chicken Mandi platter"
                className="split-visual-aspect"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>

      {lightbox && (
        <div className="backdrop" role="dialog" aria-modal="true" onClick={() => setLightbox(null)}>
          <div className="modal-card" style={{ maxWidth: 940, overflow: 'hidden' }} onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setLightbox(null)}
              aria-label="Close lightbox"
              style={{ position: 'absolute', top: '1rem', right: '1rem', zIndex: 5, background: 'rgba(8,7,6,0.82)' }}
            >
              <X size={18} />
            </button>
            <img src={lightbox.src} alt={lightbox.caption} style={{ width: '100%', maxHeight: '76vh', objectFit: 'cover' }} />
            <div style={{ padding: '1rem 1.4rem', fontFamily: 'var(--font-display)', letterSpacing: '0.08em', color: 'var(--gold-bright)' }}>
              {lightbox.caption}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
