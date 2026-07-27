import { readFile, writeFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import path from "node:path";

const root = process.cwd();
const chunkSize = Number(process.env.TRANSLATE_CHUNK_SIZE ?? 18);
const ids = process.argv.slice(2);

if (ids.length === 0) {
  throw new Error("Usage: node scripts/translate-content.mjs <speech-id> [...]");
}

for (const id of ids) {
  const file = path.join(root, "content", "speeches", id, "bilingual.json");
  const data = JSON.parse(await readFile(file, "utf8"));
  const pending = data.paragraphs.filter((paragraph) => !paragraph.zh);
  console.log(`${id}: ${pending.length} pending paragraphs`);

  for (let offset = 0; offset < pending.length; offset += chunkSize) {
    const chunk = pending.slice(offset, offset + chunkSize);
    const translations = translateChunk(id, chunk, offset);
    const byId = new Map(translations.map((item) => [item.id, item.zh]));

    for (const paragraph of data.paragraphs) {
      const zh = byId.get(paragraph.id);
      if (zh) paragraph.zh = zh;
    }

    await writeFile(file, `${JSON.stringify(data, null, 2)}\n`, "utf8");
    console.log(`${id}: translated ${Math.min(offset + chunk.length, pending.length)}/${pending.length}`);
  }
}

function translateChunk(speechId, chunk, offset) {
  const prompt = [
    "Translate the following speech transcript paragraphs into concise, faithful Simplified Chinese.",
    "Preserve the speaker's meaning and paragraph boundaries.",
    "Return only valid JSON, with this shape: [{\"id\":\"p0001\",\"zh\":\"中文译文\"}].",
    "Do not include Markdown fences, commentary, or English originals.",
    "",
    JSON.stringify(chunk.map(({ id, en }) => ({ id, en })), null, 2)
  ].join("\n");

  const outputFile = `/tmp/famous-speech-translation-${speechId}-${offset}.json`;
  const result = spawnSync(
    "codex",
    [
      "exec",
      "--ephemeral",
      "--skip-git-repo-check",
      "-C",
      root,
      "-s",
      "read-only",
      "-o",
      outputFile,
      prompt
    ],
    { encoding: "utf8", maxBuffer: 1024 * 1024 * 20 }
  );

  if (result.status !== 0) {
    console.error(result.stdout);
    console.error(result.stderr);
    throw new Error(`codex translation failed for ${speechId} offset ${offset}`);
  }

  const raw = spawnSync("cat", [outputFile], { encoding: "utf8" }).stdout.trim();
  const jsonText = raw.match(/\[[\s\S]*\]/)?.[0];
  if (!jsonText) {
    throw new Error(`No JSON array in translation output for ${speechId} offset ${offset}: ${raw.slice(0, 500)}`);
  }

  const parsed = JSON.parse(jsonText);
  if (!Array.isArray(parsed) || parsed.length !== chunk.length) {
    throw new Error(`Unexpected translation count for ${speechId} offset ${offset}`);
  }
  for (const item of parsed) {
    if (!item.id || !item.zh) throw new Error(`Invalid translation item for ${speechId}`);
  }
  return parsed;
}
