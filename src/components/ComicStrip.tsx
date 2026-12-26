import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Play, Square, Volume2 } from 'lucide-react';
import type { LanguageConfig, StreetExampleLine } from '../types';
import { speakText, stopSpeaking } from '../utils/speech';

interface ComicStripProps {
  image: string;
  caption?: string;
  lines: StreetExampleLine[];
  language: LanguageConfig;
}

export const ComicStrip: React.FC<ComicStripProps> = ({
  image,
  caption,
  lines,
  language,
}) => {
  // Tradução opcional: escondida por padrão para estimular entender pelo contexto
  const [showAllTranslations, setShowAllTranslations] = useState(false);
  const [revealedIds, setRevealedIds] = useState<string[]>([]);
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setActiveIdx(0);
    setRevealedIds([]);
    setPlaying(false);
    return () => {
      stopSpeaking();
    };
  }, [image]);

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const playScene = () => {
    if (playing) {
      stopSpeaking();
      setPlaying(false);
      return;
    }
    if (lines.length === 0) return;

    setPlaying(true);
    let idx = 0;
    const step = () => {
      if (idx >= lines.length) {
        setPlaying(false);
        return;
      }
      setActiveIdx(idx);
      const current = lines[idx];
      idx += 1;
      speakText(current.text, language.voiceCode, 0.92, () => {
        window.setTimeout(step, 420);
      });
    };
    step();
  };

  const activeLine = lines[activeIdx];
  const isRevealed = (id: string) =>
    showAllTranslations || revealedIds.includes(id);

  return (
    <div className="stack-sm">
      {/* Controls */}
      <div className="row-between" style={{ flexWrap: 'wrap', gap: 6 }}>
        <button
          type="button"
          className={`btn btn-sm ${playing ? 'btn-danger' : 'btn-primary'}`}
          onClick={playScene}
        >
          {playing ? <Square size={12} /> : <Play size={12} />}{' '}
          {playing ? 'Parar cena' : 'Reproduzir HQ'}
        </button>

        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => setShowAllTranslations((v) => !v)}
        >
          {showAllTranslations ? <EyeOff size={13} /> : <Eye size={13} />}{' '}
          {showAllTranslations ? 'Ocultar tradução' : 'Tradução (opcional)'}
        </button>
      </div>

      {/* Comic Stage with Floating Animated Speech Bubble */}
      <div className={`comic-frame comic-stage ${playing ? 'is-playing' : ''}`}>
        <img
          src={image}
          alt={caption || 'Cena ilustrada'}
          className="comic-img"
        />

        {activeLine && (
          <div
            key={activeLine.id}
            className={`comic-bubble-overlay ${
              activeLine.role === 'B' ? 'bubble-right' : 'bubble-left'
            }`}
            onClick={() => speakText(activeLine.text, language.voiceCode, 0.92)}
            role="button"
            tabIndex={0}
            title="Toque para ouvir"
          >
            <div className="comic-bubble-speaker">
              {activeLine.speaker} <Volume2 size={11} />
            </div>
            <div className="comic-bubble-text">{activeLine.text}</div>
            {isRevealed(activeLine.id) && (
              <div className="comic-bubble-tr">{activeLine.translation}</div>
            )}
          </div>
        )}

        {caption && (
          <div className="comic-caption row-between">
            <span>🎬 {caption}</span>
            {lines.length > 1 && (
              <span style={{ opacity: 0.8 }}>
                {activeIdx + 1}/{lines.length}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Hint when translations are hidden */}
      {!showAllTranslations && (
        <div
          style={{
            fontSize: 11.5,
            color: 'var(--text-muted)',
            textAlign: 'center',
          }}
        >
          Tente entender pela cena. Toque em um balão abaixo para ouvir ou
          revelar a tradução.
        </div>
      )}

      {/* Interactive comic strip bubbles list */}
      <div className="chat-list">
        {lines.map((line, i) => {
          const isCurrent = i === activeIdx;
          const revealed = isRevealed(line.id);
          return (
            <div
              key={line.id}
              className={`chat-bubble-row ${line.role === 'B' ? 'right' : ''} anim-fade-up`}
              style={{ animationDelay: `${i * 70}ms` }}
            >
              <div className="chat-speaker">
                <span>{line.speaker}</span>
                <button
                  type="button"
                  className="btn btn-ghost btn-icon"
                  style={{ width: 24, height: 24 }}
                  onClick={() => {
                    setActiveIdx(i);
                    speakText(line.text, language.voiceCode, 0.92);
                  }}
                  title="Ouvir fala"
                >
                  <Volume2 size={13} />
                </button>
              </div>
              <div
                className={`chat-bubble comic-list-bubble ${isCurrent ? 'active' : ''}`}
                onClick={() => {
                  setActiveIdx(i);
                  speakText(line.text, language.voiceCode, 0.92);
                }}
              >
                <div style={{ fontWeight: 700 }}>{line.text}</div>

                {revealed ? (
                  <div className="chat-translation">{line.translation}</div>
                ) : (
                  <button
                    type="button"
                    className="reveal-pill"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleReveal(line.id);
                    }}
                  >
                    <Eye size={11} /> Ver tradução
                  </button>
                )}

                {line.note && (
                  <div
                    style={{
                      fontSize: 11.5,
                      color: language.accentColor,
                      marginTop: 5,
                      fontWeight: 600,
                    }}
                  >
                    💡 {line.note}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
