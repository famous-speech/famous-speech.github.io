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
  },
  {
    id: "charlie-munger-how-to-guarantee-a-life-of-misery-harvard-school-1986",
    sourcePath: "/tmp/munger-1986-jamesclear.html",
    type: "jamesClearHtml"
  }
];

const requestedIds = new Set(process.argv.slice(2));
const selectedSpeeches =
  requestedIds.size === 0 ? speeches : speeches.filter((speech) => requestedIds.has(speech.id));

for (const speech of selectedSpeeches) {
  const raw = await readFile(speech.sourcePath, "utf8");
  const paragraphs = postProcessParagraphs(
    speech.id,
    speech.type === "pdfText" ? parsePdfText(raw) : parseJamesClearHtml(raw)
  );

  const existingTranslations = await loadExistingTranslations(speech.id);

  const records = paragraphs.map((en, index) => ({
    id: `p${String(index + 1).padStart(4, "0")}`,
    en,
    zh: existingTranslations.get(en) ?? ""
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

if (selectedSpeeches.length === 0) {
  throw new Error(`No matching speeches for ids: ${[...requestedIds].join(", ")}`);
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
    if (isNonTranscriptParagraph(text)) break;
    if (text) paragraphs.push(text);
  }
  return paragraphs;
}

function postProcessParagraphs(id, paragraphs) {
  let output = paragraphs;

  if (id === "warren-buffett-university-of-florida-1998") {
    const start = output.findIndex((paragraph) => paragraph.startsWith("Buffett: (holds mike)"));
    if (start >= 0) output = output.slice(start);
  }

  if (id === "charlie-munger-how-to-guarantee-a-life-of-misery-harvard-school-1986") {
    output = mergeParagraphs(output, (paragraph, next) =>
      paragraph.endsWith("2) Envy; and") && next === "3) Resentment."
        ? `${paragraph} ${next}`
        : null
    );
  }

  if (id === "charlie-munger-psychology-human-misjudgment-harvard-1995") {
    output = mergeParagraphs(output, (paragraph, next) => {
      if (paragraph.endsWith("If these psychological notions are-")) {
        return `${paragraph.replace(/ If these psychological notions are-$/, "")} ${next.replace(
          /^Fifty were in their heyday\. /,
          ""
        )}`;
      }
      if (paragraph.endsWith("He said that to Gu-")) {
        return `${paragraph.replace(/ He said that to Gu-$/, "")} ${next.replace(
          /^… and proper dealing with your main customer\. /,
          ""
        )}`;
      }
      return null;
    });
  }

  return output.map((paragraph) => normalizeTranscriptText(id, paragraph));
}

function mergeParagraphs(paragraphs, merge) {
  const output = [];
  for (let index = 0; index < paragraphs.length; index++) {
    const paragraph = paragraphs[index];
    const next = paragraphs[index + 1];
    const merged = next ? merge(paragraph, next) : null;
    if (merged) {
      output.push(merged);
      index++;
    } else {
      output.push(paragraph);
    }
  }
  return output;
}

function normalizeTranscriptText(id, paragraph) {
  let normalized = paragraph.replace(/\s+([,.;:!?])/g, "$1");

  if (id === "warren-buffett-university-of-florida-1998") {
    normalized = normalized
      .replace("You Only H ave to Get Rich Once", "You Only Have to Get Rich Once")
      .replace("theose weeks before Chirstmas", "those weeks before Christmas")
      .replace("ever yday", "every day")
      .replace("sat they're sucking out thumbs", "sat there sucking our thumbs")
      .replace("the reas on", "the reason")
      .replace("I fell about", "I feel about")
      .replace("because……..", "because...")
      .replace("share holder responsive", "shareholder responsive")
      .replace("six Si gm a event", "six sigma event")
      .replace("Si gm a’s", "Sigma's")
      .replace("only thi ng", "only thing")
      .replace("consulting fir m", "consulting firm")
      .replace("( Buffett holds up a bottle of Coca- Cola )", "(Buffett holds up a bottle of Coca-Cola)")
      .replace("Coca-Cola ’s", "Coca-Cola’s")
      .replace("Coke ’s", "Coke’s")
      .replace("(Share of Mind )", "(Share of Mind)")
      .replace("That come s about", "That comes about")
      .replace("some times through patents", "sometimes through patents")
      .replace("want t o buy it", "want to buy it")
      .replace("making al l types", "making all types")
      .replace("after the matc h", "after the match")
      .replace("would l ose", "would lose")
      .replace("liquidity am ong my members", "liquidity among my members")
      .replace("seats are fill ed", "seats are filled")
      .replace("arbitrage f or 45 years", "arbitrage for 45 years")
      .replace("Thee position abroad", "The position abroad")
      .replace("I have no idea were the market", "I have no idea where the market")
      .replace("will below average", "will be below average")
      .replace("because in way that", "because in a way that");
  }

  if (id === "charlie-munger-how-to-guarantee-a-life-of-misery-harvard-school-1986") {
    normalized = normalized
      .replace("misery -ingesting chemicals", "misery: ingesting chemicals")
      .replace("alcoholic -if you call that living", "alcoholic, if you call that living")
      .replace("mankind -drunk driving deaths", "mankind: drunk driving deaths")
      .replace("quantity price for causing misery", "quantity prize for causing misery")
      .replace("as non-educated as you reasonable can", "as non-educated as you reasonably can");
  }

  if (id === "charlie-munger-psychology-human-misjudgment-harvard-1995") {
    normalized = normalized
      .replace("bios from Skinnerian association", "bias from Skinnerian association")
      .replaceAll("Milgrim", "Milgram")
      .replaceAll("McDonald-Douglas", "McDonnell Douglas")
      .replace("Euclyptic", "ecliptic")
      .replace("cherchez la femme .", "cherchez la femme.");
  }

  return normalized;
}

async function loadExistingTranslations(id) {
  const file = path.join(root, "content", "speeches", id, "bilingual.json");
  try {
    const data = JSON.parse(await readFile(file, "utf8"));
    return new Map(data.paragraphs.map((paragraph) => [paragraph.en, paragraph.zh]));
  } catch {
    return new Map();
  }
}

function isNonTranscriptParagraph(text) {
  return (
    text.startsWith("This transcript was originally published") ||
    text.startsWith("Thanks for reading.") ||
    text.startsWith("James Clear writes") ||
    text.startsWith("Click here to learn more")
  );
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
