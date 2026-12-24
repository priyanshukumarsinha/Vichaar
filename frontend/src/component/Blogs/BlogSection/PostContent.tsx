import { createElement } from "react";

// The parts of an Editor.js post. Older posts have simpler lists.
interface ListItem {
  content: string;
  items?: (ListItem | string)[];
  meta?: { checked?: boolean };
}

export interface Block {
  type: string;
  data: {
    text?: string;
    level?: number;
    style?: string;
    items?: (ListItem | string)[];
    content?: string[][];
    withHeadings?: boolean;
    file?: { url?: string };
    caption?: string;
  };
}

// parseContent removed everything except simple formatting from this text
const html = (text = "") => ({ dangerouslySetInnerHTML: { __html: text } });

const List = ({ items, style }: { items: (ListItem | string)[]; style?: string }) => {
  const isChecklist = style === "checklist";
  return createElement(
    style === "ordered" ? "ol" : "ul",
    isChecklist ? { style: { listStyle: "none", paddingLeft: 0 } } : null,
    items.map((entry, i) => {
      const item = typeof entry === "string" ? { content: entry } : (entry as ListItem);
      return (
        <li key={i}>
          {isChecklist && (
            <input type="checkbox" checked={!!item.meta?.checked} readOnly disabled aria-label="Done" className="mr-2" />
          )}
          <span {...html(item.content)} />
          {!!item.items?.length && <List items={item.items} style={style} />}
        </li>
      );
    })
  );
};

const PostBlock = ({ block: { type, data } }: { block: Block }) => {
  switch (type) {
    case "header": {
      const level = Math.min(4, Math.max(2, Number(data.level) || 2)); // the title is the only level 1
      return createElement(`h${level}`, html(data.text));
    }
    case "list":
      return <List items={data.items ?? []} style={data.style} />;
    case "table":
      return (
        <div className="overflow-x-auto my-6">
          <table className="w-full border-collapse">
            <tbody>
              {(data.content ?? []).map((row, r) => (
                <tr key={r}>
                  {row.map((cell, i) =>
                    createElement(data.withHeadings && r === 0 ? "th" : "td", { key: i, ...html(cell) })
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "image": {
      const url = data.file?.url ?? "";
      if (!/^https?:\/\//.test(url)) return null;
      const caption = new DOMParser().parseFromString(data.caption ?? "", "text/html").body.textContent ?? "";
      return (
        <figure className="my-8">
          <img src={url} alt={caption} loading="lazy" className="mx-auto max-h-[80vh] rounded" />
          {caption && <figcaption className="text-sm text-center opacity-70 mt-2">{caption}</figcaption>}
        </figure>
      );
    }
    default:
      return data.text ? <p {...html(data.text)} /> : null;
  }
};

const PostContent = ({ blocks }: { blocks: Block[] }) => (
  <div className="post-text">
    {blocks.map((block, i) => (
      <PostBlock key={i} block={block} />
    ))}
  </div>
);

export default PostContent;
