import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ExternalLink,
  FolderPlus,
  Headphones,
  Layers,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import type { Category, Flashcard, GrammarTopic, LanguageConfig } from '../types';
import { speakText } from '../utils/speech';

interface FlashcardsViewProps {
  language: LanguageConfig;
  categories: Category[];
  grammarTopics: GrammarTopic[];
  flashcards: Flashcard[];
  startInReviewMode?: boolean;
  initialCategoryId?: string;
  initialGrammarTopicId?: string;
  onExitReviewMode?: () => void;
  onClearInitialFilters?: () => void;
  onAddCategory: (name: string, icon: string, description?: string) => void;
  onDeleteCategory: (categoryId: string) => void;
  onSaveCard: (card: {
    id?: string;
    categoryId: string;
    grammarTopicId?: string;
    front: string;
    back: string;
    example?: string;
    exampleTranslation?: string;
    note?: string;
    sourceLabel?: string;
    sourceUrl?: string;
    level?: 'rua' | 'casual' | 'essencial';
  }) => void;
  onDeleteCard: (cardId: string) => void;
  onReviewCard: (cardId: string, quality: 1 | 2 | 3 | 4) => void;
}

const ICON_OPTIONS = ['🔥', '☕', '🎧', '⚡', '🍺', '🎉', '🚇', '💬', '🎵', '🏙️', '❤️', '💼'];

export const FlashcardsView: React.FC<FlashcardsViewProps> = ({
  language,
  categories,
  grammarTopics,
  flashcards,
  startInReviewMode = false,
  initialCategoryId,
  initialGrammarTopicId,
  onExitReviewMode,
  onClearInitialFilters,
  onAddCategory,
  onDeleteCategory,
  onSaveCard,
  onDeleteCard,
  onReviewCard,
}) => {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(
    initialCategoryId || 'all'
  );
  const [grammarFilterId, setGrammarFilterId] = useState<string>(
    initialGrammarTopicId || ''
  );
  const [search, setSearch] = useState('');
  const [reviewing, setReviewing] = useState(startInReviewMode);
  const [reviewIndex, setReviewIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Modals
  const [showCardModal, setShowCardModal] = useState(false);
  const [editingCard, setEditingCard] = useState<Flashcard | null>(null);
  const [showCatModal, setShowCatModal] = useState(false);

  // Card form
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [example, setExample] = useState('');
  const [exampleTranslation, setExampleTranslation] = useState('');
  const [note, setNote] = useState('');
  const [sourceLabel, setSourceLabel] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [grammarTopicId, setGrammarTopicId] = useState('');
  const [level, setLevel] = useState<'rua' | 'casual' | 'essencial'>('rua');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '');

  // Category form
  const [catName, setCatName] = useState('');
  const [catIcon, setCatIcon] = useState('🔥');
  const [catDesc, setCatDesc] = useState('');

  React.useEffect(() => {
    if (startInReviewMode) {
      setReviewing(true);
      setReviewIndex(0);
      setFlipped(false);
    }
  }, [startInReviewMode]);

  React.useEffect(() => {
    if (initialCategoryId) {
      setSelectedCategoryId(initialCategoryId);
      setGrammarFilterId('');
      onClearInitialFilters?.();
    }
  }, [initialCategoryId, onClearInitialFilters]);

  React.useEffect(() => {
    if (initialGrammarTopicId) {
      setGrammarFilterId(initialGrammarTopicId);
      setSelectedCategoryId('all');
      onClearInitialFilters?.();
    }
  }, [initialGrammarTopicId, onClearInitialFilters]);

  const filteredCards = useMemo(() => {
    return flashcards.filter((c) => {
      const matchCat =
        selectedCategoryId === 'all' || c.categoryId === selectedCategoryId;
      const matchGrammar =
        !grammarFilterId || c.grammarTopicId === grammarFilterId;
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        c.front.toLowerCase().includes(q) ||
        c.back.toLowerCase().includes(q) ||
        (c.note || '').toLowerCase().includes(q) ||
        (c.sourceLabel || '').toLowerCase().includes(q);
      return matchCat && matchGrammar && matchSearch;
    });
  }, [flashcards, selectedCategoryId, grammarFilterId, search]);

  const reviewQueue = useMemo(() => {
    const base = filteredCards.length > 0 ? filteredCards : flashcards;
    const due = base.filter((c) => c.nextReviewAt <= Date.now());
    return due.length > 0 ? due : base;
  }, [filteredCards, flashcards]);

  const openNewCard = () => {
    setEditingCard(null);
    setFront('');
    setBack('');
    setExample('');
    setExampleTranslation('');
    setNote('');
    setSourceLabel('');
    setSourceUrl('');
    setGrammarTopicId(grammarFilterId || '');
    setLevel('rua');
    setCategoryId(
      selectedCategoryId !== 'all'
        ? selectedCategoryId
        : categories[0]?.id || ''
    );
    setShowCardModal(true);
  };

  const openEditCard = (card: Flashcard) => {
    setEditingCard(card);
    setFront(card.front);
    setBack(card.back);
    setExample(card.example || '');
    setExampleTranslation(card.exampleTranslation || '');
    setNote(card.note || '');
    setSourceLabel(card.sourceLabel || '');
    setSourceUrl(card.sourceUrl || '');
    setGrammarTopicId(card.grammarTopicId || '');
    setLevel(card.level || 'rua');
    setCategoryId(card.categoryId);
    setShowCardModal(true);
  };

  const handleSaveCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!front.trim() || !categoryId) return;
    onSaveCard({
      id: editingCard?.id,
      categoryId,
      grammarTopicId: grammarTopicId || undefined,
      front: front.trim(),
      back: back.trim(),
      example: example.trim() || undefined,
      exampleTranslation: exampleTranslation.trim() || undefined,
      note: note.trim() || undefined,
      sourceLabel: sourceLabel.trim() || undefined,
      sourceUrl: sourceUrl.trim() || undefined,
      level,
    });
    setShowCardModal(false);
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    onAddCategory(catName.trim(), catIcon, catDesc.trim() || undefined);
    setCatName('');
    setCatDesc('');
    setCatIcon('🔥');
    setShowCatModal(false);
  };

  const handleRate = (quality: 1 | 2 | 3 | 4) => {
    const current = reviewQueue[reviewIndex];
    if (!current) return;
    onReviewCard(current.id, quality);
    setFlipped(false);
    if (reviewIndex + 1 >= reviewQueue.length) {
      setReviewIndex(0);
    } else {
      setReviewIndex((i) => i + 1);
    }
  };

  const getCategory = (id: string) => categories.find((c) => c.id === id);
  const getGrammar = (id?: string) =>
    id ? grammarTopics.find((t) => t.id === id) : undefined;

  const selectedCatObj =
    selectedCategoryId !== 'all' ? getCategory(selectedCategoryId) : undefined;

  // REVIEW MODE
  if (reviewing) {
    const card = reviewQueue[reviewIndex] || reviewQueue[0];
    const cat = card ? getCategory(card.categoryId) : undefined;
    const topic = card ? getGrammar(card.grammarTopicId) : undefined;

    return (
      <div className="stack-md">
        <div className="row-between">
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setReviewing(false);
              onExitReviewMode?.();
            }}
          >
            <ArrowLeft size={15} /> Voltar
          </button>
          <span className="badge badge-accent">
            {reviewQueue.length > 0
              ? `Card ${Math.min(reviewIndex + 1, reviewQueue.length)} de ${reviewQueue.length}`
              : '0 cards'}
          </span>
        </div>

        {!card ? (
          <div className="card empty-state">
            <Layers size={36} style={{ opacity: 0.4 }} />
            <h3>Nenhum card nesta seleção</h3>
            <p>Crie um novo flashcard para começar a revisar.</p>
            <button className="btn btn-primary" onClick={openNewCard}>
              <Plus size={16} /> Criar flashcard
            </button>
          </div>
        ) : (
          <>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${Math.round(((reviewIndex + 1) / Math.max(reviewQueue.length, 1)) * 100)}%`,
                  background: language.accentColor,
                }}
              />
            </div>

            <div className="flashcard-stage">
              <div
                className={`flashcard-inner ${flipped ? 'flipped' : ''}`}
                onClick={() => setFlipped((f) => !f)}
              >
                <div className="flashcard-face">
                  <div className="row-between">
                    <span className="badge badge-muted">
                      {cat ? `${cat.icon} ${cat.name}` : language.name}
                    </span>
                    <span className="badge badge-accent">
                      {card.level || 'rua'}
                    </span>
                  </div>

                  <div style={{ textAlign: 'center', margin: '18px 0' }}>
                    <div
                      style={{
                        fontSize: 28,
                        fontWeight: 800,
                        letterSpacing: '-0.02em',
                        lineHeight: 1.2,
                      }}
                    >
                      {card.front}
                    </div>
                    <div
                      style={{
                        fontSize: 12.5,
                        color: 'var(--text-muted)',
                        marginTop: 10,
                      }}
                    >
                      Toque no card para ver o significado
                    </div>
                  </div>

                  <div
                    className="row-gap"
                    style={{ justifyContent: 'center' }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => speakText(card.front, language.voiceCode, 0.95)}
                    >
                      <Volume2 size={15} /> Ouvir
                    </button>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => speakText(card.front, language.voiceCode, 0.7)}
                    >
                      <Headphones size={15} /> Lento
                    </button>
                  </div>
                </div>

                <div className="flashcard-face flashcard-back">
                  <div className="row-between">
                    <span className="badge badge-success">Significado</span>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        speakText(
                          card.example || card.front,
                          language.voiceCode,
                          0.92
                        );
                      }}
                    >
                      <Volume2 size={15} />
                    </button>
                  </div>

                  <div style={{ textAlign: 'center', margin: '10px 0' }}>
                    <div
                      style={{
                        fontSize: 14,
                        color: 'var(--text-muted)',
                        marginBottom: 4,
                        fontWeight: 600,
                      }}
                    >
                      {card.front}
                    </div>
                    <div
                      style={{
                        fontSize: 23,
                        fontWeight: 800,
                        color: language.accentColor,
                        marginBottom: 10,
                      }}
                    >
                      {card.back || '(sem tradução ainda)'}
                    </div>
                    {card.example && (
                      <div
                        style={{
                          background: 'var(--surface-muted)',
                          borderRadius: 12,
                          padding: '10px 12px',
                          fontSize: 13.5,
                          textAlign: 'left',
                          marginBottom: 8,
                        }}
                      >
                        <div style={{ fontWeight: 700 }}>“{card.example}”</div>
                        {card.exampleTranslation && (
                          <div
                            style={{
                              fontSize: 12,
                              color: 'var(--text-secondary)',
                              marginTop: 2,
                            }}
                          >
                            {card.exampleTranslation}
                          </div>
                        )}
                      </div>
                    )}
                    {card.note && (
                      <div
                        style={{
                          fontSize: 12,
                          color: 'var(--text-secondary)',
                          textAlign: 'left',
                        }}
                      >
                        💡 {card.note}
                      </div>
                    )}
                    {topic && (
                      <div
                        style={{
                          fontSize: 11.5,
                          color: 'var(--text-muted)',
                          marginTop: 6,
                          textAlign: 'left',
                        }}
                      >
                        📖 {topic.title}
                      </div>
                    )}
                  </div>

                  <div
                    style={{
                      textAlign: 'center',
                      fontSize: 11.5,
                      color: 'var(--text-muted)',
                    }}
                  >
                    Como foi lembrar essa expressão?
                  </div>
                </div>
              </div>
            </div>

            {flipped ? (
              <div className="srs-grid">
                <button
                  className="srs-btn srs-again"
                  onClick={() => handleRate(1)}
                >
                  Errei <span>hoje</span>
                </button>
                <button
                  className="srs-btn srs-hard"
                  onClick={() => handleRate(2)}
                >
                  Difícil <span>1 dia</span>
                </button>
                <button
                  className="srs-btn srs-good"
                  onClick={() => handleRate(3)}
                >
                  Bom <span>3 dias</span>
                </button>
                <button
                  className="srs-btn srs-easy"
                  onClick={() => handleRate(4)}
                >
                  Fácil <span>7 dias</span>
                </button>
              </div>
            ) : (
              <button
                className="btn btn-primary btn-block"
                onClick={() => setFlipped(true)}
              >
                <RotateCcw size={16} /> Mostrar resposta
              </button>
            )}
          </>
        )}
      </div>
    );
  }

  return (
    <div className="stack-md">
      <div className="section-header">
        <div>
          <h2 className="section-title">Flashcards</h2>
          <p className="section-subtitle">
            {flashcards.length} expressões em {categories.length} categorias
          </p>
        </div>
        <button
          className="btn btn-primary btn-sm"
          onClick={() => {
            setReviewIndex(0);
            setFlipped(false);
            setReviewing(true);
          }}
          disabled={flashcards.length === 0}
        >
          <Play size={14} /> Revisar
        </button>
      </div>

      {/* Category Chips */}
      <div className="chip-row">
        <button
          className={`chip ${selectedCategoryId === 'all' ? 'active' : ''}`}
          onClick={() => setSelectedCategoryId('all')}
        >
          Todas ({flashcards.length})
        </button>
        {categories.map((cat) => {
          const count = flashcards.filter((c) => c.categoryId === cat.id).length;
          return (
            <button
              key={cat.id}
              className={`chip ${selectedCategoryId === cat.id ? 'active' : ''}`}
              onClick={() => setSelectedCategoryId(cat.id)}
            >
              {cat.icon} {cat.name} ({count})
            </button>
          );
        })}
        <button className="chip" onClick={() => setShowCatModal(true)}>
          <FolderPlus size={14} /> Nova categoria
        </button>
      </div>

      {/* Active Grammar Filter */}
      {grammarFilterId && (
        <div className="info-banner" style={{ padding: '9px 12px' }}>
          <div style={{ fontSize: 12.5 }}>
            <BookOpen size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} />
            Filtrando por:{' '}
            <strong>{getGrammar(grammarFilterId)?.title || 'Tópico'}</strong>
          </div>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => setGrammarFilterId('')}
          >
            <X size={14} /> Limpar
          </button>
        </div>
      )}

      {/* Search + Create */}
      <div className="row-gap">
        <div style={{ position: 'relative', flex: 1 }}>
          <Search
            size={16}
            style={{
              position: 'absolute',
              left: 12,
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)',
            }}
          />
          <input
            className="input"
            style={{ paddingLeft: 36 }}
            placeholder="Buscar gíria, tradução ou origem..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button
          className="btn btn-primary"
          onClick={openNewCard}
          disabled={categories.length === 0}
        >
          <Plus size={18} />
        </button>
      </div>

      {selectedCatObj && !selectedCatObj.isInbox && (
        <div className="row-between" style={{ padding: '0 2px' }}>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            {selectedCatObj.description || 'Categoria personalizada'}
          </span>
          <button
            className="btn btn-ghost btn-sm"
            style={{ color: 'var(--danger)' }}
            onClick={() => {
              onDeleteCategory(selectedCategoryId);
              setSelectedCategoryId('all');
            }}
          >
            <Trash2 size={13} /> Excluir categoria
          </button>
        </div>
      )}

      {/* Cards List */}
      {filteredCards.length === 0 ? (
        <div className="card empty-state">
          <Layers size={36} style={{ opacity: 0.4 }} />
          <h3>Nenhum flashcard encontrado</h3>
          <p>
            Use o botão <strong>+</strong> flutuante para capturar expressões
            rápido enquanto assiste vídeos ou ouve músicas.
          </p>
          <button
            className="btn btn-primary btn-sm"
            onClick={categories.length > 0 ? openNewCard : () => setShowCatModal(true)}
          >
            <Plus size={15} />{' '}
            {categories.length > 0 ? 'Novo flashcard' : 'Criar categoria'}
          </button>
        </div>
      ) : (
        <div className="stack-sm">
          {filteredCards.map((card) => {
            const cat = getCategory(card.categoryId);
            const topic = getGrammar(card.grammarTopicId);
            const isDue = card.nextReviewAt <= Date.now();
            return (
              <div key={card.id} className="card" style={{ padding: 14 }}>
                <div className="row-between" style={{ alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>
                    <div
                      className="row-gap"
                      style={{ flexWrap: 'wrap', marginBottom: 4, gap: 5 }}
                    >
                      <span className="badge badge-muted">
                        {cat ? `${cat.icon} ${cat.name}` : 'Geral'}
                      </span>
                      {isDue && <span className="badge badge-warning">revisar</span>}
                      {topic && (
                        <span className="badge badge-accent">
                          📖 {topic.title.split(' ')[0]}
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: 16, fontWeight: 800 }}>
                      {card.front}
                    </div>
                    <div
                      style={{
                        fontSize: 13.5,
                        color: card.back ? 'var(--text-secondary)' : 'var(--text-muted)',
                        fontStyle: card.back ? 'normal' : 'italic',
                        marginTop: 2,
                      }}
                    >
                      {card.back || 'Toque em editar para adicionar tradução'}
                    </div>
                    {card.example && (
                      <div
                        style={{
                          fontSize: 12,
                          color: 'var(--text-muted)',
                          marginTop: 5,
                        }}
                      >
                        “{card.example}”
                      </div>
                    )}
                    {card.sourceLabel && (
                      <div style={{ marginTop: 6, fontSize: 11.5 }}>
                        {card.sourceUrl ? (
                          <a
                            href={card.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              color: language.accentColor,
                              textDecoration: 'none',
                              fontWeight: 600,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                            }}
                          >
                            <ExternalLink size={11} /> {card.sourceLabel}
                          </a>
                        ) : (
                          <span style={{ color: 'var(--text-muted)' }}>
                            🎬 {card.sourceLabel}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="row-gap" style={{ gap: 2 }}>
                    <button
                      className="btn btn-ghost btn-icon"
                      title="Ouvir"
                      onClick={() => speakText(card.front, language.voiceCode)}
                    >
                      <Volume2 size={16} />
                    </button>
                    <button
                      className="btn btn-ghost btn-icon"
                      title="Editar"
                      onClick={() => openEditCard(card)}
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      className="btn btn-ghost btn-icon"
                      title="Excluir"
                      style={{ color: 'var(--danger)' }}
                      onClick={() => onDeleteCard(card.id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal: Criar/Editar Flashcard */}
      {showCardModal && (
        <div
          className="modal-backdrop"
          onClick={() => setShowCardModal(false)}
        >
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="row-between" style={{ marginBottom: 14 }}>
              <h3 style={{ margin: 0, fontSize: 17 }}>
                {editingCard ? 'Editar flashcard' : 'Novo flashcard'}
              </h3>
              <button
                className="btn btn-ghost btn-icon"
                onClick={() => setShowCardModal(false)}
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveCard}>
              <div className="row-gap">
                <div className="field" style={{ flex: 1 }}>
                  <label>Categoria</label>
                  <select
                    className="select"
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    required
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.icon} {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field" style={{ flex: 1 }}>
                  <label>Tópico gramatical</label>
                  <select
                    className="select"
                    value={grammarTopicId}
                    onChange={(e) => setGrammarTopicId(e.target.value)}
                  >
                    <option value="">Nenhum</option>
                    {grammarTopics.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="field">
                <label>Expressão ({language.name}) *</label>
                <input
                  className="input"
                  placeholder="Ex: I'm down! / ¡Mola mucho!"
                  value={front}
                  onChange={(e) => setFront(e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label>Significado no dia a dia</label>
                <input
                  className="input"
                  placeholder="Ex: Topo! / Muito irado!"
                  value={back}
                  onChange={(e) => setBack(e.target.value)}
                />
              </div>
              <div className="field">
                <label>Frase de exemplo (opcional)</label>
                <input
                  className="input"
                  value={example}
                  onChange={(e) => setExample(e.target.value)}
                />
              </div>
              <div className="field">
                <label>Tradução do exemplo (opcional)</label>
                <input
                  className="input"
                  value={exampleTranslation}
                  onChange={(e) => setExampleTranslation(e.target.value)}
                />
              </div>
              <div className="row-gap">
                <div className="field" style={{ flex: 1 }}>
                  <label>Origem (mídia/show)</label>
                  <input
                    className="input"
                    placeholder="Ex: Hot Ones"
                    value={sourceLabel}
                    onChange={(e) => setSourceLabel(e.target.value)}
                  />
                </div>
                <div className="field" style={{ flex: 1 }}>
                  <label>Link externo</label>
                  <input
                    className="input"
                    placeholder="https://..."
                    value={sourceUrl}
                    onChange={(e) => setSourceUrl(e.target.value)}
                  />
                </div>
              </div>
              <div className="field">
                <label>Nota cultural / gíria (opcional)</label>
                <textarea
                  className="textarea"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>
              <div className="field">
                <label>Nível / Estilo</label>
                <select
                  className="select"
                  value={level}
                  onChange={(e) =>
                    setLevel(e.target.value as 'rua' | 'casual' | 'essencial')
                  }
                >
                  <option value="rua">🔥 Gíria de rua</option>
                  <option value="casual">💬 Casual / amigos</option>
                  <option value="essencial">⭐ Essencial</option>
                </select>
              </div>
              <button type="submit" className="btn btn-primary btn-block">
                {editingCard ? 'Salvar alterações' : 'Adicionar flashcard'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Nova Categoria */}
      {showCatModal && (
        <div
          className="modal-backdrop"
          onClick={() => setShowCatModal(false)}
        >
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="row-between" style={{ marginBottom: 14 }}>
              <h3 style={{ margin: 0, fontSize: 17 }}>Nova categoria</h3>
              <button
                className="btn btn-ghost btn-icon"
                onClick={() => setShowCatModal(false)}
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveCategory}>
              <div className="field">
                <label>Escolha um ícone</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {ICON_OPTIONS.map((ic) => (
                    <button
                      type="button"
                      key={ic}
                      className={`btn btn-sm ${catIcon === ic ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => setCatIcon(ic)}
                    >
                      {ic}
                    </button>
                  ))}
                </div>
              </div>
              <div className="field">
                <label>Nome da categoria *</label>
                <input
                  className="input"
                  placeholder="Ex: Transporte, Paquera, Trabalho..."
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label>Descrição (opcional)</label>
                <input
                  className="input"
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary btn-block">
                Criar categoria
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
