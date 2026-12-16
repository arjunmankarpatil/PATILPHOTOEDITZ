import { useRef } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { LayerStudioSection } from './components/LayerStudioSection';
import { CapabilitiesBento } from './components/CapabilitiesBento';
import { DevicesSection } from './components/DevicesSection';
import { Footer } from './components/Footer';

const PAVILION_PHOTO_URL = '/src/assets/images/evopix_editorial_portrait_1797436656473.jpg';
const MOUNTAIN_PHOTO_URL = '/src/assets/images/evopix_mountain_dusk_1797436650924.jpg';
const TABLET_PHOTO_URL = '/src/assets/images/evopix_tablet_studio_1797436655539.jpg';

export default function App() {
  const emailInputRef = useRef<HTMLInputElement | null>(null);

  function handleScrollToDownload() {
    const el = document.getElementById('devices');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    window.setTimeout(() => {
      emailInputRef.current?.focus();
    }, 350);
  }

  return (
    <div className="min-h-screen bg-[#090B10] text-[#F4F6FB]">
      <Navbar onDownloadClick={handleScrollToDownload} />
      <main>
        <HeroSection
          heroPhotoUrl={PAVILION_PHOTO_URL}
          onDownloadClick={handleScrollToDownload}
        />
        <LayerStudioSection
          pavilionPhotoUrl={PAVILION_PHOTO_URL}
          mountainPhotoUrl={MOUNTAIN_PHOTO_URL}
        />
        <CapabilitiesBento />
        <DevicesSection
          tabletPhotoUrl={TABLET_PHOTO_URL}
          emailInputRef={emailInputRef}
        />
      </main>
      <Footer />
    </div>
  );
}
