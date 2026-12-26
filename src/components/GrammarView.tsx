import React, { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  Headphones,
  Layers,
  Map,
  Mic,
  Music,
  Plus,
  Printer,
  Trash2,
  Tv,
  Volume2,
  X,
} from 'lucide-react';
import type {
  Flashcard,
  GrammarStatus,
  GrammarTopic,
  LanguageConfig,
  MediaRecommendation,
  MediaType,
} from '../types';
import { speakText } from '../utils/speech';
import { uid } from '../utils/storage';
import type { QuickCapturePrefill } from './QuickCaptureModal';

interface GrammarViewProps {
  language: LanguageConfig;
  topics: GrammarTopic[];
  flashcards: Flashcard[];
  initialTopicId?: string;
  onClearInitialTopic?: () => void;
  onChangeStatus: (topicId: string, status: GrammarStatus) => void;
  onToggleWatched: (topicId: string, recId: string) => void;
  onAddTopic: (topic: GrammarTopic) => void;
  onDeleteTopic: (topicId: string) => void;
  onAddRecommendation: (topicId: string, rec: MediaRecommendation) => void;
  onOpenQuickCapture: (prefill: QuickCapturePrefill) => void;
  onViewTopicCards: (topicId: string) => void;
  onOpenRoadmap: () => void;
  onExportPdf: () => void;
}

const STATUS_META: Record<
  GrammarStatus,
  { label: string; badgeClass: string }
> = {
  nao_visto: { label: 'Não visto', badgeClass: 'badge-muted' },
  estudando: { label: 'Estudando', badgeClass: 'badge-warning' },
  dominado: { label: 'Dominado', badgeClass: 'badge-success' },
};

const MEDIA_META: Record<
  MediaType,
  { label: string; icon: React.ReactNode; bg: string; color: string }
> = {
  musica: {
    label: 'Música',
    icon: <Music size={14} />,
    bg: '#FEF3C7',
    color: '#D97706',
  },
  talk_show: {
    label: 'Talk Show',
    icon: <Tv size={14} />,
    bg: '#E0F2FE',
    color: '#0284C7',
  },
  entrevista: {
    label: 'Entrevista',
    icon: <Mic size={14} />,
    bg: '#DCFCE7',
    color: '#16A34A',
  },
  podcast: {
    label: 'Podcast',
    icon: <Headphones size={14} />,
    bg: '#F3E8FF',
    color: '#9333EA',
  },
};

export const GrammarView: React.FC<GrammarViewProps> = ({
  language,
  topics,
  flashcards,
  initialTopicId,
  onClearInitialTopic,
  onChangeStatus,
  onToggleWatched,
  onAddTopic,
  onDeleteTopic,
  onAddRecommendation,
  onOpenQuickCapture,
  onViewTopicCards,
  onOpenRoadmap,
  onExportPdf,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(
    initialTopicId || null
  );

  React.useEffect(() => {
    if (initialTopicId) {
      setSelectedId(initialTopicId);
      onClearInitialTopic?.();
    }
  }, [initialTopicId, onClearInitialTopic]);
  const [showTranslations, setShowTranslations] = useState(true);
  const [showTopicModal, setShowTopicModal] = useState(false);
  const [showRecModal, setShowRecModal] = useState(false);

  // New topic form
  const [title, setTitle] = useState('');
  const [shortDesc, setShortDesc] = useState('');
  const [explanation, setExplanation] = useState('');
  const [patternsRaw, setPatternsRaw] = useState('');

  // New rec form
  const [recType, setRecType] = useState<MediaType>('entrevista');
  const [recTitle, setRecTitle] = useState('');
  const [recCreator, setRecCreator] = useState('');
  const [recUrl, setRecUrl] = useState('');
  const [recNotice, setRecNotice] = useState('');
  const [recTimestamp, setRecTimestamp] = useState('');

  const activeTopic = topics.find((t) => t.id === selectedId) || null;

  const countLinkedCards = (topicId: string) =>
    flashcards.filter((c) => c.grammarTopicId === topicId).length;

  const handleSaveTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !explanation.trim()) return;
    const newTopic: GrammarTopic = {
      id: uid('gram'),
      languageId: language.id,
      title: title.trim(),
      shortDesc: shortDesc.trim() || 'Tópico criado por você',
      explanation: explanation.trim(),
      keyPatterns: patternsRaw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      status: 'estudando',
      examples: [],
      recommendations: [],
      isUserCreated: true,
    };
    onAddTopic(newTopic);
    setSelectedId(newTopic.id);
    setTitle('');
    setShortDesc('');
    setExplanation('');
    setPatternsRaw('');
    setShowTopicModal(false);
  };

  const handleSaveRec = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTopic || !recTitle.trim() || !recUrl.trim()) return;
    const cleanUrl = recUrl.trim().startsWith('http')
      ? recUrl.trim()
      : `https://${recUrl.trim()}`;
    onAddRecommendation(activeTopic.id, {
      id: uid('rec'),
      type: recType,
      title: recTitle.trim(),
      creator: recCreator.trim() || 'Link externo',
      url: cleanUrl,
      whatToNotice: recNotice.trim() || 'Observe o uso natural do tópico.',
      timestampHint: recTimestamp.trim() || undefined,
      watched: false,
    });
    setRecTitle('');
    setRecCreator('');
    setRecUrl('');
    setRecNotice('');
    setRecTimestamp('');
    setShowRecModal(false);
  };

  // DETAIL VIEW
  if (activeTopic) {
    const linkedCount = countLinkedCards(activeTopic.id);

    return (
      <div className="stack-md">
        <div className="row-between">
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => setSelectedId(null)}
          >
            <ArrowLeft size={15} /> Gramática
          </button>
          <div className="row-gap">
            {activeTopic.isUserCreated && (
              <button
                className="btn btn-ghost btn-icon"
                style={{ color: 'var(--danger)' }}
                onClick={() => {
                  onDeleteTopic(activeTopic.id);
                  setSelectedId(null);
                }}
                title="Excluir tópico"
              >
                <Trash2 size={16} />
              </button>
            )}
            <button
              className="btn btn-primary btn-sm"
              onClick={() =>
                onOpenQuickCapture({ grammarTopicId: activeTopic.id })
              }
            >
              <Plus size={14} /> Anotar card
            </button>
          </div>
        </div>

        {/* Topic Hero */}
        <div className="card stack-sm">
          <div className="row-between" style={{ alignItems: 'flex-start' }}>
            <div>
              <span className="badge badge-accent" style={{ marginBottom: 6 }}>
                {language.flag} {language.name}
              </span>
              <h2 style={{ margin: 0, fontSize: 20, letterSpacing: '-0.02em' }}>
                {activeTopic.title}
              </h2>
              <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
                {activeTopic.shortDesc}
              </div>
            </div>
            <button
              className="badge badge-muted"
              style={{ border: 'none', cursor: 'pointer', padding: '6px 10px' }}
              onClick={() => onViewTopicCards(activeTopic.id)}
            >
              <Layers size={12} /> {linkedCount} cards
            </button>
          </div>

          <p style={{ margin: '4px 0', fontSize: 13.5, color: 'var(--text-secondary)' }}>
            {activeTopic.explanation}
          </p>

          {activeTopic.keyPatterns.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 2 }}>
              {activeTopic.keyPatterns.map((p) => (
                <span key={p} className="badge badge-accent">
                  {p}
                </span>
              ))}
            </div>
          )}

          {/* Status Selector */}
          <div
            className="segmented"
            style={{ marginTop: 6 }}
            aria-label="Status do tópico"
          >
            {(['nao_visto', 'estudando', 'dominado'] as GrammarStatus[]).map(
              (st) => (
                <button
                  key={st}
                  className={activeTopic.status === st ? 'active' : ''}
                  onClick={() => onChangeStatus(activeTopic.id, st)}
                >
                  {STATUS_META[st].label}
                </button>
              )
            )}
          </div>
        </div>

        {/* Street Examples + HQ Illustration */}
        {(activeTopic.comicImage || activeTopic.examples.length > 0) && (
          <div className="card stack-sm">
            <div className="row-between">
              <h3 className="section-title" style={{ fontSize: 15 }}>
                {activeTopic.comicImage ? 'Cena ilustrada & diálogo' : 'Exemplos de rua'}
              </h3>
              {activeTopic.examples.length > 0 && (
                <button
                  className="btn btn-outline btn-sm"
                  onClick={() => setShowTranslations((v) => !v)}
                >
                  {showTranslations ? <EyeOff size={13} /> : <Eye size={13} />}{' '}
                  Tradução
                </button>
              )}
            </div>
            {activeTopic.comicImage && (
              <div className="comic-frame">
                <img
                  src={activeTopic.comicImage}
                  alt={activeTopic.comicCaption || activeTopic.title}
                  className="comic-img"
                />
                {activeTopic.comicCaption && (
                  <div className="comic-caption">
                    🎬 {activeTopic.comicCaption}
                  </div>
                )}
              </div>
            )}
            <div className="chat-list">
              {activeTopic.examples.map((line) => (
                <div
                  key={line.id}
                  className={`chat-bubble-row ${line.role === 'B' ? 'right' : ''}`}
                >
                  <div className="chat-speaker">
                    <span>{line.speaker}</span>
                    <button
                      className="btn btn-ghost btn-icon"
                      style={{ width: 24, height: 24 }}
                      onClick={() => speakText(line.text, language.voiceCode, 0.92)}
                    >
                      <Volume2 size={13} />
                    </button>
                  </div>
                  <div className="chat-bubble">
                    <div style={{ fontWeight: 600 }}>{line.text}</div>
                    {showTranslations && (
                      <div className="chat-translation">{line.translation}</div>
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
              ))}
            </div>
          </div>
        )}

        {/* External Media Recommendations */}
        <div className="section-header" style={{ marginTop: 2 }}>
          <div>
            <h3 className="section-title" style={{ fontSize: 15 }}>
              Onde ver isso na prática
            </h3>
            <p className="section-subtitle">
              Abre fora (YouTube/Spotify) enquanto você anota cards aqui
            </p>
          </div>
          <button
            className="btn btn-outline btn-sm"
            onClick={() => setShowRecModal(true)}
          >
            <Plus size={13} /> Mídia
          </button>
        </div>

        <div className="stack-sm">
          {activeTopic.recommendations.map((rec) => {
            const meta = MEDIA_META[rec.type];
            return (
              <div
                key={rec.id}
                className="card stack-sm"
                style={{
                  borderColor: rec.watched ? 'var(--success)' : undefined,
                  padding: 14,
                }}
              >
                <div className="row-between" style={{ alignItems: 'flex-start' }}>
                  <div className="row-gap" style={{ gap: 6, flexWrap: 'wrap' }}>
                    <span
                      className="badge"
                      style={{ background: meta.bg, color: meta.color }}
                    >
                      {meta.icon} {meta.label}
                    </span>
                    {rec.timestampHint && (
                      <span className="badge badge-muted">
                        ⏱ {rec.timestampHint}
                      </span>
                    )}
                  </div>
                  <button
                    className={`btn btn-sm ${rec.watched ? 'btn-secondary' : 'btn-ghost'}`}
                    style={{
                      color: rec.watched ? 'var(--success)' : 'var(--text-muted)',
                      padding: '4px 8px',
                      fontSize: 11.5,
                    }}
                    onClick={() => onToggleWatched(activeTopic.id, rec.id)}
                  >
                    <CheckCircle2 size={14} />{' '}
                    {rec.watched ? 'Assisti' : 'Marcar'}
                  </button>
                </div>

                <div>
                  <div style={{ fontSize: 15, fontWeight: 800 }}>{rec.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {rec.creator}
                  </div>
                </div>

                <div
                  style={{
                    background: 'var(--surface-muted)',
                    padding: '9px 11px',
                    borderRadius: 10,
                    fontSize: 12.5,
                    color: 'var(--text-secondary)',
                  }}
                >
                  <strong>O que reparar lá:</strong> {rec.whatToNotice}
                </div>

                <div className="row-gap">
                  <a
                    href={rec.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary btn-sm"
                    style={{ flex: 1, textDecoration: 'none' }}
                  >
                    <ExternalLink size={14} /> Abrir fora
                  </a>
                  <button
                    className="btn btn-outline btn-sm"
                    style={{ flex: 1 }}
                    onClick={() =>
                      onOpenQuickCapture({
                        sourceLabel: rec.title,
                        sourceUrl: rec.url,
                        grammarTopicId: activeTopic.id,
                      })
                    }
                  >
                    <Plus size={14} /> Anotar card
                  </button>
                </div>
              </div>
            );
          })}
          {activeTopic.recommendations.length === 0 && (
            <div className="card empty-state" style={{ padding: 20 }}>
              <p style={{ marginBottom: 8 }}>
                Nenhuma recomendação de mídia adicionada ainda.
              </p>
              <button
                className="btn btn-outline btn-sm"
                onClick={() => setShowRecModal(true)}
              >
                <Plus size={14} /> Adicionar link
              </button>
            </div>
          )}
        </div>

        {/* Modal: Nova Recomendação */}
        {showRecModal && (
          <div className="modal-backdrop" onClick={() => setShowRecModal(false)}>
            <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
              <div className="row-between" style={{ marginBottom: 14 }}>
                <h3 style={{ margin: 0, fontSize: 17 }}>
                  Adicionar recomendação de mídia
                </h3>
                <button
                  className="btn btn-ghost btn-icon"
                  onClick={() => setShowRecModal(false)}
                >
                  <X size={18} />
                </button>
              </div>
              <form onSubmit={handleSaveRec}>
                <div className="field">
                  <label>Tipo de conteúdo</label>
                  <select
                    className="select"
                    value={recType}
                    onChange={(e) => setRecType(e.target.value as MediaType)}
                  >
                    <option value="entrevista">🎤 Entrevista</option>
                    <option value="talk_show">📺 Talk Show</option>
                    <option value="musica">🎵 Música</option>
                    <option value="podcast">🎧 Podcast</option>
                  </select>
                </div>
                <div className="field">
                  <label>Título *</label>
                  <input
                    className="input"
                    placeholder="Ex: La Revuelta — entrevista com ator local"
                    value={recTitle}
                    onChange={(e) => setRecTitle(e.target.value)}
                    required
                  />
                </div>
                <div className="field">
                  <label>Canal / Artista</label>
                  <input
                    className="input"
                    placeholder="Ex: RTVE / Hot Ones / Spotify"
                    value={recCreator}
                    onChange={(e) => setRecCreator(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label>Link externo *</label>
                  <input
                    className="input"
                    placeholder="https://www.youtube.com/watch?v=..."
                    value={recUrl}
                    onChange={(e) => setRecUrl(e.target.value)}
                    required
                  />
                </div>
                <div className="field">
                  <label>O que reparar lá</label>
                  <input
                    className="input"
                    placeholder="Ex: Repare no uso de 'o sea' e 'vosotros'"
                    value={recNotice}
                    onChange={(e) => setRecNotice(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label>Timestamp / trecho (opcional)</label>
                  <input
                    className="input"
                    placeholder="Ex: 03:15 - 05:00"
                    value={recTimestamp}
                    onChange={(e) => setRecTimestamp(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn btn-primary btn-block">
                  Salvar mídia
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // LIST VIEW
  const masteredCount = topics.filter((t) => t.status === 'dominado').length;

  return (
    <div className="stack-md">
      <div className="section-header">
        <div>
          <h2 className="section-title">Gramática ↔ Mídia</h2>
          <p className="section-subtitle">
            {masteredCount} de {topics.length} tópicos dominados em{' '}
            {language.flag} {language.name}
          </p>
        </div>
        <button
          className="btn btn-primary btn-sm"
          onClick={() => setShowTopicModal(true)}
        >
          <Plus size={14} /> Novo tópico
        </button>
      </div>

      <div className="row-gap">
        <button
          className="btn btn-outline btn-sm"
          style={{ flex: 1 }}
          onClick={onOpenRoadmap}
        >
          <Map size={14} /> Ver Roadmap
        </button>
        <button
          className="btn btn-outline btn-sm"
          style={{ flex: 1 }}
          onClick={onExportPdf}
        >
          <Printer size={14} /> Baixar PDF
        </button>
      </div>

      {/* Overall progress */}
      <div className="card">
        <div className="row-between" style={{ marginBottom: 8 }}>
          <span style={{ fontSize: 13, fontWeight: 800 }}>
            Progresso nos tópicos essenciais
          </span>
          <span className="badge badge-accent">
            {topics.length > 0
              ? Math.round((masteredCount / topics.length) * 100)
              : 0}
            %
          </span>
        </div>
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{
              width: `${
                topics.length > 0
                  ? Math.round((masteredCount / topics.length) * 100)
                  : 0
              }%`,
              background: language.accentColor,
            }}
          />
        </div>
      </div>

      {topics.length === 0 ? (
        <div className="card empty-state">
          <BookOpen size={36} style={{ opacity: 0.4 }} />
          <h3>Nenhum tópico ainda neste idioma</h3>
          <p>Crie seus próprios tópicos gramaticais e vincule vídeos e músicas.</p>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => setShowTopicModal(true)}
          >
            <Plus size={14} /> Criar primeiro tópico
          </button>
        </div>
      ) : (
        <div className="stack-sm">
          {topics.map((topic) => {
            const st = STATUS_META[topic.status];
            const linked = countLinkedCards(topic.id);
            const watched = topic.recommendations.filter((r) => r.watched).length;
            return (
              <button
                key={topic.id}
                className="card"
                style={{ textAlign: 'left', width: '100%' }}
                onClick={() => setSelectedId(topic.id)}
              >
                {topic.comicImage && (
                  <img
                    src={topic.comicImage}
                    alt={topic.title}
                    className="comic-thumb"
                    loading="lazy"
                  />
                )}
                <div className="row-between" style={{ marginBottom: 6 }}>
                  <span className={`badge ${st.badgeClass}`}>{st.label}</span>
                  <div className="row-gap" style={{ gap: 6 }}>
                    <span className="badge badge-muted">
                      <Layers size={11} /> {linked}
                    </span>
                    <span className="badge badge-muted">
                      {watched}/{topic.recommendations.length} mídias
                    </span>
                  </div>
                </div>
                <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--text)' }}>
                  {topic.title}
                </div>
                <div
                  style={{
                    fontSize: 12.5,
                    color: 'var(--text-muted)',
                    marginTop: 2,
                  }}
                >
                  {topic.shortDesc}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Modal: Novo Tópico */}
      {showTopicModal && (
        <div className="modal-backdrop" onClick={() => setShowTopicModal(false)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="row-between" style={{ marginBottom: 14 }}>
              <h3 style={{ margin: 0, fontSize: 17 }}>Novo tópico gramatical</h3>
              <button
                className="btn btn-ghost btn-icon"
                onClick={() => setShowTopicModal(false)}
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveTopic}>
              <div className="field">
                <label>Título do tópico *</label>
                <input
                  className="input"
                  placeholder="Ex: Question tags no dia a dia"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label>Resumo curto</label>
                <input
                  className="input"
                  placeholder="Ex: isn't it?, right?, ¿no?"
                  value={shortDesc}
                  onChange={(e) => setShortDesc(e.target.value)}
                />
              </div>
              <div className="field">
                <label>Explicação prática *</label>
                <textarea
                  className="textarea"
                  placeholder="Explique com suas palavras como isso aparece na rua..."
                  value={explanation}
                  onChange={(e) => setExplanation(e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label>Padrões-chave (separados por vírgula)</label>
                <input
                  className="input"
                  placeholder="Ex: right?, innit?, isn't it?"
                  value={patternsRaw}
                  onChange={(e) => setPatternsRaw(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary btn-block">
                Criar tópico
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
