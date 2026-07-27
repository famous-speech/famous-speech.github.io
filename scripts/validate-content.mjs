import { speeches } from "../src/speeches.js";

const errors = [];
const ids = new Set();

if (!Array.isArray(speeches) || speeches.length === 0) {
  errors.push("speeches must be a non-empty array");
}

for (const speech of speeches) {
  requireString(speech, "id");
  requireString(speech, "speaker");
  requireString(speech, "speaker_zh");
  requireString(speech, "title");
  requireString(speech, "title_zh");
  requireString(speech, "date");
  requireString(speech, "location");
  requireString(speech, "location_zh");
  requireString(speech, "status");

  if (ids.has(speech.id)) {
    errors.push(`duplicate speech id: ${speech.id}`);
  }
  ids.add(speech.id);

  if (!/^\d{4}-\d{2}-\d{2}$/.test(speech.date)) {
    errors.push(`${speech.id}: date must be YYYY-MM-DD`);
  }

  if (!Array.isArray(speech.sources) || speech.sources.length === 0) {
    errors.push(`${speech.id}: sources must be a non-empty array`);
  } else {
    for (const source of speech.sources) {
      requireString(source, "label", `${speech.id}: source`);
      requireString(source, "url", `${speech.id}: source`);
      if (source.url && !/^https:\/\/\S+$/.test(source.url)) {
        errors.push(`${speech.id}: source URL must be https: ${source.url}`);
      }
    }
  }

  if (!Array.isArray(speech.paragraphs) || speech.paragraphs.length === 0) {
    errors.push(`${speech.id}: paragraphs must be a non-empty array`);
    continue;
  }

  const paragraphIds = new Set();
  for (const paragraph of speech.paragraphs) {
    requireString(paragraph, "id", `${speech.id}: paragraph`);
    requireString(paragraph, "en", `${speech.id}: paragraph ${paragraph.id}`);
    requireString(paragraph, "zh", `${speech.id}: paragraph ${paragraph.id}`);

    if (paragraphIds.has(paragraph.id)) {
      errors.push(`${speech.id}: duplicate paragraph id: ${paragraph.id}`);
    }
    paragraphIds.add(paragraph.id);
  }
}

if (errors.length > 0) {
  for (const error of errors) {
    console.error(`- ${error}`);
  }
  process.exit(1);
}

console.log(`Validated ${speeches.length} speeches.`);

function requireString(object, field, prefix = object.id ?? "speech") {
  if (typeof object[field] !== "string" || object[field].trim() === "") {
    errors.push(`${prefix}: ${field} must be a non-empty string`);
  }
}
