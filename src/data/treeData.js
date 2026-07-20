// treeData.js — jerarquía del skill tree (flujo horizontal, raíz: Study Core).
// Los nodos administrativos (User & Platform, Study Resources, etc.) quedan
// excluidos del árbol principal por requerimiento.
//
// Cada nodo: { id, label, icon, desc?, view?, tense?, children? }
// - view: sección de la app que abre el botón "Abrir sección" de la tarjeta.
// - tense: ficha { structure, use, example } mostrada en la tarjeta del nodo.

export const TREE_ROOT = {
  id: 'root',
  label: 'Study Core',
  icon: 'target',
  desc: 'Núcleo de entrenamiento IELTS Band 6–8. Seleccioná un nodo para iluminar tu camino de progreso y explorá el mapa con zoom y arrastre.',
  children: [
    {
      id: 'writing',
      label: 'Writing',
      icon: 'pencil',
      view: 'writing',
      desc: 'Producción de textos académicos con análisis del IA Coach: cohesión, léxico, estructura y band estimada.',
      children: [
        {
          id: 'w-t1',
          label: 'Task 1 · Report',
          icon: 'chart',
          view: 'writing',
          desc: 'Informes de 150+ palabras: seleccionar tendencias clave, comparar datos y escribir un overview sólido en 20 minutos.',
          children: [
            { id: 'w-t1-line', label: 'Line graphs', icon: 'chart', view: 'writing', desc: 'Describir tendencias temporales: rose steadily, peaked at, declined markedly, levelled off.' },
            { id: 'w-t1-pie', label: 'Pie charts', icon: 'chart', view: 'writing', desc: 'Comparar proporciones: accounts for a third, the largest share, twice as much as.' },
            { id: 'w-t1-process', label: 'Process diagrams', icon: 'refresh', view: 'writing', desc: 'Voz pasiva y secuenciadores: initially, subsequently, at the final stage the glass is melted.' },
            { id: 'w-t1-table', label: 'Tables', icon: 'grid', view: 'writing', desc: 'Seleccionar extremos y agrupar cifras: el examinador evalúa selección, no exhaustividad.' },
          ],
        },
        {
          id: 'w-t2',
          label: 'Task 2 · Essay',
          icon: 'note',
          view: 'writing',
          desc: 'Ensayos de 250+ palabras en 40 minutos: tesis clara, párrafos desarrollados y conclusión sostenida.',
          children: [
            { id: 'w-t2-opinion', label: 'Opinion essay', icon: 'message', view: 'writing', desc: 'To what extent do you agree: posición definida desde la intro y concesión de C1 (while it is true that...).' },
            { id: 'w-t2-discuss', label: 'Discuss both views', icon: 'users', view: 'writing', desc: 'Un párrafo por postura con ejemplo concreto, y tu opinión explícita en la conclusión.' },
            { id: 'w-t2-problem', label: 'Problem / Solution', icon: 'zap', view: 'writing', desc: 'Causas encadenadas (stems from, is driven by) y soluciones con agentes claros (authorities should...).' },
            { id: 'w-t2-advantages', label: 'Advantages / Disadvantages', icon: 'sliders', view: 'writing', desc: 'Juicio de balance: dejá claro qué lado pesa más y por qué (the benefits outweigh the drawbacks).' },
          ],
        },
        { id: 'w-coach', label: 'IA Coach', icon: 'zap', view: 'writing', desc: 'Análisis inmediato de tu texto: extensión, párrafos, conectores, léxico académico, variedad y band estimada.' },
      ],
    },
    {
      id: 'listening',
      label: 'Listening',
      icon: 'volume',
      view: 'listening',
      desc: 'Práctica auditiva con audio sintetizado en tres velocidades, preguntas de comprensión y transcripción.',
      children: [
        { id: 'ls-conv', label: 'Conversación · Section 1', icon: 'message', view: 'listening', desc: 'Diálogo estilo Section 1: fechas, requisitos y datos puntuales (enrolment office).' },
        { id: 'ls-lecture', label: 'Lecture académica', icon: 'book', view: 'listening', desc: 'Exposición C1 sobre urbanización y vivienda: ideas principales, matices y conclusión del speaker.' },
        { id: 'ls-mono', label: 'Monólogo B2/C1', icon: 'volume', view: 'listening', desc: 'Charla sobre trabajo remoto: identificar hallazgos, grupos afectados y la postura del hablante.' },
      ],
    },
    {
      id: 'reading',
      label: 'Reading',
      icon: 'book',
      desc: 'Comprensión lectora académica: estrategias para los 40 ítems del paper de Reading en 60 minutos.',
      children: [
        { id: 'rd-skim', label: 'Skimming & scanning', icon: 'search', desc: 'Leer para la idea global (skimming) y barrer el texto buscando datos puntuales (scanning): la base para administrar el tiempo.' },
        { id: 'rd-tfng', label: 'True / False / Not Given', icon: 'check', desc: 'Distinguir entre contradicción (False) y ausencia de información (Not Given), el error más común en Band 6.' },
        { id: 'rd-headings', label: 'Matching headings', icon: 'layers', desc: 'Asociar títulos con párrafos identificando la idea principal, ignorando los distractores de detalle.' },
        { id: 'rd-gaps', label: 'Sentence completion', icon: 'pencil', desc: 'Completar oraciones respetando el límite de palabras y la gramática exacta del texto original.' },
      ],
    },
    {
      id: 'speaking',
      label: 'Speaking',
      icon: 'mic',
      desc: 'Producción oral en tres partes: fluidez, léxico, gramática y pronunciación evaluadas en 11–14 minutos.',
      children: [
        { id: 'sp-p1', label: 'Part 1 · Interview', icon: 'message', desc: 'Preguntas personales (trabajo, estudios, rutinas): respuestas extendidas de 2–3 oraciones, sin monosílabos.' },
        { id: 'sp-p2', label: 'Part 2 · Cue card', icon: 'note', desc: 'Monólogo de 2 minutos con 1 minuto de preparación: estructurá con pasado, presente y opinión.' },
        { id: 'sp-p3', label: 'Part 3 · Discussion', icon: 'users', desc: 'Debate abstracto vinculado a la cue card: especulación, comparación y lenguaje de opinión de C1.' },
      ],
    },
    {
      id: 'tenses',
      label: 'Tiempos',
      icon: 'clock',
      view: 'tenses',
      desc: 'Los 17 tiempos verbales del inglés organizados por eje temporal. Seleccioná una hoja para ver estructura y ejemplo.',
      children: [
        {
          id: 't-pres',
          label: 'Presente',
          icon: 'clock',
          desc: 'Hechos, rutinas, acciones en curso y pasado con relevancia presente.',
          children: [
            { id: 't-pres-simple', label: 'Present Simple', icon: 'clock', tense: { structure: 'S + verb (s/es)', use: 'Hechos generales, rutinas y situaciones permanentes.', example: 'Interest rates influence consumer spending.' } },
            { id: 't-pres-cont', label: 'Present Continuous', icon: 'clock', tense: { structure: 'S + am/is/are + -ing', use: 'Acciones en curso, tendencias actuales y planes confirmados.', example: 'Urban populations are growing at an unprecedented rate.' } },
            { id: 't-pres-perf', label: 'Present Perfect', icon: 'clock', tense: { structure: 'S + have/has + past participle', use: 'Pasado con relevancia presente, experiencias y cambios recientes.', example: 'The company has expanded into three new markets.' } },
            { id: 't-pres-perfcont', label: 'Present Perfect Continuous', icon: 'clock', tense: { structure: 'S + have/has been + -ing', use: 'Acción que empezó en el pasado y continúa; énfasis en la duración.', example: 'I have been preparing for IELTS for three months.' } },
          ],
        },
        {
          id: 't-past',
          label: 'Pasado',
          icon: 'clock',
          desc: 'Acciones terminadas, procesos interrumpidos y el pasado del pasado.',
          children: [
            { id: 't-past-simple', label: 'Past Simple', icon: 'clock', tense: { structure: 'S + verb-ed / irregular', use: 'Acciones terminadas en un momento definido del pasado.', example: 'The government introduced the reform in 2023.' } },
            { id: 't-past-cont', label: 'Past Continuous', icon: 'clock', tense: { structure: 'S + was/were + -ing', use: 'Acción en progreso en el pasado, a menudo interrumpida por otra.', example: 'The economy was recovering when the crisis struck.' } },
            { id: 't-past-perf', label: 'Past Perfect', icon: 'clock', tense: { structure: 'S + had + past participle', use: 'Acción anterior a otra acción pasada.', example: 'By 2015, the firm had already doubled its revenue.' } },
            { id: 't-past-perfcont', label: 'Past Perfect Continuous', icon: 'clock', tense: { structure: 'S + had been + -ing', use: 'Duración de una acción hasta un punto del pasado.', example: 'They had been living abroad for a decade before returning.' } },
          ],
        },
        {
          id: 't-fut',
          label: 'Futuro',
          icon: 'clock',
          desc: 'Predicciones, planes, acciones en progreso futuro y metas completadas.',
          children: [
            { id: 't-fut-simple', label: 'Future Simple (will)', icon: 'clock', tense: { structure: 'S + will + verb', use: 'Predicciones, decisiones espontáneas, promesas y ofertas.', example: 'Automation will transform the labour market.' } },
            { id: 't-fut-goingto', label: 'Future (going to)', icon: 'clock', tense: { structure: 'S + am/is/are going to + verb', use: 'Planes e intenciones decididas, y predicciones con evidencia presente.', example: 'The council is going to expand the metro network.' } },
            { id: 't-fut-cont', label: 'Future Continuous', icon: 'clock', tense: { structure: 'S + will be + -ing', use: 'Acción en progreso en un momento específico del futuro.', example: 'This time next month, we will be presenting the results.' } },
            { id: 't-fut-perf', label: 'Future Perfect', icon: 'clock', tense: { structure: 'S + will have + past participle', use: 'Acción completada antes de un punto futuro.', example: 'By 2030, the city will have doubled its metro network.' } },
            { id: 't-fut-perfcont', label: 'Future Perfect Continuous', icon: 'clock', tense: { structure: 'S + will have been + -ing', use: 'Duración de una acción hasta un punto futuro.', example: 'In June, I will have been studying English for two years.' } },
          ],
        },
        {
          id: 't-cond',
          label: 'Condicional',
          icon: 'clock',
          desc: 'Hipótesis, resultados imaginados y arrepentimientos del pasado.',
          children: [
            { id: 't-cond-simple', label: 'Conditional Simple', icon: 'clock', tense: { structure: 'S + would + verb', use: 'Hipótesis presentes o futuras y cortesía formal.', example: 'A universal subsidy would be prohibitively expensive.' } },
            { id: 't-cond-cont', label: 'Conditional Continuous', icon: 'clock', tense: { structure: 'S + would be + -ing', use: 'Acción hipotética en progreso.', example: 'Without the delay, we would be launching the product now.' } },
            { id: 't-cond-perf', label: 'Conditional Perfect', icon: 'clock', tense: { structure: 'S + would have + past participle', use: 'Resultado imaginado de un pasado que no ocurrió (3er condicional).', example: 'If we had planned better, we would have avoided the delay.' } },
            { id: 't-cond-perfcont', label: 'Conditional Perfect Continuous', icon: 'clock', tense: { structure: 'S + would have been + -ing', use: 'Duración hipotética de una acción pasada no realizada.', example: 'She would have been managing the team for a decade by now.' } },
          ],
        },
      ],
    },
    {
      id: 'practice',
      label: 'Práctica',
      icon: 'zap',
      view: 'practice',
      desc: 'Rondas cortas con corrección inmediata para mantener el ritmo diario.',
      children: [
        { id: 'pr-rapid', label: 'Ronda rápida', icon: 'zap', view: 'practice', desc: '5 preguntas aleatorias de gramática, vocabulario y use of English con feedback al instante.' },
        { id: 'pr-grammar', label: 'Gramática exprés', icon: 'note', view: 'practice', desc: 'Condicionales, inversión, pasiva y subjuntivo en formato de ráfaga.' },
        { id: 'pr-vocab', label: 'Vocabulario exprés', icon: 'book', view: 'practice', desc: 'Colocaciones Band 7+ y precisión de matiz contra parónimos.' },
      ],
    },
    {
      id: 'exam',
      label: 'Examen',
      icon: 'exam',
      view: 'exam',
      desc: 'Simulacros cronometrados con score, revisión detallada e historial de intentos.',
      children: [
        { id: 'ex-grammar', label: 'Grammar B2/C1', icon: 'exam', view: 'exam', desc: '12 preguntas de tiempos, condicionales, pasiva e inversión en 10 minutos.' },
        { id: 'ex-vocab', label: 'Vocabulary Band 7+', icon: 'book', view: 'exam', desc: '10 preguntas de léxico académico, colocaciones y matiz en 8 minutos.' },
        { id: 'ex-useof', label: 'Use of English C1', icon: 'note', view: 'exam', desc: '10 preguntas de reformulación, conectores y estructuras formales en 8 minutos.' },
      ],
    },
  ],
};
