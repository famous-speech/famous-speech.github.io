import { readFile, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();

const speeches = [
  {
    id: "warren-buffett-university-of-florida-1998",
    sourcePath: "/tmp/buffett-uf-1998.txt",
    type: "pdfText"
  },
  {
    id: "charlie-munger-psychology-human-misjudgment-harvard-1995",
    sourcePath: "/tmp/munger.html",
    type: "jamesClearHtml"
  }
];

for (const speech of speeches) {
  const raw = await readFile(speech.sourcePath, "utf8");
  const paragraphs =
    speech.type === "pdfText" ? parsePdfText(raw) : parseJamesClearHtml(raw);

  const records = paragraphs.map((en, index) => ({
    id: `p${String(index + 1).padStart(4, "0")}`,
    en,
    zh: ""
  }));

  const dir = path.join(root, "content", "speeches", speech.id);
  await mkdir(dir, { recursive: true });
  await writeFile(
    path.join(dir, "bilingual.json"),
    `${JSON.stringify({ paragraphs: records }, null, 2)}\n`,
    "utf8"
  );
  console.log(`${speech.id}: ${records.length} paragraphs`);
}

function parsePdfText(raw) {
  return raw
    .replace(/\r/g, "")
    .replace(/\[Page \d+\]/g, "\n\n")
    .replace(/Buffett\s+Talk to MBA Students at Florida University 1998\.\s*\n\s*\d+\s*/g, "\n")
    .replace(/Buffett Talk to MBA Students at Florida University 1998\.\s*\n\s*\d+\s*/g, "\n")
    .replace(/\n[ \t]+\n/g, "\n\n")
    .replace(/\n(?=[a-z,;:])/g, " ")
    .split(/\n{2,}/)
    .map((paragraph) =>
      paragraph
        .replace(/[ \t]+/g, " ")
        .replace(/\s+([,.;:!?])/g, "$1")
        .replace(/\s+/g, " ")
        .trim()
    )
    .filter(Boolean)
    .filter((paragraph) => !/^\d+$/.test(paragraph))
    .filter((paragraph) => paragraph !== "END.");
}

function parseJamesClearHtml(html) {
  const start = html.indexOf("<h2>Speech Transcript</h2>");
  if (start < 0) {
    throw new Error("Could not find Munger transcript start");
  }
  const footer = html.indexOf("<footer", start);
  const body = html.slice(start, footer > 0 ? footer : html.length);
  const paragraphs = [];
  const paragraphRegex = /<p[^>]*>([\s\S]*?)<\/p>/g;
  let match;
  while ((match = paragraphRegex.exec(body))) {
    const text = decodeHtml(
      match[1]
        .replace(/<sup[\s\S]*?<\/sup>/g, "")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
    );
    if (text) paragraphs.push(text);
  }
  return paragraphs;
}

function decodeHtml(value) {
  const named = {
    amp: "&",
    lt: "<",
    gt: ">",
    quot: '"',
    apos: "'",
    nbsp: " ",
    ndash: "–",
    mdash: "—",
    lsquo: "‘",
    rsquo: "’",
    ldquo: "“",
    rdquo: "”",
    hellip: "…"
  };
  return value
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, entity) => {
      if (entity.startsWith("#x")) return String.fromCodePoint(parseInt(entity.slice(2), 16));
      if (entity.startsWith("#")) return String.fromCodePoint(parseInt(entity.slice(1), 10));
      return named[entity] ?? match;
    })
    .replace(/\s+/g, " ")
    .trim();
}
