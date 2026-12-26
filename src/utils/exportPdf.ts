import type {
  Category,
  Flashcard,
  GrammarTopic,
  LanguageConfig,
} from '../types';
import type { RoadmapStage } from '../data/roadmapData';

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function exportStudyPdf(params: {
  language: LanguageConfig;
  roadmap: RoadmapStage[];
  checkedRoadmapIds: string[];
  grammarTopics: GrammarTopic[];
  categories: Category[];
  flashcards: Flashcard[];
}): boolean {
  const {
    language,
    roadmap,
    checkedRoadmapIds,
    grammarTopics,
    categories,
    flashcards,
  } = params;

  const dateStr = new Date().toLocaleDateString('pt-BR');
  const getCatName = (id: string) => {
    const c = categories.find((x) => x.id === id);
    return c ? `${c.icon} ${c.name}` : 'Geral';
  };

  const roadmapHtml = roadmap
    .map(
      (stage) => `
      <div class="stage">
        <div class="stage-head">
          <span class="stage-num">Etapa ${stage.stageNumber}</span>
          <strong>${escapeHtml(stage.title)}</strong>
          <span class="muted">(${escapeHtml(stage.timeframe)})</span>
        </div>
        <p class="stage-goal">${escapeHtml(stage.goal)}</p>
        <ul class="checklist">
          ${stage.items
            .map((item) => {
              const done = checkedRoadmapIds.includes(item.id);
              return `<li>
                <span class="box">${done ? '✓' : '&nbsp;'}</span>
                <div>
                  <strong>${escapeHtml(item.label)}</strong>
                  <div class="muted">${escapeHtml(item.detail)}</div>
                </div>
              </li>`;
            })
            .join('')}
        </ul>
      </div>`
    )
    .join('');

  const grammarHtml = grammarTopics
    .map(
      (t) => `
      <div class="topic">
        <div class="topic-head">
          <h3>${escapeHtml(t.title)}</h3>
          <span class="pill">${
            t.status === 'dominado'
              ? 'Dominado'
              : t.status === 'estudando'
              ? 'Estudando'
              : 'Não visto'
          }</span>
        </div>
        <p>${escapeHtml(t.explanation)}</p>
        ${
          t.keyPatterns.length
            ? `<div class="patterns">${t.keyPatterns
                .map((p) => `<span class="tag">${escapeHtml(p)}</span>`)
                .join('')}</div>`
            : ''
        }
        ${
          t.examples.length
            ? `<div class="examples">
                <strong>Exemplos de rua:</strong>
                ${t.examples
                  .map(
                    (e) =>
                      `<div class="ex-line"><b>${escapeHtml(e.speaker)}:</b> ${escapeHtml(
                        e.text
                      )} <span class="muted">— ${escapeHtml(e.translation)}</span></div>`
                  )
                  .join('')}
              </div>`
            : ''
        }
        ${
          t.recommendations.length
            ? `<div class="recs">
                <strong>Onde ver na prática:</strong>
                <ul>
                  ${t.recommendations
                    .map(
                      (r) =>
                        `<li><b>${escapeHtml(r.title)}</b> (${escapeHtml(
                          r.creator
                        )}) — ${escapeHtml(r.whatToNotice)}</li>`
                    )
                    .join('')}
                </ul>
              </div>`
            : ''
        }
      </div>`
    )
    .join('');

  const cardsHtml = flashcards
    .map(
      (c) => `
      <div class="fc-cut">
        <div class="fc-cat">${escapeHtml(getCatName(c.categoryId))}</div>
        <div class="fc-front">${escapeHtml(c.front)}</div>
        <div class="fc-back">${escapeHtml(c.back || '________________________')}</div>
        ${
          c.example
            ? `<div class="fc-ex">“${escapeHtml(c.example)}”</div>`
            : ''
        }
        ${
          c.note
            ? `<div class="fc-note">💡 ${escapeHtml(c.note)}</div>`
            : ''
        }
      </div>`
    )
    .join('');

  const html = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <title>RuaLíngua — ${escapeHtml(language.name)} (PDF para imprimir)</title>
  <style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;
      color: #111827;
      margin: 0;
      padding: 0;
      font-size: 11px;
      line-height: 1.4;
    }
    .header {
      border-bottom: 3px solid ${language.accentColor};
      padding-bottom: 10px;
      margin-bottom: 16px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }
    .header h1 { margin: 0; font-size: 22px; }
    .header p { margin: 3px 0 0; color: #4b5563; font-size: 11.5px; }
    .meta { text-align: right; color: #6b7280; font-size: 10.5px; }
    h2 {
      font-size: 15px;
      margin: 18px 0 10px;
      padding: 5px 9px;
      background: #f3f4f6;
      border-left: 4px solid ${language.accentColor};
    }
    .muted { color: #6b7280; font-size: 10px; }
    .stage {
      border: 1px solid #d1d5db;
      border-radius: 8px;
      padding: 10px 12px;
      margin-bottom: 10px;
      break-inside: avoid;
    }
    .stage-head { display: flex; align-items: center; gap: 8px; font-size: 12px; }
    .stage-num {
      background: ${language.accentColor};
      color: #fff;
      padding: 2px 7px;
      border-radius: 999px;
      font-size: 9.5px;
      font-weight: 700;
    }
    .stage-goal { margin: 4px 0 8px; color: #374151; }
    .checklist { list-style: none; padding: 0; margin: 0; }
    .checklist li { display: flex; gap: 8px; margin-bottom: 6px; align-items: flex-start; }
    .box {
      display: inline-grid;
      place-items: center;
      width: 14px;
      height: 14px;
      border: 1.5px solid #374151;
      border-radius: 3px;
      font-size: 10px;
      font-weight: 700;
      flex-shrink: 0;
      margin-top: 2px;
    }
    .topic {
      border: 1px solid #d1d5db;
      border-radius: 8px;
      padding: 10px 12px;
      margin-bottom: 10px;
      break-inside: avoid;
    }
    .topic-head { display: flex; justify-content: space-between; align-items: center; }
    .topic-head h3 { margin: 0; font-size: 13px; }
    .pill {
      border: 1px solid #d1d5db;
      border-radius: 999px;
      padding: 1px 8px;
      font-size: 9.5px;
      font-weight: 700;
    }
    .patterns { margin: 6px 0; display: flex; flex-wrap: wrap; gap: 5px; }
    .tag {
      background: #eef2ff;
      color: #1e1b4b;
      border: 1px solid #c7d2fe;
      border-radius: 5px;
      padding: 2px 6px;
      font-size: 9.5px;
      font-weight: 600;
    }
    .examples, .recs { margin-top: 6px; font-size: 10.5px; }
    .ex-line { margin: 2px 0; }
    .recs ul { margin: 3px 0 0; padding-left: 16px; }
    .cards-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 8px;
    }
    .fc-cut {
      border: 1px dashed #6b7280;
      border-radius: 8px;
      padding: 10px;
      break-inside: avoid;
    }
    .fc-cat { font-size: 9px; color: #6b7280; font-weight: 700; text-transform: uppercase; }
    .fc-front { font-size: 13.5px; font-weight: 800; margin: 4px 0 2px; }
    .fc-back { font-size: 11px; color: #1f2937; font-weight: 600; }
    .fc-ex { font-size: 9.5px; color: #4b5563; margin-top: 5px; font-style: italic; }
    .fc-note { font-size: 9.5px; color: #374151; margin-top: 3px; }
    .page-break { page-break-before: always; }
    .print-bar {
      background: #111827;
      color: #fff;
      padding: 10px 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 12px;
      margin-bottom: 14px;
    }
    .print-bar button {
      background: #fff;
      color: #111827;
      border: none;
      padding: 7px 14px;
      border-radius: 8px;
      font-weight: 700;
      cursor: pointer;
    }
    @media print {
      .print-bar { display: none; }
    }
  </style>
</head>
<body>
  <div class="print-bar">
    <span>Dica: no diálogo de impressão, escolha <strong>“Salvar como PDF”</strong>.</span>
    <button onclick="window.print()">Imprimir / Salvar PDF</button>
  </div>

  <div class="header">
    <div>
      <h1>${escapeHtml(language.flag)} RuaLíngua — ${escapeHtml(language.name)}</h1>
      <p>Apostila prática: Roadmap, Gramática da Rua e Flashcards recortáveis</p>
    </div>
    <div class="meta">
      Gerado em ${dateStr}<br />
      ${grammarTopics.length} tópicos • ${flashcards.length} flashcards
    </div>
  </div>

  <h2>1. Roadmap do que é preciso saber</h2>
  ${roadmapHtml}

  <div class="page-break"></div>
  <h2>2. Gramática ↔ Mídia (Guia de Rua)</h2>
  ${grammarHtml || '<p class="muted">Nenhum tópico cadastrado ainda.</p>'}

  <div class="page-break"></div>
  <h2>3. Flashcards (recorte nas linhas pontilhadas)</h2>
  <div class="cards-grid">
    ${cardsHtml || '<p class="muted">Nenhum flashcard cadastrado ainda.</p>'}
  </div>

  <script>
    window.addEventListener('load', function () {
      setTimeout(function () { window.print(); }, 350);
    });
  </script>
</body>
</html>`;

  const win = window.open('', '_blank');
  if (!win) return false;
  win.document.open();
  win.document.write(html);
  win.document.close();
  return true;
}
