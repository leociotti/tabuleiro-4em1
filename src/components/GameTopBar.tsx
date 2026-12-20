import { ArrowLeft, BookOpen, RotateCcw, Undo2, Volume2, VolumeX } from 'lucide-react';
import { GAME_META } from '../constants/colors';
import type { GameId } from '../types';

interface GameTopBarProps {
  game: GameId;
  soundOn: boolean;
  canUndo?: boolean;
  showUndo?: boolean;
  onBack: () => void;
  onUndo?: () => void;
  onOpenRules: () => void;
  onToggleSound: () => void;
  onRestart: () => void;
}

export function GameTopBar({
  game,
  soundOn,
  canUndo = false,
  showUndo = false,
  onBack,
  onUndo,
  onOpenRules,
  onToggleSound,
  onRestart,
}: GameTopBarProps) {
  return (
    <header className="top-bar" style={{ maxWidth: 720, margin: '0 auto' }}>
      <button type="button" className="icon-btn" onClick={onBack}>
        <ArrowLeft size={18} />
        <span style={{ fontSize: '0.86rem' }}>Jogos</span>
      </button>

      <div
        className="parlor-badge"
        style={{
          padding: '5px 16px',
          fontFamily: 'var(--font-display)',
          fontWeight: 700,
          fontSize: '1.05rem',
        }}
      >
        {GAME_META[game].title}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        {showUndo && onUndo && (
          <button
            type="button"
            className="icon-btn icon-btn-square"
            disabled={!canUndo}
            onClick={onUndo}
            aria-label="Desfazer última jogada"
            title="Desfazer"
          >
            <Undo2 size={18} />
          </button>
        )}
        <button
          type="button"
          className="icon-btn icon-btn-square"
          onClick={onOpenRules}
          aria-label="Como jogar"
          title="Como jogar"
        >
          <BookOpen size={18} />
        </button>
        <button
          type="button"
          className="icon-btn icon-btn-square"
          onClick={onToggleSound}
          aria-label={soundOn ? 'Desativar som' : 'Ativar som'}
          title={soundOn ? 'Som ligado' : 'Mudo'}
        >
          {soundOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>
        <button
          type="button"
          className="icon-btn icon-btn-square"
          onClick={onRestart}
          aria-label="Reiniciar partida"
          title="Reiniciar"
        >
          <RotateCcw size={18} />
        </button>
      </div>
    </header>
  );
}
