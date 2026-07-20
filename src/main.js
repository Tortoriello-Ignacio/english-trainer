// main.js — punto de entrada de English Trainer.
// Nota: styles.css se carga vía <link> en index.html para que la app
// funcione tanto con Vite como con un servidor estático (ej: Live Server).
import { initTheme } from './modules/theme.js';
import { initNavigation, showView } from './modules/navigation.js';
import { initSkillTree } from './modules/skillTree.js';
import { initProgress } from './modules/progress.js';
import { initCalendar } from './modules/calendar.js';
import { initWriting } from './modules/writing.js';
import { initListening } from './modules/listening.js';
import { initFlashcards } from './modules/flashcards.js';
import { initFlashvoice } from './modules/flashvoice.js';
import { initExams } from './modules/exams.js';
import { initPractice } from './modules/practice.js';
import { initNotes } from './modules/notes.js';
import { initVocabulary } from './modules/vocabulary.js';
import { initTenses, initPhrasal, initModalVerbs } from './modules/reference.js';
import {
  initProfile,
  initCommunity,
  initFaqs,
  initTerms,
  initSubscriptions,
  initSupport,
  initSettings,
} from './modules/platform.js';
import { studySeed } from './data/studySeed.js';

// Datos de ejemplo expuestos globalmente; se fusionan con localStorage.
window.data_estudio = studySeed;

function boot() {
  initTheme();
  initNavigation();

  // Views de contenido.
  initSkillTree();
  initProgress();
  initCalendar();
  initWriting();
  initListening();
  initTenses();
  initPractice();
  initExams();
  initNotes();
  initVocabulary();
  initFlashcards();
  initFlashvoice();
  initPhrasal();
  initModalVerbs();
  initProfile();
  initCommunity();
  initFaqs();
  initTerms();
  initSubscriptions();
  initSupport();
  initSettings();

  showView('home');
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
