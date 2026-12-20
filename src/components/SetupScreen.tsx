import { useState } from 'react';
import { ArrowLeft, ArrowUpDown, BookOpen, ChevronDown, ChevronUp, Play } from 'lucide-react';
import type { AllRules, GameId, MatchConfig, PieceColorId, PlayerConfig } from '../types';
import {
  createDefaultPlayers,
  DEFAULT_RULES,
  GAME_COLOR_OPTIONS,
  GAME_META,
  PIECE_COLORS,
} from '../constants/colors';
import { BoardPreview } from './BoardPreviews';
import { playWoodTap } from '../utils/sound';

interface SetupScreenProps {
  game: GameId;
  initialConfig?: MatchConfig | null;
  onBack: () => void;
  onOpenRules: (game: GameId) => void;
  onStartMatch: (config: MatchConfig) => void;
}

function RuleSwitch({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div className="rule-row">
      <div className="rule-text">
        <span className="rule-name">{label}</span>
        <span className="rule-hint">{hint}</span>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        className={`switch-btn ${checked ? 'on' : ''}`}
        onClick={() => {
          playWoodTap(checked ? 0.9 : 1.15);
          onChange(!checked);
        }}
      >
        <span className="switch-knob" />
      </button>
    </div>
  );
}

export function SetupScreen({
  game,
  initialConfig,
  onBack,
  onOpenRules,
  onStartMatch,
}: SetupScreenProps) {
  const isSameGame = initialConfig?.game === game;

  const [playerCount, setPlayerCount] = useState<number>(
    game === 'ludo' && isSameGame ? initialConfig.players.length : 2,
  );
  const [players, setPlayers] = useState<PlayerConfig[]>(() =>
    isSameGame ? initialConfig.players.map((p) => ({ ...p })) : createDefaultPlayers(game, 2),
  );
  const [rules, setRules] = useState<AllRules>(() =>
    isSameGame
      ? {
          chess: { ...initialConfig.rules.chess },
          checkers: { ...initialConfig.rules.checkers },
          ludo: { ...initialConfig.rules.ludo },
          trilha: { ...initialConfig.rules.trilha },
        }
      : {
          chess: { ...DEFAULT_RULES.chess },
          checkers: { ...DEFAULT_RULES.checkers },
          ludo: { ...DEFAULT_RULES.ludo },
          trilha: { ...DEFAULT_RULES.trilha },
        },
  );
  const [rulesExpanded, setRulesExpanded] = useState(false);

  const colorOptions = GAME_COLOR_OPTIONS[game];
  const meta = GAME_META[game];

  function handlePlayerCountChange(nextCount: number) {
    playWoodTap(1.1);
    setPlayerCount(nextCount);
    const defaults = createDefaultPlayers('ludo', nextCount);
    setPlayers((prev) =>
      defaults.map((def, i) => ({
        id: i,
        name: prev[i]?.name || def.name,
        color: def.color,
      })),
    );
  }

  function handleNameChange(index: number, name: string) {
    setPlayers((prev) => prev.map((p, i) => (i === index ? { ...p, name } : p)));
  }

  function handleColorPick(playerIndex: number, color: PieceColorId) {
    playWoodTap(1.05);
    setPlayers((prev) => {
      const next = prev.map((p) => ({ ...p }));
      const otherIdx = next.findIndex((p, i) => i !== playerIndex && p.color === color);
      if (otherIdx !== -1) {
        // Swap seamlessly so two players never share the same color
        next[otherIdx].color = next[playerIndex].color;
      }
      next[playerIndex].color = color;
      return next;
    });
  }

  function handleSwapOrder() {
    if (players.length !== 2) return;
    playWoodTap(0.95);
    setPlayers((prev) => [
      { ...prev[1], id: 0 },
      { ...prev[0], id: 1 },
    ]);
  }

  function handleStart() {
    playWoodTap(1.2);
    const cleanedPlayers = players.map((p, i) => ({
      ...p,
      id: i,
      name: p.name.trim() || `Jogador ${i + 1}`,
    }));
    onStartMatch({
      game,
      players: cleanedPlayers,
      rules,
    });
  }

  return (
    <div style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <header className="top-bar" style={{ maxWidth: 640, margin: '0 auto' }}>
        <button type="button" className="icon-btn" onClick={onBack}>
          <ArrowLeft size={18} />
          4 Jogos
        </button>
        <button type="button" className="icon-btn" onClick={() => onOpenRules(game)}>
          <BookOpen size={18} />
          Como jogar
        </button>
      </header>

      <main className="setup-container">
        <div className="parchment-panel setup-card">
          <div className="setup-header">
            <div className="setup-mini-board">
              <BoardPreview game={game} />
            </div>
            <div>
              <h1 className="setup-title">{meta.title}</h1>
              <p className="setup-desc">{meta.description}</p>
            </div>
          </div>

          {game === 'ludo' && (
            <div>
              <p className="section-label">Quantas pessoas vão jogar?</p>
              <div className="segmented-group">
                {[2, 3, 4].map((count) => (
                  <button
                    key={count}
                    type="button"
                    className={`segmented-btn ${playerCount === count ? 'active' : ''}`}
                    onClick={() => handlePlayerCountChange(count)}
                  >
                    {count} jogadores
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <p className="section-label" style={{ margin: 0 }}>
                Jogadores e cores
              </p>
              {players.length === 2 && (
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ padding: '6px 11px', fontSize: '0.8rem', borderRadius: 9 }}
                  onClick={handleSwapOrder}
                >
                  <ArrowUpDown size={14} />
                  Inverter ordem
                </button>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {players.map((player, idx) => {
                const spec = PIECE_COLORS[player.color];
                const roleTag =
                  game === 'ludo'
                    ? spec.name
                    : idx === 0
                      ? 'Começa jogando'
                      : 'Segundo turno';

                return (
                  <div key={idx} className="player-row">
                    <div className="player-row-top">
                      <span
                        className="player-dot"
                        style={{
                          background: `radial-gradient(circle at 30% 30%, ${spec.light}, ${spec.main} 70%, ${spec.dark})`,
                          border: `1.5px solid ${spec.stroke}`,
                        }}
                      />
                      <input
                        type="text"
                        maxLength={18}
                        className="player-input"
                        value={player.name}
                        onChange={(e) => handleNameChange(idx, e.target.value)}
                        placeholder={`Jogador ${idx + 1}`}
                        aria-label={`Nome do Jogador ${idx + 1}`}
                      />
                      <span className="player-role-tag">{roleTag}</span>
                    </div>

                    <div className="color-swatches" role="radiogroup" aria-label={`Cor de ${player.name}`}>
                      {colorOptions.map((cId) => {
                        const cSpec = PIECE_COLORS[cId];
                        const isSelected = player.color === cId;
                        return (
                          <button
                            key={cId}
                            type="button"
                            className={`color-swatch ${isSelected ? 'selected' : ''}`}
                            aria-pressed={isSelected}
                            onClick={() => handleColorPick(idx, cId)}
                          >
                            <span
                              className="swatch-chip"
                              style={{ background: cSpec.main, borderColor: cSpec.stroke }}
                            />
                            {cSpec.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rules-box">
            <button
              type="button"
              className="rules-toggle-header"
              onClick={() => setRulesExpanded((v) => !v)}
              aria-expanded={rulesExpanded}
            >
              <span>Opções e regras da partida</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--parlor-green)' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                  {rulesExpanded ? 'Ocultar' : 'Personalizar'}
                </span>
                {rulesExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </span>
            </button>

            {rulesExpanded && (
              <div className="rules-list">
                {game === 'chess' && (
                  <>
                    <div style={{ paddingTop: 6 }}>
                      <span className="rule-name" style={{ display: 'block', marginBottom: 8 }}>
                        Relógio por jogador
                      </span>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
                        {([0, 5, 10, 15] as const).map((mins) => (
                          <button
                            key={mins}
                            type="button"
                            className={`segmented-btn ${rules.chess.timeControlMinutes === mins ? 'active' : ''}`}
                            style={{ padding: '8px 4px', fontSize: '0.82rem' }}
                            onClick={() =>
                              setRules((r) => ({
                                ...r,
                                chess: { ...r.chess, timeControlMinutes: mins },
                              }))
                            }
                          >
                            {mins === 0 ? 'Livre' : `${mins} min`}
                          </button>
                        ))}
                      </div>
                    </div>
                    <RuleSwitch
                      label="Girar tabuleiro a cada jogada"
                      hint="Útil para passar o celular entre os jogadores"
                      checked={rules.chess.flipBoardEachTurn}
                      onChange={(v) =>
                        setRules((r) => ({ ...r, chess: { ...r.chess, flipBoardEachTurn: v } }))
                      }
                    />
                    <RuleSwitch
                      label="Destacar lances válidos"
                      hint="Mostra as casas possíveis ao selecionar uma peça"
                      checked={rules.chess.showLegalMoves}
                      onChange={(v) =>
                        setRules((r) => ({ ...r, chess: { ...r.chess, showLegalMoves: v } }))
                      }
                    />
                    <RuleSwitch
                      label="Permitir desfazer lance"
                      hint="Habilita o botão de voltar a última jogada"
                      checked={rules.chess.allowUndo}
                      onChange={(v) =>
                        setRules((r) => ({ ...r, chess: { ...r.chess, allowUndo: v } }))
                      }
                    />
                  </>
                )}

                {game === 'checkers' && (
                  <>
                    <RuleSwitch
                      label="Captura obrigatória"
                      hint="Padrão das Damas Brasileiras: quando puder capturar, é obrigatório"
                      checked={rules.checkers.mandatoryCapture}
                      onChange={(v) =>
                        setRules((r) => ({
                          ...r,
                          checkers: { ...r.checkers, mandatoryCapture: v },
                        }))
                      }
                    />
                    <RuleSwitch
                      label="Lei da maioria"
                      hint="Obriga escolher a sequência que captura o maior número de peças"
                      checked={rules.checkers.majorityRule}
                      onChange={(v) =>
                        setRules((r) => ({ ...r, checkers: { ...r.checkers, majorityRule: v } }))
                      }
                    />
                    <RuleSwitch
                      label="Dama voadora"
                      hint="A Dama desliza e captura a qualquer distância na diagonal"
                      checked={rules.checkers.flyingKing}
                      onChange={(v) =>
                        setRules((r) => ({ ...r, checkers: { ...r.checkers, flyingKing: v } }))
                      }
                    />
                    <RuleSwitch
                      label="Pedra captura para trás"
                      hint="Permite capturar na diagonal de trás (regra brasileira)"
                      checked={rules.checkers.backwardCapture}
                      onChange={(v) =>
                        setRules((r) => ({
                          ...r,
                          checkers: { ...r.checkers, backwardCapture: v },
                        }))
                      }
                    />
                    <RuleSwitch
                      label="Girar tabuleiro a cada jogada"
                      hint="Vira o tabuleiro automaticamente ao trocar de jogador"
                      checked={rules.checkers.flipBoardEachTurn}
                      onChange={(v) =>
                        setRules((r) => ({
                          ...r,
                          checkers: { ...r.checkers, flipBoardEachTurn: v },
                        }))
                      }
                    />
                  </>
                )}

                {game === 'ludo' && (
                  <>
                    <RuleSwitch
                      label="Sair da base com 1 ou 6"
                      hint="Desligado: sai apenas ao tirar 6 (tradicional)"
                      checked={rules.ludo.exitOnOneOrSix}
                      onChange={(v) =>
                        setRules((r) => ({ ...r, ludo: { ...r.ludo, exitOnOneOrSix: v } }))
                      }
                    />
                    <RuleSwitch
                      label="Jogar de novo ao tirar 6"
                      hint="Concede uma nova rolagem sempre que sair 6"
                      checked={rules.ludo.extraTurnOnSix}
                      onChange={(v) =>
                        setRules((r) => ({ ...r, ludo: { ...r.ludo, extraTurnOnSix: v } }))
                      }
                    />
                    <RuleSwitch
                      label="Três 6 seguidos perde a vez"
                      hint="Evita sequências infinitas de 6 no mesmo turno"
                      checked={rules.ludo.threeSixesPenalty}
                      onChange={(v) =>
                        setRules((r) => ({ ...r, ludo: { ...r.ludo, threeSixesPenalty: v } }))
                      }
                    />
                    <RuleSwitch
                      label="Bônus ao capturar ou chegar no centro"
                      hint="Ganha uma rolagem extra ao derrubar um adversário ou concluir um peão"
                      checked={rules.ludo.bonusOnCaptureOrHome}
                      onChange={(v) =>
                        setRules((r) => ({
                          ...r,
                          ludo: { ...r.ludo, bonusOnCaptureOrHome: v },
                        }))
                      }
                    />
                    <RuleSwitch
                      label="Casas seguras com estrela"
                      hint="Saídas coloridas e estrelas protegem peões contra captura"
                      checked={rules.ludo.safeStars}
                      onChange={(v) =>
                        setRules((r) => ({ ...r, ludo: { ...r.ludo, safeStars: v } }))
                      }
                    />
                    <RuleSwitch
                      label="Chegada exata no centro"
                      hint="É necessário tirar o número exato para entrar no triângulo final"
                      checked={rules.ludo.exactFinish}
                      onChange={(v) =>
                        setRules((r) => ({ ...r, ludo: { ...r.ludo, exactFinish: v } }))
                      }
                    />
                  </>
                )}

                {game === 'trilha' && (
                  <>
                    <RuleSwitch
                      label="Permitir voo com 3 peças"
                      hint="Ao restarem 3 peças, você pode saltar para qualquer ponto livre"
                      checked={rules.trilha.allowFlying}
                      onChange={(v) =>
                        setRules((r) => ({ ...r, trilha: { ...r.trilha, allowFlying: v } }))
                      }
                    />
                    <RuleSwitch
                      label="Variante 12 peças com diagonais"
                      hint="Adiciona linhas diagonais nos 4 cantos e 12 peças por jogador"
                      checked={rules.trilha.twelveMenVariant}
                      onChange={(v) =>
                        setRules((r) => ({
                          ...r,
                          trilha: { ...r.trilha, twelveMenVariant: v },
                        }))
                      }
                    />
                    <RuleSwitch
                      label="Permitir desfazer lance"
                      hint="Habilita o botão de voltar a última jogada"
                      checked={rules.trilha.allowUndo}
                      onChange={(v) =>
                        setRules((r) => ({ ...r, trilha: { ...r.trilha, allowUndo: v } }))
                      }
                    />
                  </>
                )}
              </div>
            )}
          </div>

          <button type="button" className="btn-primary" style={{ width: '100%' }} onClick={handleStart}>
            <Play size={19} />
            Começar partida
          </button>
        </div>
      </main>
    </div>
  );
}
