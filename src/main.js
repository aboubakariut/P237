import './style.css';
import { scenarios, languages } from './scenarios.js';
import { drawScene } from './canvasEngine.js';
import { renderBadge, shareBadge } from './badge.js';
import { speak, stopSpeaking } from './voice.js';
import { logCompletion, flushOfflineQueue, getAggregatedStats } from './supabase.js';

const app = document.getElementById('app');
let currentLang = localStorage.getItem('p237_lang') || 'fr';
let progress = JSON.parse(localStorage.getItem('p237_progress') || '{}');
let sceneCleanup = null;

flushOfflineQueue();
window.addEventListener('online', flushOfflineQueue);

function saveProgress() {
  localStorage.setItem('p237_progress', JSON.stringify(progress));
}

function shell(content, activeTab) {
  if (sceneCleanup) { sceneCleanup(); sceneCleanup = null; }
  stopSpeaking();
  app.innerHTML = `
    <header class="appbar">
      <span class="logo-dot"></span>
      <strong>Parent+237</strong>
      <span class="offline-pill">${navigator.onLine ? 'En ligne' : 'Hors ligne · sauvegardé'}</span>
    </header>
    <main>${content}</main>
    <nav class="tabbar">
      <button data-tab="home" class="${activeTab === 'home' ? 'active' : ''}"><span class="icon">🏠</span>Accueil</button>
      <button data-tab="parcours" class="${activeTab === 'parcours' ? 'active' : ''}"><span class="icon">🧭</span>Parcours</button>
      <button data-tab="badge" class="${activeTab === 'badge' ? 'active' : ''}"><span class="icon">🏅</span>Mon badge</button>
      <button data-tab="facilitateur" class="${activeTab === 'facilitateur' ? 'active' : ''}"><span class="icon">📊</span>Facilitateur</button>
    </nav>
  `;
  app.querySelectorAll('.tabbar button').forEach(btn => {
    btn.addEventListener('click', () => routes[btn.dataset.tab]());
  });
}

function screenHome() {
  const completedCount = Object.keys(progress).length;
  shell(`
    <div class="eyebrow">Bienvenue</div>
    <h1>Le coach parental accessible à tous</h1>
    <p class="muted">Un mini-parcours de 5 minutes par semaine. Fonctionne même sans connexion.</p>

    <div class="lang-row">
      ${languages.map(l => `<button class="lang-chip ${l.code === currentLang ? 'active' : ''}" data-lang="${l.code}">${l.label}</button>`).join('')}
    </div>

    <div class="card">
      <div class="eyebrow">Votre progression</div>
      <div class="stat-grid">
        <div class="stat"><div class="num">${completedCount}</div><div class="lbl">Modules terminés</div></div>
        <div class="stat"><div class="num">${scenarios.length - completedCount}</div><div class="lbl">À découvrir</div></div>
      </div>
    </div>

    <button class="btn btn-primary" id="startBtn">Commencer un module</button>
  `, 'home');

  app.querySelectorAll('.lang-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      currentLang = chip.dataset.lang;
      localStorage.setItem('p237_lang', currentLang);
      screenHome();
    });
  });
  document.getElementById('startBtn').addEventListener('click', screenParcours);
}

function screenParcours() {
  shell(`
    <div class="eyebrow">Parcours</div>
    <h1>Choisissez une situation</h1>
    <div class="btn-stack">
      ${scenarios.map(s => `
        <button class="btn btn-choice" data-id="${s.id}">
          ${progress[s.id] ? '✅ ' : ''}${s.theme}
        </button>
      `).join('')}
    </div>
  `, 'parcours');

  app.querySelectorAll('[data-id]').forEach(btn => {
    btn.addEventListener('click', () => screenScenario(btn.dataset.id));
  });
}

function screenScenario(id, mood = 'tense', pickedIndex = null) {
  const s = scenarios.find(x => x.id === id);
  shell(`
    <div class="eyebrow">${s.theme}</div>
    <div class="scene-wrap">
      <canvas id="scene" width="480" height="320"></canvas>
    </div>
    <div class="card">
      <p>${s.situation}</p>
      <button class="btn btn-secondary" id="listenBtn">🔊 Écouter</button>
    </div>
    <div class="btn-stack" id="choices">
      ${s.choices.map((c, i) => `
        <button class="btn btn-choice ${pickedIndex === i ? (c.correct ? 'correct' : 'wrong') : ''}" data-i="${i}" ${pickedIndex !== null ? 'disabled' : ''}>
          ${c.text}
        </button>
      `).join('')}
    </div>
    ${pickedIndex !== null ? `
      <div class="card">
        <div class="eyebrow">${s.choices[pickedIndex].correct ? 'Bien vu' : 'On y réfléchit'}</div>
        <p>${s.choices[pickedIndex].feedback}</p>
        <button class="btn btn-primary" id="continueBtn">Continuer</button>
      </div>
    ` : ''}
  `, 'parcours');

  const canvas = document.getElementById('scene');
  sceneCleanup = drawScene(canvas, { mood });

  document.getElementById('listenBtn').addEventListener('click', () => speak(s.narration));

  if (pickedIndex === null) {
    app.querySelectorAll('#choices [data-i]').forEach(btn => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.i);
        const chosen = s.choices[i];
        screenScenario(id, chosen.correct ? 'calm' : 'tense', i);
        if (chosen.correct) {
          progress[id] = true;
          saveProgress();
          logCompletion({ scenarioId: s.id, theme: s.theme, lang: currentLang });
        }
      });
    });
  } else {
    document.getElementById('continueBtn').addEventListener('click', () => {
      if (progress[id]) {
        screenBadge(s.theme);
      } else {
        screenParcours();
      }
    });
  }
}

function screenBadge(theme) {
  const completedThemes = scenarios.filter(s => progress[s.id]).map(s => s.theme);
  const latestTheme = theme || completedThemes[completedThemes.length - 1] || 'Premier pas';
  shell(`
    <div class="eyebrow">Bravo</div>
    <h1>Votre certificat est prêt</h1>
    <div class="badge-preview">
      <canvas id="badgeCanvas" width="360" height="440"></canvas>
    </div>
    <button class="btn btn-primary" id="shareBtn">📲 Partager sur WhatsApp</button>
    <p class="muted" style="text-align:center; margin-top:10px;">Chaque partage aide un autre parent à découvrir Parent+237.</p>
  `, 'badge');

  const canvas = document.getElementById('badgeCanvas');
  renderBadge(canvas, {
    name: localStorage.getItem('p237_name') || 'Un parent de +237',
    theme: latestTheme,
    level: Object.keys(progress).length || 1
  });
  document.getElementById('shareBtn').addEventListener('click', () => shareBadge(canvas, { theme: latestTheme }));
}

async function screenFacilitateur() {
  shell(`<div class="eyebrow">Facilitateur</div><h1>Tableau de bord</h1><p class="muted">Chargement…</p>`, 'facilitateur');
  const stats = await getAggregatedStats();
  const themeRows = stats
    ? Object.entries(stats.byTheme).map(([theme, n]) => `<div class="stat"><div class="num">${n}</div><div class="lbl">${theme}</div></div>`).join('')
    : '';
  shell(`
    <div class="eyebrow">Facilitateur</div>
    <h1>Tableau de bord</h1>
    <p class="muted">Données agrégées uniquement — aucune identité individuelle n'est affichée.</p>
    ${stats ? `
      <div class="card">
        <div class="eyebrow">Total des modules terminés</div>
        <div class="stat"><div class="num">${stats.total}</div><div class="lbl">Sur tous les parents connectés</div></div>
      </div>
      <div class="card">
        <div class="eyebrow">Par thème</div>
        <div class="stat-grid">${themeRows}</div>
      </div>
    ` : `
      <div class="card"><p>Connectez la base Supabase (voir README) pour activer ce tableau de bord.</p></div>
    `}
  `, 'facilitateur');
}

const routes = {
  home: screenHome,
  parcours: screenParcours,
  badge: () => screenBadge(),
  facilitateur: screenFacilitateur
};

screenHome();

// Enregistrement du service worker généré par vite-plugin-pwa (offline-first)
if ('serviceWorker' in navigator) {
  import('virtual:pwa-register').then(({ registerSW }) => registerSW({ immediate: true }));
}
