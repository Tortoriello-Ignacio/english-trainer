// listeningData.js — ejercicios de listening (B2–C1) leídos con speechSynthesis.
export const LISTENING_EXERCISES = [
  {
    id: 'urban',
    title: 'Lecture — Urbanisation and housing',
    level: 'C1 · Academic',
    rate: 1,
    text:
      "Good morning everyone. Today I want to examine one of the defining challenges of contemporary urban policy: affordable housing. Over the past two decades, housing costs in major cities have risen roughly twice as fast as average wages, and this gap has profound social consequences. Young professionals increasingly delay home ownership, while lower-income families are pushed towards the urban periphery, far from employment opportunities. Some economists argue that the core problem is restrictive planning regulation, which limits the supply of new dwellings. Others emphasise speculative investment, where properties are purchased as financial assets rather than homes. What is clear is that no single measure will resolve the issue; effective responses combine increased construction, targeted subsidies, and stronger tenant protections.",
    questions: [
      {
        q: 'According to the speaker, how have housing costs changed relative to wages?',
        options: [
          'They have grown at about twice the pace of wages',
          'They have matched wage growth closely',
          'They have fallen behind wage growth',
          'They have remained stable for two decades',
        ],
        answer: 0,
      },
      {
        q: 'What consequence does the speaker mention for lower-income families?',
        options: [
          'They receive priority access to subsidies',
          'They are displaced towards the edges of cities',
          'They increasingly buy properties as investments',
          'They benefit from stronger tenant protections',
        ],
        answer: 1,
      },
      {
        q: 'What is the speaker’s overall conclusion?',
        options: [
          'Planning regulation alone explains the crisis',
          'Speculative investment should be banned',
          'A combination of measures is required',
          'The problem will resolve itself over time',
        ],
        answer: 2,
      },
    ],
  },
  {
    id: 'enrolment',
    title: 'Conversation — University enrolment office',
    level: 'B2 · Section 1 style',
    rate: 1,
    text:
      "Good afternoon, enrolment office, how can I help you? — Hi, I'm calling about the postgraduate diploma in data analytics. I'd like to know whether applications are still open. — They are, but only until the thirty-first of August, and I should mention that places are limited this year. — I see. And could you tell me about the entry requirements? — Certainly. You need an undergraduate degree in any quantitative field, plus evidence of English proficiency; we accept IELTS with an overall band of six point five, with no component below six. — That's helpful. Is the course available part-time? — Yes, the part-time route takes two years instead of one, and tuition can be paid in four instalments. — Perfect, I'll submit my application this week then.",
    questions: [
      {
        q: 'When do applications close?',
        options: ['At the end of July', 'On 31 August', 'On 13 August', 'No deadline is mentioned'],
        answer: 1,
      },
      {
        q: 'What IELTS score is required overall?',
        options: ['6.0 overall', '7.0 overall', '6.5 overall with no component below 6', '6.5 in every component'],
        answer: 2,
      },
      {
        q: 'How long does the part-time route take?',
        options: ['One year', 'Eighteen months', 'Two years', 'Four years'],
        answer: 2,
      },
    ],
  },
  {
    id: 'remote',
    title: 'Talk — The future of remote work',
    level: 'B2/C1 · Monologue',
    rate: 1,
    text:
      "When companies first shifted to remote work, many managers predicted a collapse in productivity. In fact, most large-scale studies found the opposite: output either held steady or improved modestly, largely because employees reclaimed commuting time. However, the picture is more nuanced than headlines suggest. Collaboration on complex, creative tasks appears to suffer when teams never meet in person, and junior staff report fewer informal learning opportunities. This is why the hybrid model has become dominant: it attempts to preserve the flexibility employees now expect, while protecting the mentoring and spontaneous exchange that offices provide. The firms that struggle are those that treat hybrid work as an afterthought rather than deliberately redesigning how meetings, feedback and onboarding actually happen.",
    questions: [
      {
        q: 'What did most large-scale studies find about remote productivity?',
        options: [
          'It collapsed as managers predicted',
          'It stayed stable or improved slightly',
          'It improved dramatically in all sectors',
          'It could not be measured reliably',
        ],
        answer: 1,
      },
      {
        q: 'Which group is said to lose informal learning opportunities?',
        options: ['Senior managers', 'Creative teams', 'Junior staff', 'Remote-first companies'],
        answer: 2,
      },
      {
        q: 'According to the speaker, which firms struggle with hybrid work?',
        options: [
          'Those that redesign onboarding deliberately',
          'Those that treat it as an afterthought',
          'Those that abandon offices entirely',
          'Those that ban remote work',
        ],
        answer: 1,
      },
    ],
  },
];

// Frases para Flashvoice: escuchar y transcribir en tiempo real.
export const FLASHVOICE_SENTENCES = [
  'The committee reached a unanimous decision after lengthy negotiations.',
  'Despite the economic downturn, consumer confidence remained surprisingly resilient.',
  'Researchers emphasised the need for further evidence before drawing conclusions.',
  'The government pledged substantial investment in renewable energy infrastructure.',
  'Housing affordability has deteriorated significantly over the past decade.',
  'She acknowledged that the initial findings were somewhat inconclusive.',
  'The merger is expected to strengthen their position in emerging markets.',
  'Urban planners advocate prioritising public transport over private vehicles.',
  'A considerable proportion of graduates pursue careers unrelated to their degrees.',
  'The initiative aims to mitigate the environmental impact of manufacturing.',
  'Preliminary results suggest the treatment is both safe and effective.',
  'Global supply chains proved remarkably vulnerable to unexpected disruptions.',
];
