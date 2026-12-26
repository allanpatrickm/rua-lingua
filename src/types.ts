export type LanguageId = string;

export interface LanguageConfig {
  id: LanguageId;
  name: string;
  nativeName: string;
  region: string;
  flag: string;
  voiceCode: string;
  accentColor: string;
  accentSoft: string;
  description: string;
  enabled: boolean;
  isCustom?: boolean;
}

export interface Category {
  id: string;
  languageId: LanguageId;
  name: string;
  icon: string;
  color: string;
  description?: string;
  isInbox?: boolean;
}

export type GrammarStatus = 'nao_visto' | 'estudando' | 'dominado';

export type MediaType = 'musica' | 'talk_show' | 'entrevista' | 'podcast';

export interface MediaRecommendation {
  id: string;
  type: MediaType;
  title: string;
  creator: string;
  url: string;
  whatToNotice: string;
  timestampHint?: string;
  watched?: boolean;
}

export interface StreetExampleLine {
  id: string;
  speaker: string;
  role?: 'A' | 'B';
  text: string;
  translation: string;
  note?: string;
}

export interface GrammarTopic {
  id: string;
  languageId: LanguageId;
  title: string;
  shortDesc: string;
  explanation: string;
  keyPatterns: string[];
  status: GrammarStatus;
  comicImage?: string;
  comicCaption?: string;
  examples: StreetExampleLine[];
  recommendations: MediaRecommendation[];
  isUserCreated?: boolean;
}

export interface Flashcard {
  id: string;
  languageId: LanguageId;
  categoryId: string;
  grammarTopicId?: string;
  front: string; // expressão no idioma alvo
  back: string; // tradução / significado (opcional na captura rápida)
  example?: string;
  exampleTranslation?: string;
  note?: string;
  sourceLabel?: string; // ex: "Hot Ones — Ep. X" ou "Rosalía - Despechá"
  sourceUrl?: string; // link externo opcional
  level?: 'rua' | 'casual' | 'essencial';
  source?: 'manual' | 'quick' | 'media' | 'grammar';
  createdAt: number;
  // SRS simples
  intervalDays: number;
  easeFactor: number;
  reviews: number;
  nextReviewAt: number;
}

export interface NotificationSettings {
  enabled: boolean;
  time: string; // HH:mm
  dailyGoal: number;
  lastNotifiedDate?: string;
}

export interface StudyStats {
  streak: number;
  lastStudyDate: string; // YYYY-MM-DD
  reviewedToday: number;
  totalReviewed: number;
}

export type ActiveTab = 'home' | 'grammar' | 'cards' | 'settings';
