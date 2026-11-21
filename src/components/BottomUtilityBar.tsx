import { CHAPTER_NAMES } from '../data/studioData';
import type { SurfaceMode } from '../state/studioStore';

interface BottomUtilityBarProps {
  surface: SurfaceMode;
  activeChapter: number;
  tweaksOpen: boolean;
  onToggleSurface: () => void;
  onToggleTweaks: () => void;
}

export function BottomUtilityBar({
  surface,
  activeChapter,
  tweaksOpen,
  onToggleSurface,
  onToggleTweaks,
}: BottomUtilityBarProps) {
  return (
    <div className="bottom-utility-bar" aria-label="Gallery Display Controls">
      <div className="bottom-utility-group">
        {/* Signature SANTAL bottom-left Invert color action */}
        <button
          type="button"
          className="utility-chip"
          onClick={onToggleSurface}
          aria-pressed={surface === 'obsidian'}
          data-cursor="INVERT"
        >
          <span className="utility-chip__swatch" aria-hidden="true" />
          <span>Invert color</span>
        </button>

        <button
          type="button"
          className="utility-chip"
          onClick={onToggleTweaks}
          aria-expanded={tweaksOpen}
          aria-controls="forma-tweaks-panel"
          data-cursor="TWEAKS"
        >
          <span>{tweaksOpen ? 'Hide Tweaks' : 'Tweaks'}</span>
        </button>
      </div>

      <div className="bottom-utility-group bottom-chapter-readout">
        <div className="utility-chip" style={{ pointerEvents: 'none' }}>
          <span>0{activeChapter}</span>
          <span style={{ opacity: 0.45 }}>/</span>
          <span>{CHAPTER_NAMES[activeChapter - 1] ?? 'OPENING MONOLITH'}</span>
        </div>
      </div>
    </div>
  );
}
