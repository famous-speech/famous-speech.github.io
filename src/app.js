import { speeches } from "./speeches.js";

const app = document.querySelector("#app");

const modes = [
  { id: "bilingual", label: "对照" },
  { id: "interleaved", label: "交错" },
  { id: "zh", label: "中文" },
  { id: "en", label: "English" }
];

let selectedSpeechId = speeches[0]?.id;
let mode = "bilingual";

function formatDate(value) {
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric"
  }).format(new Date(`${value}T00:00:00`));
}

function selectedSpeech() {
  return speeches.find((speech) => speech.id === selectedSpeechId) ?? speeches[0];
}

function statusLabel(status) {
  if (status === "rights_review_required") return "待授权确认";
  if (status === "published") return "已发布";
  return status;
}

function paragraphHtml(paragraph, index) {
  if (mode === "zh") {
    return `<p class="paragraph single" data-lang="zh">${escapeHtml(paragraph.zh)}</p>`;
  }

  if (mode === "en") {
    return `<p class="paragraph single" data-lang="en">${escapeHtml(paragraph.en)}</p>`;
  }

  if (mode === "interleaved") {
    const lang = index % 2 === 0 ? "zh" : "en";
    return `<p class="paragraph single" data-lang="${lang}">${escapeHtml(paragraph[lang])}</p>`;
  }

  return `
    <div class="paragraph pair" data-paragraph-id="${escapeAttr(paragraph.id)}">
      <p lang="zh-CN">${escapeHtml(paragraph.zh)}</p>
      <p lang="en">${escapeHtml(paragraph.en)}</p>
    </div>
  `;
}

function sourceList(speech) {
  return speech.sources
    .map(
      (source) =>
        `<a href="${escapeAttr(source.url)}" target="_blank" rel="noreferrer">${escapeHtml(
          source.label
        )}</a>`
    )
    .join("");
}

function render() {
  const speech = selectedSpeech();
  app.innerHTML = `
    <div class="shell">
      <aside class="sidebar" aria-label="Speech list">
        <div class="brand">
          <div class="brand-mark" aria-hidden="true"></div>
          <div>
            <p class="brand-name">Famous Speech</p>
            <p class="brand-subtitle">中英演讲精读</p>
          </div>
        </div>
        <nav class="speech-list">
          ${speeches
            .map(
              (item) => `
                <button class="speech-button ${
                  item.id === speech.id ? "active" : ""
                }" data-speech-id="${escapeAttr(item.id)}">
                  <span>${escapeHtml(item.speaker_zh)}</span>
                  <strong>${escapeHtml(item.title_zh)}</strong>
                  <small>${formatDate(item.date)}</small>
                </button>
              `
            )
            .join("")}
        </nav>
      </aside>
      <main class="reader">
        <section class="masthead">
          <div class="hero-image" role="img" aria-label="A quiet lecture hall podium"></div>
          <div class="speech-meta">
            <span class="status">${statusLabel(speech.status)}</span>
            <h1>${escapeHtml(speech.title_zh)}</h1>
            <p class="english-title">${escapeHtml(speech.title)}</p>
            <dl>
              <div><dt>演讲者</dt><dd>${escapeHtml(speech.speaker_zh)} · ${escapeHtml(
                speech.speaker
              )}</dd></div>
              <div><dt>时间</dt><dd>${formatDate(speech.date)}</dd></div>
              <div><dt>地点</dt><dd>${escapeHtml(speech.location_zh)}</dd></div>
            </dl>
          </div>
        </section>

        <section class="summary">
          <p>${escapeHtml(speech.summary_zh)}</p>
          <p lang="en">${escapeHtml(speech.summary)}</p>
        </section>

        <div class="toolbar" aria-label="Reading mode">
          ${modes
            .map(
              (item) =>
                `<button class="mode-button ${mode === item.id ? "active" : ""}" data-mode="${
                  item.id
                }">${item.label}</button>`
            )
            .join("")}
        </div>

        <article class="article" data-mode="${mode}">
          ${speech.paragraphs.map(paragraphHtml).join("")}
        </article>

        <section class="source-panel">
          <h2>来源与状态</h2>
          <p>${escapeHtml(speech.notes_zh)}</p>
          <div class="sources">${sourceList(speech)}</div>
        </section>
      </main>
    </div>
  `;

  bindEvents();
}

function bindEvents() {
  app.querySelectorAll("[data-speech-id]").forEach((button) => {
    button.addEventListener("click", () => {
      selectedSpeechId = button.dataset.speechId;
      render();
    });
  });

  app.querySelectorAll("[data-mode]").forEach((button) => {
    button.addEventListener("click", () => {
      mode = button.dataset.mode;
      render();
    });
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
