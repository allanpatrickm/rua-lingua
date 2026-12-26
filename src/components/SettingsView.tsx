import React, { useState } from 'react';
import {
  Bell,
  Check,
  Download,
  Globe,
  Moon,
  Plus,
  Printer,
  Send,
  Smartphone,
  Sun,
  Upload,
} from 'lucide-react';
import type { LanguageConfig, NotificationSettings } from '../types';
import {
  getNotificationPermission,
  requestNotificationPermission,
  sendLocalNotification,
} from '../utils/notifications';

interface SettingsViewProps {
  languages: LanguageConfig[];
  activeLanguageId: string;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  notifications: NotificationSettings;
  canInstallPwa: boolean;
  onInstallPwa: () => void;
  onToggleLanguage: (id: string) => void;
  onSelectLanguage: (id: string) => void;
  onAddCustomLanguage: (lang: Omit<LanguageConfig, 'enabled' | 'isCustom'>) => void;
  onUpdateNotifications: (settings: NotificationSettings) => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void;
  onExportPdf: () => void;
  onToast: (msg: string) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  languages,
  activeLanguageId,
  theme,
  onToggleTheme,
  notifications,
  canInstallPwa,
  onInstallPwa,
  onToggleLanguage,
  onSelectLanguage,
  onAddCustomLanguage,
  onUpdateNotifications,
  onExportBackup,
  onImportBackup,
  onExportPdf,
  onToast,
}) => {
  const [permission, setPermission] = useState(getNotificationPermission());
  const [showAddLang, setShowAddLang] = useState(false);
  const [langName, setLangName] = useState('');
  const [langNative, setLangNative] = useState('');
  const [langFlag, setLangFlag] = useState('🌍');
  const [langVoice, setLangVoice] = useState('pt-PT');

  const handleEnableNotifications = async () => {
    const res = await requestNotificationPermission();
    setPermission(res);
    if (res === 'granted') {
      onUpdateNotifications({ ...notifications, enabled: true });
      await sendLocalNotification(
        'RuaLíngua ativado! 🔥',
        'Vamos te lembrar todo dia de praticar expressões da rua.'
      );
      onToast('Notificações ativadas!');
    } else if (res === 'denied') {
      onToast('Permissão bloqueada nas configurações do navegador.');
    } else {
      onToast('Este navegador não suporta notificações.');
    }
  };

  const handleTestNotification = async () => {
    if (permission !== 'granted') {
      await handleEnableNotifications();
      return;
    }
    const ok = await sendLocalNotification(
      'Hora de falar como um local! 🗣️',
      'Revise 5 flashcards rápidos de rua agora para manter sua sequência.'
    );
    onToast(ok ? 'Notificação de teste enviada!' : 'Não foi possível enviar.');
  };

  const handleAddLang = (e: React.FormEvent) => {
    e.preventDefault();
    if (!langName.trim()) return;
    onAddCustomLanguage({
      id: langVoice.trim() || langName.toLowerCase().replace(/\s+/g, '-'),
      name: langName.trim(),
      nativeName: langNative.trim() || langName.trim(),
      region: 'Personalizado',
      flag: langFlag.trim() || '🌍',
      voiceCode: langVoice.trim() || 'en-US',
      accentColor: '#7C3AED',
      accentSoft: '#F5F3FF',
      description: 'Idioma adicionado por você — crie categorias e cards livres.',
    });
    setLangName('');
    setLangNative('');
    setLangFlag('🌍');
    setShowAddLang(false);
    onToast('Novo idioma adicionado!');
  };

  return (
    <div className="stack-md">
      <div>
        <h2 className="section-title">Ajustes & Idiomas</h2>
        <p className="section-subtitle">
          Configure notificações PWA, expanda idiomas e salve backup.
        </p>
      </div>

      {/* Aparência */}
      <div className="card row-between">
        <div className="row-gap">
          {theme === 'dark' ? (
            <Moon size={18} style={{ color: 'var(--accent)' }} />
          ) : (
            <Sun size={18} style={{ color: 'var(--warning)' }} />
          )}
          <div>
            <h3 style={{ margin: 0, fontSize: 15 }}>Aparência</h3>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              {theme === 'dark' ? 'Modo escuro ativado' : 'Modo claro ativado'}
            </div>
          </div>
        </div>
        <button className="btn btn-outline btn-sm" onClick={onToggleTheme}>
          {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}{' '}
          {theme === 'dark' ? 'Usar claro' : 'Usar escuro'}
        </button>
      </div>

      {/* Notificações */}
      <div className="card stack-sm">
        <div className="row-between">
          <div className="row-gap">
            <Bell size={18} style={{ color: 'var(--accent)' }} />
            <h3 style={{ margin: 0, fontSize: 15 }}>Notificações de Estudo</h3>
          </div>
          <span
            className={`badge ${
              permission === 'granted' && notifications.enabled
                ? 'badge-success'
                : 'badge-muted'
            }`}
          >
            {permission === 'granted' && notifications.enabled
              ? 'Ativas'
              : permission === 'denied'
              ? 'Bloqueadas'
              : 'Inativas'}
          </span>
        </div>

        <p style={{ margin: 0, fontSize: 12.5, color: 'var(--text-secondary)' }}>
          Receba lembretes diários no celular enquanto o app estiver instalado como PWA
          ou aberto no navegador.
        </p>

        <div className="row-gap" style={{ marginTop: 4 }}>
          <div className="field" style={{ flex: 1, marginBottom: 0 }}>
            <label>Horário diário</label>
            <input
              type="time"
              className="input"
              value={notifications.time}
              onChange={(e) =>
                onUpdateNotifications({ ...notifications, time: e.target.value })
              }
            />
          </div>
          <div className="field" style={{ flex: 1, marginBottom: 0 }}>
            <label>Meta (cards/dia)</label>
            <input
              type="number"
              min={1}
              max={100}
              className="input"
              value={notifications.dailyGoal}
              onChange={(e) =>
                onUpdateNotifications({
                  ...notifications,
                  dailyGoal: Math.max(1, Number(e.target.value) || 5),
                })
              }
            />
          </div>
        </div>

        <div className="row-gap" style={{ marginTop: 6 }}>
          {permission === 'granted' && notifications.enabled ? (
            <button
              className="btn btn-secondary btn-sm"
              style={{ flex: 1 }}
              onClick={() =>
                onUpdateNotifications({ ...notifications, enabled: false })
              }
            >
              Pausar lembretes
            </button>
          ) : (
            <button
              className="btn btn-primary btn-sm"
              style={{ flex: 1 }}
              onClick={handleEnableNotifications}
            >
              <Bell size={14} /> Ativar notificações
            </button>
          )}
          <button
            className="btn btn-outline btn-sm"
            onClick={handleTestNotification}
          >
            <Send size={14} /> Testar
          </button>
        </div>
      </div>

      {/* PWA Install */}
      <div className="card stack-sm">
        <div className="row-gap">
          <Smartphone size={18} style={{ color: 'var(--accent)' }} />
          <h3 style={{ margin: 0, fontSize: 15 }}>Aplicativo Mobile (PWA)</h3>
        </div>
        <p style={{ margin: 0, fontSize: 12.5, color: 'var(--text-secondary)' }}>
          Instale na tela inicial do celular para estudar em tela cheia e com cache
          offline. No iPhone (Safari): toque em <strong>Compartilhar → Adicionar à Tela de Início</strong>.
        </p>
        {canInstallPwa && (
          <button className="btn btn-primary btn-sm" onClick={onInstallPwa}>
            <Download size={14} /> Instalar agora
          </button>
        )}
      </div>

      {/* Idiomas Extensíveis */}
      <div className="card stack-sm">
        <div className="row-between">
          <div className="row-gap">
            <Globe size={18} style={{ color: 'var(--accent)' }} />
            <h3 style={{ margin: 0, fontSize: 15 }}>Idiomas da plataforma</h3>
          </div>
          <button
            className="btn btn-outline btn-sm"
            onClick={() => setShowAddLang((v) => !v)}
          >
            <Plus size={14} /> Novo
          </button>
        </div>

        {showAddLang && (
          <form
            onSubmit={handleAddLang}
            style={{
              background: 'var(--surface-muted)',
              padding: 12,
              borderRadius: 12,
              marginTop: 4,
            }}
          >
            <div className="field">
              <label>Nome do idioma</label>
              <input
                className="input"
                placeholder="Ex: Catalão, Coreano, Inglês Britânico"
                value={langName}
                onChange={(e) => setLangName(e.target.value)}
                required
              />
            </div>
            <div className="row-gap">
              <div className="field" style={{ width: 78 }}>
                <label>Bandeira</label>
                <input
                  className="input"
                  value={langFlag}
                  onChange={(e) => setLangFlag(e.target.value)}
                />
              </div>
              <div className="field" style={{ flex: 1 }}>
                <label>Código de voz (TTS)</label>
                <input
                  className="input"
                  placeholder="fr-FR, pt-PT, ko-KR"
                  value={langVoice}
                  onChange={(e) => setLangVoice(e.target.value)}
                />
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-sm btn-block">
              Adicionar idioma
            </button>
          </form>
        )}

        <div className="stack-sm">
          {languages.map((lang) => {
            const isActive = lang.id === activeLanguageId;
            return (
              <div
                key={lang.id}
                className="highlight-item"
                style={{
                  alignItems: 'center',
                  borderColor: isActive ? lang.accentColor : undefined,
                }}
              >
                <div
                  style={{ flex: 1, cursor: lang.enabled ? 'pointer' : 'default' }}
                  onClick={() => lang.enabled && onSelectLanguage(lang.id)}
                >
                  <div style={{ fontWeight: 800, fontSize: 14 }}>
                    {lang.flag} {lang.name}{' '}
                    {isActive && (
                      <span className="badge badge-accent" style={{ marginLeft: 4 }}>
                        <Check size={10} /> ativo
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                    {lang.region} • Voz: {lang.voiceCode}
                  </div>
                </div>
                <button
                  className={`btn btn-sm ${lang.enabled ? 'btn-secondary' : 'btn-outline'}`}
                  onClick={() => onToggleLanguage(lang.id)}
                  disabled={lang.enabled && languages.filter((l) => l.enabled).length === 1}
                >
                  {lang.enabled ? 'Ativado' : 'Ativar'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Backup */}
      <div className="card stack-sm">
        <h3 style={{ margin: 0, fontSize: 15 }}>Backup dos seus dados</h3>
        <p style={{ margin: 0, fontSize: 12.5, color: 'var(--text-secondary)' }}>
          Seus flashcards, categorias e conteúdos ficam salvos offline neste aparelho.
          Exporte um arquivo JSON quando quiser transferir.
        </p>
        <div className="row-gap">
          <button
            className="btn btn-outline btn-sm"
            style={{ flex: 1 }}
            onClick={onExportBackup}
          >
            <Download size={14} /> Exportar JSON
          </button>
          <label
            className="btn btn-outline btn-sm"
            style={{ flex: 1, cursor: 'pointer' }}
          >
            <Upload size={14} /> Importar JSON
            <input
              type="file"
              accept="application/json"
              style={{ display: 'none' }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onImportBackup(file);
                e.target.value = '';
              }}
            />
          </label>
        </div>
        <button
          className="btn btn-primary btn-sm btn-block"
          style={{ marginTop: 4 }}
          onClick={onExportPdf}
        >
          <Printer size={14} /> Baixar PDF do conteúdo (para imprimir)
        </button>
      </div>
    </div>
  );
};
