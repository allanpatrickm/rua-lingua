export interface RoadmapItem {
  id: string;
  label: string;
  detail: string;
  grammarTopicId?: string;
}

export interface RoadmapStage {
  id: string;
  stageNumber: number;
  title: string;
  goal: string;
  timeframe: string;
  items: RoadmapItem[];
}

export const ROADMAPS_BY_LANGUAGE: Record<string, RoadmapStage[]> = {
  en: [
    {
      id: 'rm-en-1',
      stageNumber: 1,
      title: 'Sobrevivência na Rua',
      goal: 'Pedir café, pegar transporte e responder rápido sem travar.',
      timeframe: 'Semanas 1–3',
      items: [
        {
          id: 'rm-en-1-1',
          label: 'Dominar pedidos naturais em café e bar',
          detail: '"Can I grab...", "to go / takeaway", "It\'s on me", "For sure".',
          grammarTopicId: 'gram-en-cafe',
        },
        {
          id: 'rm-en-1-2',
          label: 'Entender contrações básicas de áudio real',
          detail: 'Reconhecer "gonna", "wanna", "gotta" e "ya" em vídeos curtos.',
          grammarTopicId: 'gram-en-contractions',
        },
        {
          id: 'rm-en-1-3',
          label: 'Criar seus primeiros 20 flashcards essenciais',
          detail: 'Revisar todo dia usando a repetição espaçada (Errei → Fácil).',
        },
      ],
    },
    {
      id: 'rm-en-2',
      stageNumber: 2,
      title: 'Conversa Natural',
      goal: 'Trocar o inglês engessado de livro pelo ritmo real entre amigos.',
      timeframe: 'Semanas 4–8',
      items: [
        {
          id: 'rm-en-2-1',
          label: 'Usar muletilhas para ganhar tempo ao falar',
          detail: '"Honestly?", "You know...", "Like...", "No worries".',
          grammarTopicId: 'gram-en-fillers',
        },
        {
          id: 'rm-en-2-2',
          label: 'Absorver os 15 phrasal verbs mais ouvidos',
          detail: '"figure out", "hang out", "sleep in", "check out", "run late".',
          grammarTopicId: 'gram-en-phrasal',
        },
        {
          id: 'rm-en-2-3',
          label: 'Praticar shadowing de 3 minutos por dia',
          detail: 'Repetir em voz alta falas curtas de entrevistas de rua.',
        },
      ],
    },
    {
      id: 'rm-en-3',
      stageNumber: 3,
      title: 'Músicas, Talk Shows & Podcasts',
      goal: 'Entender humor, referências e fala rápida sem depender só de legenda.',
      timeframe: 'Meses 2–4',
      items: [
        {
          id: 'rm-en-3-1',
          label: 'Diferenciar uso casual de tempos verbais (US vs UK)',
          detail: '"Did you eat yet?" vs "Have you eaten yet?".',
          grammarTopicId: 'gram-en-tenses',
        },
        {
          id: 'rm-en-3-2',
          label: 'Assistir a 1 entrevista de talk show por semana',
          detail: 'Anotar 3–5 expressões na Inbox via Captura Rápida.',
        },
        {
          id: 'rm-en-3-3',
          label: 'Analisar gírias em letras de músicas favoritas',
          detail: 'Focar em expressões figuradas e contrações cantadas.',
        },
      ],
    },
    {
      id: 'rm-en-4',
      stageNumber: 4,
      title: 'Fluência de Rua',
      goal: 'Reagir, brincar e improvisar com naturalidade.',
      timeframe: 'Contínuo',
      items: [
        {
          id: 'rm-en-4-1',
          label: 'Captar diferenças regionais (NYC, Londres, Austrália)',
          detail: 'Sotaques, vocabulário ("tube", "dead cheap", "mate").',
        },
        {
          id: 'rm-en-4-2',
          label: 'Revisar sua Inbox semanalmente',
          detail: 'Organizar cards por categoria e vincular ao tópico de gramática.',
        },
      ],
    },
  ],
  'es-ES': [
    {
      id: 'rm-es-1',
      stageNumber: 1,
      title: 'Sobrevivência na Espanha',
      goal: 'Pedir cañas, tapas e se virar nos bairros sem confundir sotaque.',
      timeframe: 'Semanas 1–3',
      items: [
        {
          id: 'rm-es-1-1',
          label: 'Dominar vosotros e o verbo "poner" em bares',
          detail: '"¿Qué os pongo?", "¿Me pones una caña?", "Ahora os lo traigo".',
          grammarTopicId: 'gram-es-vosotros',
        },
        {
          id: 'rm-es-1-2',
          label: 'Acostumar o ouvido com o "z/c" e ritmo espanhol',
          detail: 'Ouvir vídeos curtos de Madri e Barcelona com áudio normal.',
        },
        {
          id: 'rm-es-1-3',
          label: 'Criar seus primeiros 20 flashcards castelhanos',
          detail: 'Separar o que é típico da Espanha do espanhol latino.',
        },
      ],
    },
    {
      id: 'rm-es-2',
      stageNumber: 2,
      title: 'Conversa com Colegas',
      goal: 'Falar leve, combinar encontros e soar como alguém local.',
      timeframe: 'Semanas 4–8',
      items: [
        {
          id: 'rm-es-2-1',
          label: 'Usar os 4 verbos de rua no automático',
          detail: '"molar", "flipar", "currar" e "quedar con colegas".',
          grammarTopicId: 'gram-es-verbs',
        },
        {
          id: 'rm-es-2-2',
          label: 'Colocar muletilhas espanholas nas frases',
          detail: '"A ver...", "o sea", "bueno" e "¿vale?".',
          grammarTopicId: 'gram-es-fillers',
        },
        {
          id: 'rm-es-2-3',
          label: 'Treinar respostas rápidas com áudio',
          detail: 'Ouvir os exemplos de rua em voz alta e repetir o ritmo.',
        },
      ],
    },
    {
      id: 'rm-es-3',
      stageNumber: 3,
      title: 'Talk Shows, Rádio & Músicas',
      goal: 'Entender humor ácido, cortes rápidos e gírias jovens da Espanha.',
      timeframe: 'Meses 2–4',
      items: [
        {
          id: 'rm-es-3-1',
          label: 'Usar o Pretérito Perfecto para hoje / esta semana',
          detail: '"Hoy he ido", "Esta semana he quedado", "¿Has visto?".',
          grammarTopicId: 'gram-es-perfecto',
        },
        {
          id: 'rm-es-3-2',
          label: 'Assistir cortes de La Revuelta / El Hormiguero',
          detail: 'Capturar gírias reais usando o botão + flutuante.',
        },
        {
          id: 'rm-es-3-3',
          label: 'Explorar expressões idiomáticas espanholas',
          detail: '"Sin blanca", "no te rayes", "pasarlo pipa", "¡venga, va!".',
          grammarTopicId: 'gram-es-idioms',
        },
      ],
    },
    {
      id: 'rm-es-4',
      stageNumber: 4,
      title: 'Fluência Local',
      goal: 'Acompanhar conversas em grupo, podcasts e gírias regionais.',
      timeframe: 'Contínuo',
      items: [
        {
          id: 'rm-es-4-1',
          label: 'Reconhecer sotaques (Madri, Andaluzia, Catalunha)',
          detail: 'Entender cortes de "s" final e expressões locais.',
        },
        {
          id: 'rm-es-4-2',
          label: 'Manter a Inbox limpa e os cards revisados',
          detail: 'Revisar 10 cards por dia e exportar backup/PDF mensal.',
        },
      ],
    },
  ],
};

export function getRoadmapForLanguage(languageId: string): RoadmapStage[] {
  if (ROADMAPS_BY_LANGUAGE[languageId]) {
    return ROADMAPS_BY_LANGUAGE[languageId];
  }
  return [
    {
      id: `rm-${languageId}-1`,
      stageNumber: 1,
      title: 'Base & Sobrevivência',
      goal: 'Cumprimentos, pedidos simples e ritmo sonoro.',
      timeframe: 'Semanas 1–3',
      items: [
        {
          id: `rm-${languageId}-1-1`,
          label: 'Criar suas 3 primeiras categorias de flashcards',
          detail: 'Ex.: Rua, Café & Bar, Rotina.',
        },
        {
          id: `rm-${languageId}-1-2`,
          label: 'Adicionar 20 expressões do dia a dia',
          detail: 'Use a Captura Rápida sempre que ouvir algo novo.',
        },
      ],
    },
    {
      id: `rm-${languageId}-2`,
      stageNumber: 2,
      title: 'Conversa & Cultura',
      goal: 'Aprender com músicas, podcasts e entrevistas reais.',
      timeframe: 'Meses 1–3',
      items: [
        {
          id: `rm-${languageId}-2-1`,
          label: 'Criar seus próprios tópicos de gramática',
          detail: 'Anote apenas o que você percebe se repetir na fala real.',
        },
        {
          id: `rm-${languageId}-2-2`,
          label: 'Vincular vídeos/podcasts externos em cada tópico',
          detail: 'Marque como assistido e salve gírias direto nos cards.',
        },
      ],
    },
  ];
}
