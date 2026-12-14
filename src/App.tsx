import { Sparkles } from 'lucide-react';
import { useGraphicsTier } from './hooks/useGraphicsTier';
import { useLenisGsap } from './hooks/useLenisGsap';
import { useRestaurantStore } from './store/useRestaurantStore';
import { Navbar } from './components/layout/Navbar';
import { MobileNavDrawer } from './components/layout/MobileNavDrawer';
import { TableLedgerDrawer } from './components/layout/TableLedgerDrawer';
import { LiveTickerBar } from './components/layout/LiveTickerBar';
import { FlyingDishOverlay } from './components/ui/FlyingDishOverlay';
import { Preloader } from './components/sections/Preloader';
import { HeroTurntableSection } from './components/sections/HeroTurntableSection';
import { SetYourTableSection } from './components/sections/SetYourTableSection';
import { KitchenAndFeastsSection } from './components/sections/KitchenAndFeastsSection';
import { SpacesGallerySection } from './components/sections/SpacesGallerySection';
import { MenuBookSection } from './components/sections/MenuBookSection';
import { ReservationSection } from './components/sections/ReservationSection';
import { CocktailBarSection } from './components/sections/CocktailBarSection';
import { ChefSpecialsSection } from './components/sections/ChefSpecialsSection';
import { NightMoodsSection } from './components/sections/NightMoodsSection';
import { FireVsSteamSection } from './components/sections/FireVsSteamSection';
import { FooterSection } from './components/sections/FooterSection';

export default function App() {
  const motionPaused = useRestaurantStore((s) => s.motionPaused);
  const toastMessage = useRestaurantStore((s) => s.toastMessage);

  useGraphicsTier();
  useLenisGsap(motionPaused);

  return (
    <div
      data-motion-paused={motionPaused ? 'true' : 'false'}
      className="relative min-h-dvh bg-[#FDFBF7] text-[#1C1714]"
    >
      {/* WCAG 2.4.1 Skip Link */}
      <a href="#main-heading" className="skip-link visually-hidden">
        Skip to main content
      </a>

      {/* Native CSS Scroll-Driven Top Progress Hairline */}
      <div className="scroll-progress-bar" aria-hidden="true" />

      {/* Cinematic Hearth Preloader */}
      <Preloader />

      {/* Global Chrome */}
      <Navbar />

      {/* Main Culinary Narrative Journey (Sections 2–11) */}
      <main>
        <HeroTurntableSection />
        <SetYourTableSection />
        <KitchenAndFeastsSection />
        <SpacesGallerySection />
        <MenuBookSection />
        <ReservationSection />
        <CocktailBarSection />
        <ChefSpecialsSection />
        <NightMoodsSection />
        <FireVsSteamSection />
      </main>

      {/* Section 12: WebGL Silk Mesh Footer */}
      <FooterSection />

      {/* Global Ambient Ticker, 3D Flying Dish Transfer Layer & Accessible Drawers */}
      <FlyingDishOverlay />
      <LiveTickerBar />
      <MobileNavDrawer />
      <TableLedgerDrawer />

      {/* Centralized Polite Toast Announcer */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed bottom-12 right-5 z-[75] max-w-xs"
      >
        {toastMessage && (
          <div className="flex items-center gap-2.5 rounded-full border border-[#F2A93B]/60 bg-[#1B5E4B] px-4 py-2.5 text-xs font-semibold text-white shadow-[0_12px_36px_rgba(27,94,75,0.35)]">
            <Sparkles className="h-3.5 w-3.5 text-[#FFD180] shrink-0" aria-hidden="true" />
            <span>{toastMessage}</span>
          </div>
        )}
      </div>
    </div>
  );
}
