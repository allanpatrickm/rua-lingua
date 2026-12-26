import type { LanguageConfig } from '../types';

export const DEFAULT_LANGUAGES: LanguageConfig[] = [
  {
    id: 'en',
    name: 'Inglês',
    nativeName: 'English',
    region: 'EUA / Reino Unido',
    flag: '🇬🇧',
    voiceCode: 'en-US',
    accentColor: '#4F46E5',
    accentSoft: '#EEF2FF',
    description: 'Gírias, contrações e inglês real falado nas ruas.',
    enabled: true,
  },
  {
    id: 'es-ES',
    name: 'Espanhol (Espanha)',
    nativeName: 'Español (España)',
    region: 'Madri / Barcelona',
    flag: '🇪🇸',
    voiceCode: 'es-ES',
    accentColor: '#DC2626',
    accentSoft: '#FEF2F2',
    description: 'Expressões castelhanas, tapas, gírias e ritmo de rua.',
    enabled: true,
  },
  {
    id: 'fr',
    name: 'Francês',
    nativeName: 'Français',
    region: 'França',
    flag: '🇫🇷',
    voiceCode: 'fr-FR',
    accentColor: '#0284C7',
    accentSoft: '#E0F2FE',
    description: 'Em breve — ative para criar seus próprios cards.',
    enabled: false,
  },
  {
    id: 'it',
    name: 'Italiano',
    nativeName: 'Italiano',
    region: 'Itália',
    flag: '🇮🇹',
    voiceCode: 'it-IT',
    accentColor: '#16A34A',
    accentSoft: '#DCFCE7',
    description: 'Em breve — ative para criar seus próprios cards.',
    enabled: false,
  },
  {
    id: 'de',
    name: 'Alemão',
    nativeName: 'Deutsch',
    region: 'Alemanha',
    flag: '🇩🇪',
    voiceCode: 'de-DE',
    accentColor: '#D97706',
    accentSoft: '#FEF3C7',
    description: 'Em breve — ative para criar seus próprios cards.',
    enabled: false,
  },
  {
    id: 'ja',
    name: 'Japonês',
    nativeName: '日本語',
    region: 'Japão',
    flag: '🇯🇵',
    voiceCode: 'ja-JP',
    accentColor: '#9333EA',
    accentSoft: '#F3E8FF',
    description: 'Em breve — ative para criar seus próprios cards.',
    enabled: false,
  },
];

export const getLanguageById = (
  languages: LanguageConfig[],
  id: string
): LanguageConfig => {
  return (
    languages.find((l) => l.id === id) ||
    languages.find((l) => l.enabled) ||
    DEFAULT_LANGUAGES[0]
  );
};
