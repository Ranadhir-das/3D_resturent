import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ArrowUpRight, CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { BRAND } from '../../config/brand';
import { scrollToAnchor } from '../../hooks/useLenisGsap';
import { useViewVisibility } from '../../hooks/useViewVisibility';
import { supportsWebGL } from '../../hooks/useGraphicsTier';
import { FooterMeshScene } from '../../three/scenes/FooterMeshScene';
import { WebGLErrorBoundary } from '../../three/WebGLErrorBoundary';

export function FooterSection() {
  const footerRef = useRef<HTMLElement | null>(null);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [canvasMounted, setCanvasMounted] = useState(false);

  const isVisible = useViewVisibility(footerRef, '350px', false);
  const webglReady = useMemo(() => supportsWebGL(), []);

  // Latch mount once user approaches footer -> zero WebGL teardown/flash on scroll!
  useEffect(() => {
    if (isVisible && !canvasMounted) {
      setCanvasMounted(true);
    }
  }, [isVisible, canvasMounted]);

  const glConfig = useMemo(
    () => ({
      antialias: false,
      alpha: false,
      powerPreference: 'low-power' as const,
    }),
    []
  );

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer
      ref={footerRef}
      className="relative overflow-hidden border-t border-[#E3D8C7] bg-[#7A1B27] pt-12 sm:pt-16 pb-20 sm:pb-24 text-white"
    >
      {/* Luminous Royal Claret & Saffron Gold WebGL Silk Backdrop */}
      <div className="pointer-events-none absolute inset-0 z-0 opacity-95">
        {webglReady && canvasMounted && (
          <WebGLErrorBoundary>
            <Canvas
              frameloop={isVisible ? 'always' : 'never'}
              dpr={[1, 1.25]}
              gl={glConfig}
              onCreated={({ gl }) => {
                gl.domElement.addEventListener('webglcontextlost', (e) => e.preventDefault());
              }}
            >
              <FooterMeshScene isVisible={isVisible} />
            </Canvas>
          </WebGLErrorBoundary>
        )}
      </div>

      <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 xl:px-10">
        {/* Top Monumental Invitation Row (matching Video 00:57–00:59) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end border-b border-white/20 pb-10 sm:pb-12">
          <div className="lg:col-span-7 space-y-3 sm:space-y-4">
            <span className="inline-block rounded-full border border-[#FFD180]/50 bg-black/20 px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.26em] text-[#FFD180] backdrop-blur-sm">
              {BRAND.name} · {BRAND.location.city}
            </span>
            <h2 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-bold leading-[0.94] text-white">
              Let’s Raise a Glass{' '}
              <span className="italic font-normal text-[#FFD180]">Together.</span>
            </h2>
          </div>

          {/* Chef's Table VIP Newsletter — Crisp Bright Pure-White Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-white/30 bg-white/96 p-5 sm:p-6 text-[#1C1714] shadow-[0_20px_50px_rgba(32,6,10,0.28)]">
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#8E2430]">
                The Hearth Dispatch
              </p>
              <p className="mt-1 text-xs text-[#574C43]">
                Seasonal truffle harvests, guest bartender takeovers, and priority cellar bookings.
              </p>

              {subscribed ? (
                <div className="mt-4 flex items-center gap-2 rounded-2xl border border-[#1B5E4B]/30 bg-[#EAF5F1] px-4 py-3 text-xs font-semibold text-[#1B5E4B]">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>You’re on the Chef’s Table private list.</span>
                </div>
              ) : (
                <form
                  onSubmit={handleSubscribe}
                  className="mt-4 flex flex-col sm:flex-row gap-2"
                >
                  <label htmlFor="vip-email" className="visually-hidden">
                    Email address for Chef’s Table Dispatch
                  </label>
                  <input
                    id="vip-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="min-w-0 flex-1 rounded-full border border-[#D8CBB8] bg-[#FDFBF7] px-4 py-2.5 text-xs text-[#1C1714] placeholder:text-[#786C61]"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1 rounded-full bg-[#8E2430] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.15em] text-white hover:bg-[#1B5E4B] transition-colors cursor-pointer shrink-0"
                  >
                    Join
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Structured Navigation & Contact Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10 py-10 text-sm">
          {/* Brand Seal & Philosophy */}
          <div className="space-y-3.5">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white font-serif text-lg font-extrabold tracking-wider text-[#8E2430] shadow-sm">
                {BRAND.monogram}
              </span>
              <div>
                <p className="font-serif text-2xl font-bold tracking-[0.22em] text-white">
                  {BRAND.name}
                </p>
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#FFD180]">
                  Contemporary Asian Hearth
                </p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-white/85">
              Wood-fire wok craft, 0.7mm hand-pleated dim sum, and botanical nocturnal pourings on Mumbai’s seaface promenade.
            </p>
          </div>

          {/* Explore Links */}
          <div className="space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#FFD180]">
              Explore
            </h3>
            <ul className="space-y-2 text-xs text-white/85">
              {[
                ['#hero-signatures', 'Signature Turntable'],
                ['#set-your-table', '3D Table Configurator'],
                ['#open-the-book', 'Interactive 3D Menu Book'],
                ['#jade-bar', 'The Jade Cocktail Bar'],
                ['#fire-vs-steam', 'Fire vs. Steam Craft'],
              ].map(([href, label]) => (
                <li key={href}>
                  <a
                    href={href}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToAnchor(href);
                    }}
                    className="hover:text-[#FFD180] transition-colors"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Hours */}
          <div className="space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#FFD180]">
              Hours
            </h3>
            <dl className="space-y-2 text-xs text-white/85">
              <div>
                <dt className="text-white font-semibold">Lunch Service</dt>
                <dd className="tabular-nums-mono">{BRAND.hours.lunch}</dd>
              </div>
              <div>
                <dt className="text-white font-semibold">Dinner &amp; Wok Hearth</dt>
                <dd className="tabular-nums-mono">{BRAND.hours.dinner}</dd>
              </div>
              <div>
                <dt className="text-white font-semibold">The Jade Bar</dt>
                <dd className="tabular-nums-mono">{BRAND.hours.bar}</dd>
              </div>
            </dl>
          </div>

          {/* Contact */}
          <div className="space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#FFD180]">
              Find Us
            </h3>
            <ul className="space-y-2.5 text-xs text-white/85">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#FFD180] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  {BRAND.location.street}
                  <br />
                  {BRAND.location.city}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[#FFD180] shrink-0" aria-hidden="true" />
                <span className="tabular-nums-mono">{BRAND.location.phone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-[#FFD180] shrink-0" aria-hidden="true" />
                <span>{BRAND.location.email}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Copyright Hairline */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-white/20 pt-5 text-[11px] text-white/80 text-center sm:text-left">
          <p>© {new Date().getFullYear()} {BRAND.name} Hearth Atelier. All rights reserved.</p>
          <p className="font-medium tracking-wide text-white/90">
            Designed &amp; Crafted by{' '}
            <a
              href="https://github.com/Ranadhir-das"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-[#FFD180] hover:text-white underline underline-offset-4 transition-colors"
            >
              Ranadhir
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
