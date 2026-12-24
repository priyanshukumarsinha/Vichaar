// Block text is HTML. Keep the words and drop the tags.
const plain = (html: string) =>
  html
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&") // last, so "&amp;lt;" becomes "&lt;" and not "<"
    .replace(/\s+/g, " ")
    .trim();

// List items are plain strings in old posts and nested objects in new ones
const listLines = (items: any[]): string[] =>
  items.flatMap((item) =>
    typeof item === "string"
      ? [plain(item)]
      : [plain(String(item?.content ?? "")), ...listLines(item?.items ?? [])]
  );

const blockText = ({ type, data }: any): string => {
  if (type === "list") return listLines(data?.items ?? []).filter(Boolean).join("\n");
  if (type === "table") {
    const rows: string[][] = data?.content ?? [];
    return rows.map((row) => row.map(plain).join(" | ")).join("\n");
  }
  return plain(String(data?.text ?? data?.caption ?? ""));
};

// The paragraphs of a saved post, as plain text
export const paragraphsOf = (content: string): string[] => {
  try {
    return JSON.parse(content).blocks.map(blockText).filter(Boolean);
  } catch {
    // written outside the editor, so it is already plain text
    return content.split(/\n\s*\n/).map((text) => text.trim()).filter(Boolean);
  }
};

const CHUNK_LENGTH = 1000;

// Cuts a paragraph that is too long, at the last space that fits
const cut = (text: string): string[] => {
  if (text.length <= CHUNK_LENGTH) return [text];
  const space = text.lastIndexOf(" ", CHUNK_LENGTH);
  const end = space > 0 ? space : CHUNK_LENGTH;
  return [text.slice(0, end), ...cut(text.slice(end).trim())];
};

// Joins short paragraphs into chunks of up to 1,000 characters, so each one
// holds a whole idea and is still small enough to match one question.
export const chunksOf = (paragraphs: string[]): string[] => {
  const chunks: string[] = [];
  for (const part of paragraphs.flatMap(cut)) {
    const last = chunks[chunks.length - 1];
    if (last !== undefined && last.length + part.length + 1 <= CHUNK_LENGTH) {
      chunks[chunks.length - 1] = `${last}\n${part}`;
    } else {
      chunks.push(part);
    }
  }
  return chunks;
};
