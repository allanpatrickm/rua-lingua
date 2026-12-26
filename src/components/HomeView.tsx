import React from 'react';
import {
  Bell,
  BookOpen,
  Download,
  Headphones,
  Inbox,
  Layers,
  Map,
  Play,
  Plus,
  Printer,
  Sparkles,
  Volume2,
} from 'lucide-react';
import type {
  ActiveTab,
  Flashcard,
  LanguageConfig,
  NotificationSettings,
  StudyStats,
} from '../types';
import { speakText } from '../utils/speech';

interface HomeViewProps {
  language: LanguageConfig;
  flashcards: Flashcard[];
  dueCount: number;
  inboxCount: number;
  grammarTotal: number;
  grammarMastered: number;
  stats: StudyStats;
  notifications: NotificationSettings;
  canInstallPwa: boolean;
  onInstallPwa: () => void;
  onNavigate: (tab: ActiveTab) => void;
  onStartReview: () => void;
  onOpenQuickCapture: () => void;
  onOpenInbox: () => void;
  onOpenRoadmap: () => void;
  onExportPdf: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  language,
  flashcards,
  dueCount,
  inboxCount,
  grammarTotal,
  grammarMastered,
  stats,
  notifications,
  canInstallPwa,
  onInstallPwa,
  onNavigate,
  onStartReview,
  onOpenQuickCapture,
  onOpenInbox,
  onOpenRoadmap,
  onExportPdf,
}) => {
  const dailyIndex = new Date().getDate() % Math.max(flashcards.length, 1);
  const phraseOfTheDay = flashcards[dailyIndex] || flashcards[0];
  const goalProgress = Math.min(
    100,
    Math.round((stats.reviewedToday / Math.max(notifications.dailyGoal, 1)) * 100)
  );

  return (
    <div className="stack-md">
      {canInstallPwa && (
        <div className="info-banner">
          <div style={{ fontSize: 13 }}>
            <strong>Instalar RuaLíngua</strong>
            <div style={{ color: 'var(--text-secondary)', fontSize: 12 }}>
              Use como app leve no celular, offline e com lembretes.
            </div>
          </div>
          <button className="btn btn-primary btn-sm" onClick={onInstallPwa}>
            <Download size={14} /> Instalar
          </button>
        </div>
      )}

      {/* Hero: Expressão do Dia */}
      {phraseOfTheDay ? (
        <section
          className="hero-card"
          style={{
            background: `linear-gradient(135deg, ${language.accentColor} 0%, #111827 100%)`,
          }}
        >
          <div className="hero-eyebrow">
            <Sparkles size={12} /> Expressão da rua • {language.flag} {language.name}
          </div>
          <h1 className="hero-phrase">{phraseOfTheDay.front}</h1>
          <p className="hero-meaning">
            {phraseOfTheDay.back || 'Toque em Cards para completar o significado'}
          </p>
          {phraseOfTheDay.example && (
            <p className="hero-note">“{phraseOfTheDay.example}”</p>
          )}
          <div className="hero-actions">
            <button
              className="btn btn-white btn-sm"
              onClick={() => speakText(phraseOfTheDay.front, language.voiceCode, 0.95)}
            >
              <Volume2 size={15} /> Ouvir
            </button>
            <button
              className="btn btn-light btn-sm"
              onClick={() => speakText(phraseOfTheDay.front, language.voiceCode, 0.72)}
            >
              <Headphones size={15} /> Devagar
            </button>
            <button className="btn btn-light btn-sm" onClick={onStartReview}>
              <Play size={14} /> Revisar
            </button>
          </div>
        </section>
      ) : (
        <section
          className="hero-card"
          style={{
            background: `linear-gradient(135deg, ${language.accentColor} 0%, #111827 100%)`,
          }}
        >
          <div className="hero-eyebrow">
            {language.flag} {language.name}
          </div>
          <h1 className="hero-phrase">Comece sua coleção!</h1>
          <p className="hero-meaning">
            Capture expressões enquanto assiste vídeos, talk shows ou ouve músicas.
          </p>
          <button className="btn btn-white btn-sm" onClick={onOpenQuickCapture}>
            <Plus size={15} /> Captura rápida
          </button>
        </section>
      )}

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-box">
          <div className="stat-value" style={{ color: 'var(--warning)' }}>
            {stats.streak} 🔥
          </div>
          <div className="stat-label">Dias seguidos</div>
        </div>
        <div className="stat-box">
          <div className="stat-value" style={{ color: language.accentColor }}>
            {dueCount}
          </div>
          <div className="stat-label">Pra revisar</div>
        </div>
        <div className="stat-box">
          <div className="stat-value" style={{ color: 'var(--success)' }}>
            {grammarMastered}/{grammarTotal}
          </div>
          <div className="stat-label">Gramática</div>
        </div>
      </div>

      {/* Meta diária */}
      <div className="card">
        <div className="row-between" style={{ marginBottom: 8 }}>
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 800 }}>Progresso de hoje</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              {goalProgress >= 100
                ? 'Meta batida! Mandou bem demais.'
                : `Faltam ${Math.max(
                    notifications.dailyGoal - stats.reviewedToday,
                    0
                  )} revisões para bater sua meta.`}
            </div>
          </div>
          <span className="badge badge-accent">{goalProgress}%</span>
        </div>
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${goalProgress}%`, background: language.accentColor }}
          />
        </div>
      </div>

      {/* Fluxo do App Companheiro */}
      <div className="section-header" style={{ marginTop: 2 }}>
        <div>
          <h2 className="section-title">Seu companheiro de rua</h2>
          <p className="section-subtitle">
            Estude o tópico, assista fora e anote em segundos
          </p>
        </div>
      </div>

      <div className="modes-grid">
        <button
          className="mode-card"
          onClick={() => onNavigate('grammar')}
        >
          <div
            className="mode-icon"
            style={{ background: '#E0F2FE', color: '#0284C7' }}
          >
            <BookOpen size={20} />
          </div>
          <div className="mode-title">Gramática ↔ Mídia</div>
          <div className="mode-desc">
            {grammarTotal} tópicos com links externos
          </div>
        </button>

        <button className="mode-card" onClick={onStartReview}>
          <div
            className="mode-icon"
            style={{ background: language.accentSoft, color: language.accentColor }}
          >
            <Layers size={20} />
          </div>
          <div className="mode-title">Revisar Cards</div>
          <div className="mode-desc">
            {flashcards.length} cards • {dueCount} pendentes
          </div>
        </button>

        <button className="mode-card" onClick={onOpenInbox}>
          <div
            className="mode-icon"
            style={{ background: '#FEF3C7', color: '#D97706' }}
          >
            <Inbox size={20} />
          </div>
          <div className="mode-title">Inbox</div>
          <div className="mode-desc">
            {inboxCount === 0
              ? 'Tudo organizado!'
              : `${inboxCount} para organizar`}
          </div>
        </button>

        <button className="mode-card" onClick={onOpenQuickCapture}>
          <div
            className="mode-icon"
            style={{ background: '#DCFCE7', color: '#16A34A' }}
          >
            <Plus size={20} />
          </div>
          <div className="mode-title">Captura rápida</div>
          <div className="mode-desc">
            Anote uma expressão agora
          </div>
        </button>
      </div>

      {/* Roadmap + PDF */}
      <div className="row-gap">
        <button
          className="btn btn-outline btn-sm"
          style={{ flex: 1 }}
          onClick={onOpenRoadmap}
        >
          <Map size={15} /> Roadmap de estudo
        </button>
        <button
          className="btn btn-outline btn-sm"
          style={{ flex: 1 }}
          onClick={onExportPdf}
        >
          <Printer size={15} /> Baixar PDF
        </button>
      </div>

      {/* Lembrete */}
      <button
        className="card"
        style={{
          textAlign: 'left',
          border: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
        onClick={() => onNavigate('settings')}
      >
        <div className="row-gap">
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 12,
              background: notifications.enabled ? 'var(--success-soft)' : 'var(--surface-muted)',
              color: notifications.enabled ? 'var(--success)' : 'var(--text-muted)',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <Bell size={18} />
          </div>
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 800 }}>
              {notifications.enabled
                ? `Lembrete ativo às ${notifications.time}`
                : 'Ativar lembretes diários'}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              {notifications.enabled
                ? 'Toque para ajustar horário ou testar notificação'
                : 'Receba notificações PWA para manter a sequência'}
            </div>
          </div>
        </div>
        <span className="badge badge-muted">Ajustar</span>
      </button>
    </div>
  );
};
