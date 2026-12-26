import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Printer,
} from 'lucide-react';
import type { LanguageConfig } from '../types';
import type { RoadmapStage } from '../data/roadmapData';

interface RoadmapViewProps {
  language: LanguageConfig;
  stages: RoadmapStage[];
  checkedIds: string[];
  onToggleItem: (itemId: string) => void;
  onOpenGrammarTopic: (topicId: string) => void;
  onExportPdf: () => void;
  onBack: () => void;
}

export const RoadmapView: React.FC<RoadmapViewProps> = ({
  language,
  stages,
  checkedIds,
  onToggleItem,
  onOpenGrammarTopic,
  onExportPdf,
  onBack,
}) => {
  const allItems = stages.flatMap((s) => s.items);
  const doneCount = allItems.filter((i) => checkedIds.includes(i.id)).length;
  const pct =
    allItems.length > 0 ? Math.round((doneCount / allItems.length) * 100) : 0;

  return (
    <div className="stack-md">
      <div className="row-between">
        <button className="btn btn-secondary btn-sm" onClick={onBack}>
          <ArrowLeft size={15} /> Voltar
        </button>
        <button className="btn btn-primary btn-sm" onClick={onExportPdf}>
          <Printer size={14} /> Baixar PDF
        </button>
      </div>

      <div
        className="hero-card"
        style={{
          background: `linear-gradient(135deg, ${language.accentColor} 0%, #111827 100%)`,
        }}
      >
        <div className="hero-eyebrow">
          {language.flag} {language.name} • Trilha de Fluência
        </div>
        <h2 style={{ margin: '0 0 6px', fontSize: 22 }}>
          Roadmap do que você precisa saber
        </h2>
        <p style={{ margin: '0 0 12px', fontSize: 13, opacity: 0.88 }}>
          Siga na ordem das etapas para sair da sobrevivência na rua até entender
          talk shows, músicas e conversas rápidas.
        </p>
        <div className="row-between" style={{ marginBottom: 6, fontSize: 12 }}>
          <strong>
            {doneCount} de {allItems.length} passos concluídos
          </strong>
          <strong>{pct}%</strong>
        </div>
        <div
          className="progress-track"
          style={{ background: 'rgba(255,255,255,0.22)' }}
        >
          <div
            className="progress-fill"
            style={{ width: `${pct}%`, background: '#fff' }}
          />
        </div>
      </div>

      <div className="stack-md">
        {stages.map((stage) => {
          const stageDone = stage.items.filter((i) =>
            checkedIds.includes(i.id)
          ).length;
          return (
            <div key={stage.id} className="card stack-sm">
              <div className="row-between" style={{ alignItems: 'flex-start' }}>
                <div>
                  <div className="row-gap" style={{ gap: 6, marginBottom: 4 }}>
                    <span className="badge badge-accent">
                      Etapa {stage.stageNumber}
                    </span>
                    <span className="badge badge-muted">{stage.timeframe}</span>
                  </div>
                  <h3 style={{ margin: 0, fontSize: 16 }}>{stage.title}</h3>
                  <p
                    style={{
                      margin: '2px 0 0',
                      fontSize: 12.5,
                      color: 'var(--text-muted)',
                    }}
                  >
                    {stage.goal}
                  </p>
                </div>
                <span
                  className={`badge ${
                    stageDone === stage.items.length
                      ? 'badge-success'
                      : 'badge-muted'
                  }`}
                >
                  {stageDone}/{stage.items.length}
                </span>
              </div>

              <div className="stack-sm" style={{ marginTop: 4 }}>
                {stage.items.map((item) => {
                  const checked = checkedIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className="highlight-item"
                      style={{
                        alignItems: 'flex-start',
                        borderColor: checked
                          ? 'var(--success)'
                          : 'var(--border)',
                        cursor: 'pointer',
                      }}
                      onClick={() => onToggleItem(item.id)}
                    >
                      <div
                        style={{
                          color: checked
                            ? 'var(--success)'
                            : 'var(--text-muted)',
                          marginTop: 2,
                          flexShrink: 0,
                        }}
                      >
                        {checked ? (
                          <CheckCircle2 size={18} />
                        ) : (
                          <Circle size={18} />
                        )}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div
                          style={{
                            fontWeight: 700,
                            fontSize: 13.5,
                            textDecoration: checked ? 'line-through' : 'none',
                            opacity: checked ? 0.72 : 1,
                          }}
                        >
                          {item.label}
                        </div>
                        <div
                          style={{
                            fontSize: 12,
                            color: 'var(--text-secondary)',
                            marginTop: 2,
                          }}
                        >
                          {item.detail}
                        </div>
                        {item.grammarTopicId && (
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            style={{
                              marginTop: 8,
                              padding: '4px 9px',
                              fontSize: 11.5,
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenGrammarTopic(item.grammarTopicId!);
                            }}
                          >
                            Ver tópico <ArrowRight size={12} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom PDF CTA */}
      <div className="card stack-sm" style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 14, fontWeight: 800 }}>
          Gosta de estudar no papel?
        </div>
        <p style={{ margin: 0, fontSize: 12.5, color: 'var(--text-secondary)' }}>
          Baixe uma apostila completa em PDF com este Roadmap, todos os tópicos
          de Gramática e seus Flashcards em grade pronta para recortar.
        </p>
        <button className="btn btn-primary btn-block" onClick={onExportPdf}>
          <Printer size={16} /> Baixar PDF do conteúdo (imprimir)
        </button>
      </div>
    </div>
  );
};
