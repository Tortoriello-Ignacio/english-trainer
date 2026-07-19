// writingPrompts.js — consignas IELTS Writing Task 1 y Task 2 (Band 6–8).
export const WRITING_PROMPTS = {
  task1: [
    {
      id: 't1-migration',
      title: 'Line graph — International migration',
      minWords: 150,
      time: 20,
      prompt:
        'The graph below shows net international migration to three European countries between 2005 and 2025. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
      guidance:
        'Estructura sugerida: overview con las dos tendencias principales, un párrafo por agrupación de datos, comparaciones con "whereas / while / in contrast". Evitá opiniones personales.',
    },
    {
      id: 't1-energy',
      title: 'Pie charts — Energy production',
      minWords: 150,
      time: 20,
      prompt:
        'The charts below compare the sources of electricity production in Argentina in 2000 and 2025. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
      guidance:
        'Usá lenguaje de cambio: "the share of renewables tripled", "reliance on fossil fuels declined markedly". Agrupá por tipo de fuente, no dato por dato.',
    },
    {
      id: 't1-process',
      title: 'Process — Recycling of glass',
      minWords: 150,
      time: 20,
      prompt:
        'The diagram below shows the process of recycling glass bottles. Summarise the information by selecting and reporting the main features.',
      guidance:
        'Usá voz pasiva ("the bottles are collected and transported...") y secuenciadores: "initially, subsequently, at the final stage". Un overview con número de etapas y resultado final.',
    },
    {
      id: 't1-table',
      title: 'Table — University enrolment',
      minWords: 150,
      time: 20,
      prompt:
        'The table below gives information about student enrolment in five academic disciplines at one university in 2015 and 2025. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
      guidance:
        'Seleccioná los extremos (mayor subida, mayor caída) y agrupá el resto. No listes todas las cifras: el examinador evalúa selección, no exhaustividad.',
    },
  ],
  task2: [
    {
      id: 't2-remote',
      title: 'Opinion — Remote work',
      minWords: 250,
      time: 40,
      prompt:
        'Some people believe that working from home benefits both employees and employers, while others argue that it weakens collaboration and career development. Discuss both views and give your own opinion.',
      guidance:
        'Estructura discuss-both-views: intro con paráfrasis + tesis, un párrafo por postura con ejemplo concreto, opinión clara sostenida en la conclusión.',
    },
    {
      id: 't2-ai-education',
      title: 'Opinion — AI in education',
      minWords: 250,
      time: 40,
      prompt:
        'Artificial intelligence tools are increasingly used by students to complete academic work. To what extent do you agree or disagree that this development benefits education?',
      guidance:
        'Definí tu posición desde la intro. Usá concesión: "While it is true that..., the evidence suggests that...". Ejemplos académicos o profesionales, no anécdotas triviales.',
    },
    {
      id: 't2-cities',
      title: 'Problem/solution — Urban congestion',
      minWords: 250,
      time: 40,
      prompt:
        'Traffic congestion in large cities is becoming increasingly severe. What are the main causes of this problem, and what measures could governments take to address it?',
      guidance:
        'Un párrafo de causas encadenadas con "stems from / is driven by", un párrafo de soluciones con agentes claros ("municipal authorities should invest in..."). No mezcles causas y soluciones.',
    },
    {
      id: 't2-globalisation',
      title: 'Advantages/disadvantages — Global culture',
      minWords: 250,
      time: 40,
      prompt:
        'International media and global brands are making cultures around the world increasingly similar. Do the advantages of this development outweigh the disadvantages?',
      guidance:
        'La pregunta pide un juicio de balance: dejá claro qué lado pesa más y por qué. Vocabulario útil: "cultural homogenisation, heritage, erosion of identity, cross-cultural exchange".',
    },
    {
      id: 't2-health',
      title: 'Opinion — Public health policy',
      minWords: 250,
      time: 40,
      prompt:
        'Some argue that governments should tax unhealthy foods to improve public health, while others believe individuals should be free to make their own dietary choices. Discuss both views and give your opinion.',
      guidance:
        'Tema clásico de política pública. Usá lenguaje cauteloso de C1: "arguably, it could be contended that, there is compelling evidence that".',
    },
    {
      id: 't2-space',
      title: 'Opinion — Public spending priorities',
      minWords: 250,
      time: 40,
      prompt:
        'Space exploration requires enormous public investment. Some people believe this money would be better spent on solving problems on Earth. To what extent do you agree or disagree?',
      guidance:
        'Evitá el ensayo genérico: elegí dos argumentos fuertes y desarrollalos en profundidad con ejemplos (investigación satelital, medicina, empleo tecnológico).',
    },
  ],
};

// Conectores que el IA Coach busca para evaluar cohesión (Band 6+ requiere rango).
export const LINKING_WORDS = [
  'however', 'moreover', 'furthermore', 'nevertheless', 'nonetheless', 'therefore',
  'consequently', 'in addition', 'in contrast', 'on the other hand', 'whereas',
  'while', 'although', 'despite', 'in spite of', 'as a result', 'for instance',
  'for example', 'in conclusion', 'to sum up', 'firstly', 'secondly', 'finally',
  'overall', 'admittedly', 'arguably', 'similarly', 'likewise', 'thus', 'hence',
];

// Léxico académico que suma en Lexical Resource.
export const ACADEMIC_WORDS = [
  'significant', 'substantial', 'considerable', 'crucial', 'fundamental', 'framework',
  'implement', 'policy', 'evidence', 'analysis', 'demonstrate', 'indicate', 'trend',
  'decline', 'increase', 'impact', 'consequence', 'benefit', 'drawback', 'perspective',
  'contemporary', 'phenomenon', 'infrastructure', 'sustainable', 'facilitate', 'mitigate',
  'exacerbate', 'outweigh', 'undermine', 'enhance', 'allocate', 'incentive',
];
