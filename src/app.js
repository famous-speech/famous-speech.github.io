import { speeches } from "./speeches.js?v=20260727-8";

const app = document.querySelector("#app");
const contentCache = new Map();

let language = "zh";

window.addEventListener("hashchange", render);

function currentSpeechId() {
  const raw = decodeURIComponent(location.hash.replace(/^#\/?/, ""));
  return raw || null;
}

function findSpeech(id) {
  return speeches.find((speech) => speech.id === id) ?? null;
}

function formatDate(value) {
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric"
  }).format(new Date(`${value}T00:00:00`));
}

async function loadParagraphs(speech) {
  if (!speech.content_path) return speech.paragraphs;
  if (contentCache.has(speech.id)) return contentCache.get(speech.id);

  try {
    const response = await fetch(`${speech.content_path}?v=20260727-8`);
    if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
    const data = await response.json();
    contentCache.set(speech.id, data.paragraphs);
    return data.paragraphs;
  } catch (error) {
    console.warn(`Failed to load ${speech.content_path}`, error);
    return speech.paragraphs;
  }
}

async function render() {
  const speech = findSpeech(currentSpeechId());
  if (!speech) {
    renderHome();
    return;
  }

  await renderSpeech(speech);
}

function renderHome() {
  app.innerHTML = `
    <main class="home">
      <header class="site-header">
        <p class="site-name">Famous Speech</p>
        <p class="site-subtitle">中英演讲精读</p>
      </header>
      <section class="speech-list" aria-label="Speech list">
        ${speeches
          .map(
            (speech) => `
              <a class="speech-card" href="#${escapeAttr(speech.id)}">
                <span>${escapeHtml(speech.speaker_zh)} · ${escapeHtml(speech.speaker)}</span>
                <strong>${escapeHtml(speech.title_zh)}</strong>
                <em>${escapeHtml(speech.title)}</em>
                <small>${formatDate(speech.date)} · ${escapeHtml(speech.location_zh)}</small>
              </a>
            `
          )
          .join("")}
      </section>
    </main>
  `;
}

async function renderSpeech(speech) {
  const paragraphs = await loadParagraphs(speech);
  app.innerHTML = `
    <main class="reader">
      <a class="back-link" href="#">← 演讲列表</a>
      <button class="language-toggle" type="button" data-toggle-language>
        ${language === "zh" ? "中文" : "English"}
      </button>
      <header class="speech-header">
        <h1>${escapeHtml(language === "zh" ? speech.title_zh : speech.title)}</h1>
        <p>${escapeHtml(language === "zh" ? speech.speaker_zh : speech.speaker)} · ${formatDate(
          speech.date
        )} · ${escapeHtml(language === "zh" ? speech.location_zh : speech.location)}</p>
      </header>
      <article class="article" lang="${language === "zh" ? "zh-CN" : "en"}">
        ${paragraphs
          .map(
            (paragraph) =>
              `<p class="paragraph">${escapeHtml(language === "zh" ? paragraph.zh : paragraph.en)}</p>`
          )
          .join("")}
      </article>
    </main>
  `;

  app.querySelector("[data-toggle-language]")?.addEventListener("click", () => {
    language = language === "zh" ? "en" : "zh";
    renderSpeech(speech);
  });
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function escapeAttr(value) {
  return escapeHtml(value);
}

render();
