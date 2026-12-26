import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Home,
  Layers,
  Moon,
  Plus,
  Settings,
  Sun,
} from 'lucide-react';
import type {
  ActiveTab,
  Category,
  Flashcard,
  GrammarStatus,
  GrammarTopic,
  LanguageConfig,
  MediaRecommendation,
  NotificationSettings,
  StudyStats,
} from './types';
import { DEFAULT_LANGUAGES, getLanguageById } from './data/languages';
import { SEED_CATEGORIES, SEED_FLASHCARDS } from './data/seedData';
import { SEED_GRAMMAR_TOPICS } from './data/grammarData';
import { getRoadmapForLanguage } from './data/roadmapData';
import { exportStudyPdf } from './utils/exportPdf';
import {
  getTodayKey,
  loadFromStorage,
  saveToStorage,
  STORAGE_KEY,
  uid,
} from './utils/storage';
import { sendLocalNotification } from './utils/notifications';
import { HomeView } from './components/HomeView';
import { GrammarView } from './components/GrammarView';
import { RoadmapView } from './components/RoadmapView';
import { FlashcardsView } from './components/FlashcardsView';
import { SettingsView } from './components/SettingsView';
import {
  QuickCaptureModal,
  type QuickCapturePrefill,
} from './components/QuickCaptureModal';

interface PersistedState {
  activeLanguageId: string;
  languages: LanguageConfig[];
  categories: Category[];
  flashcards: Flashcard[];
  grammarTopics: GrammarTopic[];
  checkedRoadmapIds: string[];
  theme: 'light' | 'dark';
  notifications: NotificationSettings;
  stats: StudyStats;
}

const DEFAULT_STATE: PersistedState = {
  activeLanguageId: 'en',
  languages: DEFAULT_LANGUAGES,
  categories: SEED_CATEGORIES,
  flashcards: SEED_FLASHCARDS,
  grammarTopics: SEED_GRAMMAR_TOPICS,
  checkedRoadmapIds: [],
  theme: 'light',
  notifications: {
    enabled: false,
    time: '09:00',
    dailyGoal: 10,
  },
  stats: {
    streak: 1,
    lastStudyDate: getTodayKey(),
    reviewedToday: 0,
    totalReviewed: 0,
  },
};

function migrateState(raw: Partial<PersistedState> | null): PersistedState {
  if (!raw || typeof raw !== 'object') return DEFAULT_STATE;

  const languages =
    Array.isArray(raw.languages) && raw.languages.length > 0
      ? raw.languages
      : DEFAULT_LANGUAGES;
  const existingCategories = Array.isArray(raw.categories)
    ? [...raw.categories]
    : [...SEED_CATEGORIES];

  // Ensure every enabled language has an Inbox category
  for (const lang of languages) {
    const hasInbox = existingCategories.some(
      (c) => c.languageId === lang.id && (c.isInbox || c.name.toLowerCase() === 'inbox')
    );
    if (!hasInbox) {
      existingCategories.unshift({
        id: `cat-${lang.id}-inbox`,
        languageId: lang.id,
        name: 'Inbox',
        icon: '📥',
        color: lang.accentColor,
        description: 'Captura rápida enquanto assiste vídeos ou ouve músicas.',
        isInbox: true,
      });
    }
  }

  const savedTopics = Array.isArray(raw.grammarTopics) ? raw.grammarTopics : [];
  const topicIds = new Set(savedTopics.map((t) => t.id));
  const seedTopicMap = new Map(SEED_GRAMMAR_TOPICS.map((t) => [t.id, t]));
  const mergedGrammarTopics = [
    ...savedTopics.map((t) => {
      const seed = seedTopicMap.get(t.id);
      if (seed && !t.comicImage && seed.comicImage) {
        return {
          ...t,
          comicImage: seed.comicImage,
          comicCaption: seed.comicCaption,
        };
      }
      return t;
    }),
    ...SEED_GRAMMAR_TOPICS.filter((t) => !topicIds.has(t.id)),
  ];

  const savedCards = Array.isArray(raw.flashcards) ? raw.flashcards : [];
  const cardIds = new Set(savedCards.map((c) => c.id));
  const mergedFlashcards = [
    ...savedCards,
    ...SEED_FLASHCARDS.filter((c) => !cardIds.has(c.id)),
  ];

  return {
    activeLanguageId: raw.activeLanguageId || 'en',
    languages,
    categories: existingCategories,
    flashcards: mergedFlashcards,
    grammarTopics: mergedGrammarTopics,
    checkedRoadmapIds: Array.isArray(raw.checkedRoadmapIds)
      ? raw.checkedRoadmapIds
      : [],
    theme: raw.theme === 'dark' ? 'dark' : 'light',
    notifications: raw.notifications || DEFAULT_STATE.notifications,
    stats: raw.stats || DEFAULT_STATE.stats,
  };
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function App() {
  const [state, setState] = useState<PersistedState>(() =>
    migrateState(loadFromStorage<Partial<PersistedState> | null>(STORAGE_KEY, null))
  );
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [showRoadmap, setShowRoadmap] = useState(false);
  const [grammarInitialTopicId, setGrammarInitialTopicId] = useState<string | undefined>(undefined);
  const [startReviewMode, setStartReviewMode] = useState(false);
  const [cardsInitialCategoryId, setCardsInitialCategoryId] = useState<string | undefined>(undefined);
  const [cardsInitialGrammarId, setCardsInitialGrammarId] = useState<string | undefined>(undefined);
  const [showLangPicker, setShowLangPicker] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const [quickPrefill, setQuickPrefill] = useState<QuickCapturePrefill | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  useEffect(() => {
    saveToStorage(STORAGE_KEY, state);
  }, [state]);

  const activeLanguage = useMemo(
    () => getLanguageById(state.languages, state.activeLanguageId),
    [state.languages, state.activeLanguageId]
  );

  useEffect(() => {
    document.documentElement.style.setProperty('--accent', activeLanguage.accentColor);
    document.documentElement.style.setProperty(
      '--accent-soft',
      activeLanguage.accentSoft
    );
  }, [activeLanguage]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
  }, [state.theme]);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  useEffect(() => {
    if (!state.notifications.enabled) return;
    const checkReminder = () => {
      const today = getTodayKey();
      if (state.notifications.lastNotifiedDate === today) return;
      const now = new Date();
      const [h, m] = state.notifications.time.split(':').map(Number);
      if (
        now.getHours() > h ||
        (now.getHours() === h && now.getMinutes() >= m)
      ) {
        sendLocalNotification(
          `RuaLíngua • ${activeLanguage.flag} ${activeLanguage.name}`,
          'Hora de revisar seus flashcards e praticar um tópico de gramática!'
        ).then((sent) => {
          if (sent) {
            setState((prev) => ({
              ...prev,
              notifications: { ...prev.notifications, lastNotifiedDate: today },
            }));
          }
        });
      }
    };
    checkReminder();
    const timer = window.setInterval(checkReminder, 60000);
    return () => window.clearInterval(timer);
  }, [
    state.notifications.enabled,
    state.notifications.time,
    state.notifications.lastNotifiedDate,
    activeLanguage.flag,
    activeLanguage.name,
  ]);

  const handleInstallPwa = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      showToast('App instalado com sucesso!');
    }
    setDeferredPrompt(null);
  };

  // Filtered by active language
  const langCategories = useMemo(
    () => state.categories.filter((c) => c.languageId === activeLanguage.id),
    [state.categories, activeLanguage.id]
  );
  const langInbox = useMemo(
    () => langCategories.find((c) => c.isInbox) || langCategories[0],
    [langCategories]
  );
  const langFlashcards = useMemo(
    () => state.flashcards.filter((c) => c.languageId === activeLanguage.id),
    [state.flashcards, activeLanguage.id]
  );
  const langGrammar = useMemo(
    () => state.grammarTopics.filter((t) => t.languageId === activeLanguage.id),
    [state.grammarTopics, activeLanguage.id]
  );
  const dueCount = useMemo(
    () => langFlashcards.filter((c) => c.nextReviewAt <= Date.now()).length,
    [langFlashcards]
  );
  const inboxCount = useMemo(
    () =>
      langInbox
        ? langFlashcards.filter((c) => c.categoryId === langInbox.id).length
        : 0,
    [langFlashcards, langInbox]
  );
  const grammarMastered = useMemo(
    () => langGrammar.filter((t) => t.status === 'dominado').length,
    [langGrammar]
  );
  const enabledLanguages = useMemo(
    () => state.languages.filter((l) => l.enabled),
    [state.languages]
  );

  const clearInitialFilters = useCallback(() => {
    setCardsInitialCategoryId(undefined);
    setCardsInitialGrammarId(undefined);
  }, []);

  const clearGrammarInitialTopic = useCallback(() => {
    setGrammarInitialTopicId(undefined);
  }, []);

  const langRoadmap = useMemo(
    () => getRoadmapForLanguage(activeLanguage.id),
    [activeLanguage.id]
  );

  const handleToggleTheme = () => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  const handleToggleRoadmapItem = (itemId: string) => {
    setState((prev) => {
      const exists = prev.checkedRoadmapIds.includes(itemId);
      return {
        ...prev,
        checkedRoadmapIds: exists
          ? prev.checkedRoadmapIds.filter((id) => id !== itemId)
          : [...prev.checkedRoadmapIds, itemId],
      };
    });
  };

  const handleExportPdf = () => {
    const ok = exportStudyPdf({
      language: activeLanguage,
      roadmap: langRoadmap,
      checkedRoadmapIds: state.checkedRoadmapIds,
      grammarTopics: langGrammar,
      categories: langCategories,
      flashcards: langFlashcards,
    });
    if (!ok) {
      showToast('Permita pop-ups para abrir o PDF de impressão.');
    }
  };

  const openQuickCapture = (prefill?: QuickCapturePrefill) => {
    setQuickPrefill(prefill || null);
    setQuickOpen(true);
  };

  // Handlers
  const handleSelectLanguage = (id: string) => {
    setState((prev) => ({ ...prev, activeLanguageId: id }));
    setShowLangPicker(false);
    const l = state.languages.find((x) => x.id === id);
    if (l) showToast(`Idioma alterado: ${l.flag} ${l.name}`);
  };

  const handleAddCategory = (name: string, icon: string, description?: string) => {
    const newCat: Category = {
      id: uid('cat'),
      languageId: activeLanguage.id,
      name,
      icon,
      color: activeLanguage.accentColor,
      description,
    };
    setState((prev) => ({ ...prev, categories: [...prev.categories, newCat] }));
    showToast(`Categoria "${name}" criada!`);
  };

  const handleDeleteCategory = (categoryId: string) => {
    setState((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== categoryId),
      flashcards: prev.flashcards.filter((f) => f.categoryId !== categoryId),
    }));
    showToast('Categoria removida.');
  };

  const handleSaveCard = (payload: {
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
  }) => {
    if (payload.id) {
      setState((prev) => ({
        ...prev,
        flashcards: prev.flashcards.map((c) =>
          c.id === payload.id ? { ...c, ...payload } : c
        ),
      }));
      showToast('Flashcard atualizado!');
    } else {
      const card: Flashcard = {
        id: uid('fc'),
        languageId: activeLanguage.id,
        categoryId: payload.categoryId,
        grammarTopicId: payload.grammarTopicId,
        front: payload.front,
        back: payload.back,
        example: payload.example,
        exampleTranslation: payload.exampleTranslation,
        note: payload.note,
        sourceLabel: payload.sourceLabel,
        sourceUrl: payload.sourceUrl,
        level: payload.level || 'rua',
        source: 'manual',
        createdAt: Date.now(),
        intervalDays: 0,
        easeFactor: 2.5,
        reviews: 0,
        nextReviewAt: Date.now() - 1000,
      };
      setState((prev) => ({ ...prev, flashcards: [card, ...prev.flashcards] }));
      showToast('Flashcard adicionado!');
    }
  };

  const handleQuickSave = (payload: {
    front: string;
    back: string;
    categoryId: string;
    grammarTopicId?: string;
    sourceLabel?: string;
    sourceUrl?: string;
    note?: string;
  }) => {
    let targetCatId = payload.categoryId;
    let nextCategories = state.categories;
    if (!targetCatId) {
      const createdInbox: Category = {
        id: `cat-${activeLanguage.id}-inbox`,
        languageId: activeLanguage.id,
        name: 'Inbox',
        icon: '📥',
        color: activeLanguage.accentColor,
        isInbox: true,
      };
      nextCategories = [createdInbox, ...state.categories];
      targetCatId = createdInbox.id;
    }

    const card: Flashcard = {
      id: uid('fc'),
      languageId: activeLanguage.id,
      categoryId: targetCatId,
      grammarTopicId: payload.grammarTopicId,
      front: payload.front,
      back: payload.back,
      sourceLabel: payload.sourceLabel,
      sourceUrl: payload.sourceUrl,
      note: payload.note,
      level: 'rua',
      source: payload.sourceUrl ? 'media' : 'quick',
      createdAt: Date.now(),
      intervalDays: 0,
      easeFactor: 2.5,
      reviews: 0,
      nextReviewAt: Date.now() - 1000,
    };

    setState((prev) => ({
      ...prev,
      categories: nextCategories,
      flashcards: [card, ...prev.flashcards],
    }));
    const catName =
      nextCategories.find((c) => c.id === targetCatId)?.name || 'Inbox';
    showToast(`Salvo em ${catName}!`);
  };

  const handleDeleteCard = (cardId: string) => {
    setState((prev) => ({
      ...prev,
      flashcards: prev.flashcards.filter((c) => c.id !== cardId),
    }));
    showToast('Flashcard excluído.');
  };

  const handleReviewCard = (cardId: string, quality: 1 | 2 | 3 | 4) => {
    const daysMap: Record<1 | 2 | 3 | 4, number> = { 1: 0, 2: 1, 3: 3, 4: 7 };
    const nextDays = daysMap[quality];
    const now = Date.now();
    const today = getTodayKey();

    setState((prev) => {
      const isSameDay = prev.stats.lastStudyDate === today;
      const reviewedToday = isSameDay ? prev.stats.reviewedToday + 1 : 1;
      const streak = isSameDay ? prev.stats.streak : prev.stats.streak + 1;

      return {
        ...prev,
        flashcards: prev.flashcards.map((c) =>
          c.id === cardId
            ? {
                ...c,
                reviews: c.reviews + 1,
                intervalDays: nextDays,
                nextReviewAt:
                  nextDays === 0
                    ? now + 1000 * 60 * 5
                    : now + nextDays * 24 * 60 * 60 * 1000,
              }
            : c
        ),
        stats: {
          streak,
          lastStudyDate: today,
          reviewedToday,
          totalReviewed: prev.stats.totalReviewed + 1,
        },
      };
    });
  };

  // Grammar handlers
  const handleChangeGrammarStatus = (topicId: string, status: GrammarStatus) => {
    setState((prev) => ({
      ...prev,
      grammarTopics: prev.grammarTopics.map((t) =>
        t.id === topicId ? { ...t, status } : t
      ),
    }));
  };

  const handleToggleWatched = (topicId: string, recId: string) => {
    setState((prev) => ({
      ...prev,
      grammarTopics: prev.grammarTopics.map((t) =>
        t.id === topicId
          ? {
              ...t,
              recommendations: t.recommendations.map((r) =>
                r.id === recId ? { ...r, watched: !r.watched } : r
              ),
            }
          : t
      ),
    }));
  };

  const handleAddGrammarTopic = (topic: GrammarTopic) => {
    setState((prev) => ({
      ...prev,
      grammarTopics: [topic, ...prev.grammarTopics],
    }));
    showToast('Tópico criado!');
  };

  const handleDeleteGrammarTopic = (topicId: string) => {
    setState((prev) => ({
      ...prev,
      grammarTopics: prev.grammarTopics.filter((t) => t.id !== topicId),
    }));
    showToast('Tópico removido.');
  };

  const handleAddRecommendation = (
    topicId: string,
    rec: MediaRecommendation
  ) => {
    setState((prev) => ({
      ...prev,
      grammarTopics: prev.grammarTopics.map((t) =>
        t.id === topicId
          ? { ...t, recommendations: [rec, ...t.recommendations] }
          : t
      ),
    }));
    showToast('Recomendação adicionada!');
  };

  const handleToggleLanguage = (id: string) => {
    setState((prev) => {
      const target = prev.languages.find((l) => l.id === id);
      if (!target) return prev;
      const enabledCount = prev.languages.filter((l) => l.enabled).length;
      if (target.enabled && enabledCount <= 1) return prev;

      const updated = prev.languages.map((l) =>
        l.id === id ? { ...l, enabled: !l.enabled } : l
      );
      const nextActive =
        prev.activeLanguageId === id && target.enabled
          ? updated.find((l) => l.enabled)?.id || prev.activeLanguageId
          : prev.activeLanguageId;
      return { ...prev, languages: updated, activeLanguageId: nextActive };
    });
  };

  const handleAddCustomLanguage = (
    lang: Omit<LanguageConfig, 'enabled' | 'isCustom'>
  ) => {
    const newLang: LanguageConfig = {
      ...lang,
      enabled: true,
      isCustom: true,
    };
    const inboxCat: Category = {
      id: `cat-${newLang.id}-inbox`,
      languageId: newLang.id,
      name: 'Inbox',
      icon: '📥',
      color: newLang.accentColor,
      isInbox: true,
    };
    setState((prev) => ({
      ...prev,
      languages: [...prev.languages, newLang],
      categories: [inboxCat, ...prev.categories],
      activeLanguageId: newLang.id,
    }));
  };

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rualingua-backup-${getTodayKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup exportado!');
  };

  const handleImportBackup = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<PersistedState>;
        if (!parsed.flashcards) throw new Error('Invalid');
        setState(migrateState(parsed));
        showToast('Backup restaurado com sucesso!');
      } catch {
        showToast('Arquivo de backup inválido.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="app-shell">
      {/* Header */}
      <header className="top-header">
        <div className="brand-group">
          <div className="brand-logo">R</div>
          <div>
            <div className="brand-title">RuaLíngua</div>
            <div className="brand-sub">Companheiro de idiomas</div>
          </div>
        </div>

        <div className="row-gap" style={{ gap: 6 }}>
          <button
            className="btn btn-outline btn-icon"
            style={{ borderRadius: 999, width: 34, height: 34 }}
            onClick={handleToggleTheme}
            aria-label="Alternar modo escuro"
            title={state.theme === 'dark' ? 'Modo claro' : 'Modo escuro'}
          >
            {state.theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button
            className="lang-pill-btn"
            onClick={() => setShowLangPicker(true)}
            aria-label="Trocar idioma"
          >
            <span>{activeLanguage.flag}</span>
            <span>
              {activeLanguage.id === 'es-ES'
                ? 'ES-ES'
                : activeLanguage.id.toUpperCase()}
            </span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-content">
        {showRoadmap ? (
          <RoadmapView
            language={activeLanguage}
            stages={langRoadmap}
            checkedIds={state.checkedRoadmapIds}
            onToggleItem={handleToggleRoadmapItem}
            onOpenGrammarTopic={(topicId) => {
              setShowRoadmap(false);
              setGrammarInitialTopicId(topicId);
              setActiveTab('grammar');
            }}
            onExportPdf={handleExportPdf}
            onBack={() => setShowRoadmap(false)}
          />
        ) : (
          <>
            {activeTab === 'home' && (
              <HomeView
                language={activeLanguage}
                flashcards={langFlashcards}
                dueCount={dueCount}
                inboxCount={inboxCount}
                grammarTotal={langGrammar.length}
                grammarMastered={grammarMastered}
                stats={state.stats}
                notifications={state.notifications}
                canInstallPwa={Boolean(deferredPrompt)}
                onInstallPwa={handleInstallPwa}
                onNavigate={(tab) => {
                  setStartReviewMode(false);
                  setActiveTab(tab);
                }}
                onStartReview={() => {
                  setStartReviewMode(true);
                  setActiveTab('cards');
                }}
                onOpenQuickCapture={() => openQuickCapture()}
                onOpenInbox={() => {
                  setCardsInitialCategoryId(langInbox?.id);
                  setStartReviewMode(false);
                  setActiveTab('cards');
                }}
                onOpenRoadmap={() => setShowRoadmap(true)}
                onExportPdf={handleExportPdf}
              />
            )}

            {activeTab === 'grammar' && (
              <GrammarView
                language={activeLanguage}
                topics={langGrammar}
                flashcards={langFlashcards}
                initialTopicId={grammarInitialTopicId}
                onClearInitialTopic={clearGrammarInitialTopic}
                onChangeStatus={handleChangeGrammarStatus}
                onToggleWatched={handleToggleWatched}
                onAddTopic={handleAddGrammarTopic}
                onDeleteTopic={handleDeleteGrammarTopic}
                onAddRecommendation={handleAddRecommendation}
                onOpenQuickCapture={(prefill) => openQuickCapture(prefill)}
                onViewTopicCards={(topicId) => {
                  setCardsInitialGrammarId(topicId);
                  setStartReviewMode(false);
                  setActiveTab('cards');
                }}
                onOpenRoadmap={() => setShowRoadmap(true)}
                onExportPdf={handleExportPdf}
              />
            )}

            {activeTab === 'cards' && (
              <FlashcardsView
                language={activeLanguage}
                categories={langCategories}
                grammarTopics={langGrammar}
                flashcards={langFlashcards}
                startInReviewMode={startReviewMode}
                initialCategoryId={cardsInitialCategoryId}
                initialGrammarTopicId={cardsInitialGrammarId}
                onExitReviewMode={() => setStartReviewMode(false)}
                onClearInitialFilters={clearInitialFilters}
                onAddCategory={handleAddCategory}
                onDeleteCategory={handleDeleteCategory}
                onSaveCard={handleSaveCard}
                onDeleteCard={handleDeleteCard}
                onReviewCard={handleReviewCard}
              />
            )}

            {activeTab === 'settings' && (
              <SettingsView
                languages={state.languages}
                activeLanguageId={activeLanguage.id}
                theme={state.theme}
                onToggleTheme={handleToggleTheme}
                notifications={state.notifications}
                canInstallPwa={Boolean(deferredPrompt)}
                onInstallPwa={handleInstallPwa}
                onToggleLanguage={handleToggleLanguage}
                onSelectLanguage={handleSelectLanguage}
                onAddCustomLanguage={handleAddCustomLanguage}
                onUpdateNotifications={(notifications) =>
                  setState((prev) => ({ ...prev, notifications }))
                }
                onExportBackup={handleExportBackup}
                onImportBackup={handleImportBackup}
                onExportPdf={handleExportPdf}
                onToast={showToast}
              />
            )}
          </>
        )}
      </main>

      {/* Global Quick Capture FAB */}
      <button
        className="fab-btn"
        onClick={() => openQuickCapture()}
        aria-label="Captura rápida de flashcard"
        title="Captura rápida"
      >
        <Plus size={26} />
      </button>

      {/* Bottom Nav: Início • Gramática • Cards • Ajustes */}
      <nav className="bottom-nav" aria-label="Navegação principal">
        <button
          className={`nav-item ${!showRoadmap && activeTab === 'home' ? 'active' : ''}`}
          onClick={() => {
            setShowRoadmap(false);
            setStartReviewMode(false);
            setActiveTab('home');
          }}
        >
          <div className="nav-icon-wrap">
            <Home size={20} />
          </div>
          <span>Início</span>
        </button>

        <button
          className={`nav-item ${!showRoadmap && activeTab === 'grammar' ? 'active' : ''}`}
          onClick={() => {
            setShowRoadmap(false);
            setStartReviewMode(false);
            setActiveTab('grammar');
          }}
        >
          <div className="nav-icon-wrap">
            <BookOpen size={20} />
          </div>
          <span>Gramática</span>
        </button>

        <button
          className={`nav-item ${!showRoadmap && activeTab === 'cards' ? 'active' : ''}`}
          onClick={() => {
            setShowRoadmap(false);
            setStartReviewMode(false);
            setActiveTab('cards');
          }}
        >
          <div className="nav-icon-wrap">
            <Layers size={20} />
          </div>
          <span>Cards</span>
        </button>

        <button
          className={`nav-item ${!showRoadmap && activeTab === 'settings' ? 'active' : ''}`}
          onClick={() => {
            setShowRoadmap(false);
            setStartReviewMode(false);
            setActiveTab('settings');
          }}
        >
          <div className="nav-icon-wrap">
            <Settings size={20} />
          </div>
          <span>Ajustes</span>
        </button>
      </nav>

      {/* Quick Capture Modal */}
      <QuickCaptureModal
        open={quickOpen}
        language={activeLanguage}
        categories={langCategories}
        grammarTopics={langGrammar}
        prefill={quickPrefill}
        onClose={() => setQuickOpen(false)}
        onSave={handleQuickSave}
      />

      {/* Language Picker Modal */}
      {showLangPicker && (
        <div
          className="modal-backdrop"
          onClick={() => setShowLangPicker(false)}
        >
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ margin: '0 0 12px', fontSize: 17 }}>
              Qual idioma você quer treinar?
            </h3>
            <div className="stack-sm">
              {enabledLanguages.map((lang) => (
                <button
                  key={lang.id}
                  className="highlight-item"
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    borderColor:
                      lang.id === activeLanguage.id
                        ? lang.accentColor
                        : 'var(--border)',
                    alignItems: 'center',
                  }}
                  onClick={() => handleSelectLanguage(lang.id)}
                >
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 15 }}>
                      {lang.flag} {lang.name}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {lang.region}
                    </div>
                  </div>
                  {lang.id === activeLanguage.id && (
                    <span className="badge badge-accent">Ativo</span>
                  )}
                </button>
              ))}
              <button
                className="btn btn-secondary btn-sm"
                style={{ marginTop: 6 }}
                onClick={() => {
                  setShowLangPicker(false);
                  setActiveTab('settings');
                }}
              >
                + Adicionar mais idiomas
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="toast" role="status">
          <CheckCircle2 size={16} style={{ color: '#34D399' }} />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

export default App;
