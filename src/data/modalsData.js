// modalsData.js — verbos modales: funciones, matices y ejemplos B2/C1.
export const MODALS = [
  {
    modal: 'must',
    uses: [
      { fn: 'Obligación fuerte (interna o normativa)', ex: 'All candidates must bring valid identification.' },
      { fn: 'Deducción lógica casi certera (95–100%)', ex: 'She must be exhausted after a twelve-hour shift.' },
      { fn: 'Prohibición (must not)', ex: 'You must not disclose confidential information.' },
    ],
    nuance: 'En pasado, la deducción usa "must have + participio": "They must have missed the train."',
  },
  {
    modal: 'have to',
    uses: [
      { fn: 'Obligación externa (reglas, circunstancias)', ex: 'We have to submit the report by Friday.' },
      { fn: 'Ausencia de obligación (don’t have to)', ex: 'You don’t have to attend the optional seminar.' },
    ],
    nuance: '"Must not" prohíbe; "don’t have to" solo indica que no es necesario. No son equivalentes.',
  },
  {
    modal: 'should / ought to',
    uses: [
      { fn: 'Consejo y recomendación', ex: 'You should vary your sentence structures in Writing Task 2.' },
      { fn: 'Expectativa razonable', ex: 'The results should be available by noon.' },
      { fn: 'Crítica sobre el pasado (should have)', ex: 'They should have consulted the community first.' },
    ],
    nuance: '"Ought to" es equivalente pero más formal y menos frecuente en negativas.',
  },
  {
    modal: 'can',
    uses: [
      { fn: 'Habilidad presente', ex: 'She can deliver presentations in three languages.' },
      { fn: 'Permiso informal', ex: 'You can leave once the exam has started… actually, you can’t.' },
      { fn: 'Posibilidad general', ex: 'Winters in the region can be surprisingly harsh.' },
    ],
    nuance: 'Para habilidad futura usá "will be able to", no "can".',
  },
  {
    modal: 'could',
    uses: [
      { fn: 'Habilidad pasada', ex: 'By the age of ten, he could already code in Python.' },
      { fn: 'Posibilidad presente/futura (menos segura)', ex: 'The strike could disrupt flights across Europe.' },
      { fn: 'Peticiones corteses', ex: 'Could you clarify the second requirement?' },
      { fn: 'Oportunidad perdida (could have)', ex: 'We could have avoided the delay with better planning.' },
    ],
    nuance: 'Para un logro puntual en el pasado usá "was able to / managed to", no "could".',
  },
  {
    modal: 'may',
    uses: [
      { fn: 'Posibilidad (50%)', ex: 'The central bank may raise interest rates next quarter.' },
      { fn: 'Permiso formal', ex: 'Candidates may leave the room after the first hour.' },
      { fn: 'Concesión formal', ex: 'This may be true; however, the data suggests otherwise.' },
    ],
    nuance: '"May well" intensifica la probabilidad: "It may well become the industry standard."',
  },
  {
    modal: 'might',
    uses: [
      { fn: 'Posibilidad más remota', ex: 'They might reconsider if the terms improve.' },
      { fn: 'Sugerencia tentativa', ex: 'You might want to review your thesis statement.' },
      { fn: 'Posibilidad pasada no realizada (might have)', ex: 'The outcome might have been different with more funding.' },
    ],
    nuance: 'En estilo indirecto, "may" suele convertirse en "might".',
  },
  {
    modal: 'will / would',
    uses: [
      { fn: 'Predicción y decisión (will)', ex: 'Remote work will remain a defining feature of the decade.' },
      { fn: 'Hábitos que molestan (will/would)', ex: 'He will leave his desk in a mess every single day.' },
      { fn: 'Condicionales e hipótesis (would)', ex: 'A universal subsidy would be prohibitively expensive.' },
      { fn: 'Cortesía (would)', ex: 'Would you mind confirming your availability?' },
    ],
    nuance: '"Would" también expresa hábitos pasados con verbos de acción: "Every summer we would visit our grandparents."',
  },
  {
    modal: 'shall / needn’t',
    uses: [
      { fn: 'Ofrecimientos y sugerencias (shall, 1ª persona)', ex: 'Shall we move on to the next section?' },
      { fn: 'Ausencia de necesidad (needn’t)', ex: 'You needn’t memorise every collocation; focus on the most frequent.' },
      { fn: 'Acción innecesaria realizada (needn’t have)', ex: 'You needn’t have printed the documents; everything is digital.' },
    ],
    nuance: '"Shall" en contratos expresa obligación formal: "The tenant shall maintain the property."',
  },
];
