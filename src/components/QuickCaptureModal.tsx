import React, { useEffect, useState } from 'react';
import { Inbox, Link2, Sparkles, X } from 'lucide-react';
import type { Category, GrammarTopic, LanguageConfig } from '../types';

export interface QuickCapturePrefill {
  sourceLabel?: string;
  sourceUrl?: string;
  grammarTopicId?: string;
}

interface QuickCaptureModalProps {
  open: boolean;
  language: LanguageConfig;
  categories: Category[];
  grammarTopics: GrammarTopic[];
  prefill?: QuickCapturePrefill | null;
  onClose: () => void;
  onSave: (payload: {
    front: string;
    back: string;
    categoryId: string;
    grammarTopicId?: string;
    sourceLabel?: string;
    sourceUrl?: string;
    note?: string;
  }) => void;
}

export const QuickCaptureModal: React.FC<QuickCaptureModalProps> = ({
  open,
  language,
  categories,
  grammarTopics,
  prefill,
  onClose,
  onSave,
}) => {
  const inboxCat = categories.find((c) => c.isInbox) || categories[0];

  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [grammarTopicId, setGrammarTopicId] = useState('');
  const [sourceLabel, setSourceLabel] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (open) {
      setFront('');
      setBack('');
      setNote('');
      setCategoryId(inboxCat?.id || '');
      setGrammarTopicId(prefill?.grammarTopicId || '');
      setSourceLabel(prefill?.sourceLabel || '');
      setSourceUrl(prefill?.sourceUrl || '');
    }
  }, [open, prefill, inboxCat?.id]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!front.trim()) return;
    onSave({
      front: front.trim(),
      back: back.trim(),
      categoryId: categoryId || inboxCat?.id || '',
      grammarTopicId: grammarTopicId || undefined,
      sourceLabel: sourceLabel.trim() || undefined,
      sourceUrl: sourceUrl.trim() || undefined,
      note: note.trim() || undefined,
    });
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="row-between" style={{ marginBottom: 12 }}>
          <div className="row-gap">
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 10,
                background: language.accentSoft,
                color: language.accentColor,
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <Sparkles size={16} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: 16 }}>Captura rápida</h3>
              <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                {language.flag} Anote em segundos enquanto assiste fora
              </div>
            </div>
          </div>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Expressão que você ouviu *</label>
            <input
              className="input"
              autoFocus
              placeholder={
                language.id === 'es-ES'
                  ? 'Ex: ¡No te rayes!'
                  : 'Ex: I got you / No worries'
              }
              value={front}
              onChange={(e) => setFront(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label>Significado (opcional — complete depois se quiser)</label>
            <input
              className="input"
              placeholder="Ex: Não encana! / Deixa comigo"
              value={back}
              onChange={(e) => setBack(e.target.value)}
            />
          </div>

          <div className="row-gap">
            <div className="field" style={{ flex: 1 }}>
              <label>Categoria</label>
              <select
                className="select"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.icon} {cat.name}
                    {cat.isInbox ? ' (padrão)' : ''}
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
            <label>
              <Link2 size={12} style={{ verticalAlign: 'middle' }} /> De onde veio?
              (opcional)
            </label>
            <input
              className="input"
              placeholder="Ex: La Revuelta, Hot Ones, música..."
              value={sourceLabel}
              onChange={(e) => setSourceLabel(e.target.value)}
            />
          </div>

          {sourceUrl && (
            <div
              style={{
                fontSize: 11.5,
                color: 'var(--text-muted)',
                marginTop: -6,
                marginBottom: 10,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              Link vinculado: {sourceUrl}
            </div>
          )}

          <div className="field">
            <label>Nota rápida (opcional)</label>
            <input
              className="input"
              placeholder="Contexto, sotaque ou minuto do vídeo..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block">
            <Inbox size={16} /> Salvar flashcard
          </button>
        </form>
      </div>
    </div>
  );
};
