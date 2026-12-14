import { CampusCanvas } from './scene/CampusCanvas';
import { CasualChatModal } from './components/CasualChatModal';
import { DialogueModal } from './components/DialogueModal';
import { Hud } from './components/Hud';
import { MinigameModal } from './components/MinigameModal';
import { PauseMenuModal } from './components/PauseMenuModal';
import { PosterModal } from './components/PosterModal';
import { TourGuideOverlay } from './components/TourGuideOverlay';
import { WelcomeOverlay } from './components/WelcomeOverlay';
import { useGameStore } from './store/gameStore';

export function App() {
  const isTransitioning = useGameStore((s) => s.isTransitioning);
  const modalOpen = useGameStore((s) =>
    Boolean(
      s.activeNpcId ||
        s.activePosterId ||
        s.activeMinigameId ||
        s.activeCasualId ||
        s.isPauseOpen ||
        s.showWelcome
    )
  );

  return (
    <div
      className={`game-ui ${modalOpen ? 'modal-open' : ''} relative h-full w-full overflow-hidden bg-slate-950`}
    >
      {/* Live 3D Campus World */}
      <CampusCanvas />

      {/* Persistent Game HUD */}
      <Hud />

      {/* Guided Tour Guide Overlay */}
      <TourGuideOverlay />

      {/* First-Launch Welcome Overlay */}
      <WelcomeOverlay />

      {/* Interactive Modals */}
      <DialogueModal />
      <PosterModal />
      <PauseMenuModal />
      <MinigameModal />
      <CasualChatModal />

      {/* Smooth Scene Transition Dark Fade Overlay */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-50 bg-[#120c08] transition-opacity duration-200 ${
          isTransitioning ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}

export default App;
