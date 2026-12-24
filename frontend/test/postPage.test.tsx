import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import PostContent, { Block } from "../src/component/Blogs/BlogSection/PostContent";
import { parseContent } from "../src/handlers/postContent";

const show = (blocks: Block[]) =>
  render(<PostContent blocks={parseContent({ title: "T", content: JSON.stringify({ blocks }) }).blocks.slice(1) as Block[]} />)
    .container;

afterEach(cleanup);

describe("a published post", () => {
  it("shows lists, old and new, and lists inside lists", () => {
    const page = show([
      { type: "list", data: { style: "unordered", items: ["old <b>item</b>"] } },
      { type: "list", data: { style: "ordered", items: [{ content: "new", items: [{ content: "inside" }] }] } },
    ]);
    expect(page.querySelector("ul li b")?.textContent).toBe("item");
    expect(page.querySelector("ol ol li")?.textContent).toBe("inside");
  });

  it("shows tables, pictures and headings", () => {
    const page = show([
      { type: "table", data: { withHeadings: true, content: [["Name"], ["Asha"]] } },
      { type: "image", data: { file: { url: "https://example.com/a.jpg" }, caption: "A garden" } },
      { type: "header", data: { level: 1, text: "Part one" } },
    ]);
    expect(page.querySelector("th")?.textContent).toBe("Name");
    expect(page.querySelector("td")?.textContent).toBe("Asha");
    expect(screen.getByAltText("A garden").getAttribute("src")).toBe("https://example.com/a.jpg");
    expect(page.querySelector("h2")?.textContent).toBe("Part one"); // the title is the only h1
  });

  it("cannot run code from any kind of block", () => {
    const bad = '<img src=x onerror="alert(1)"><script>alert(1)</script><a href="javascript:alert(1)">x</a>';
    const page = show([
      { type: "paragraph", data: { text: bad } },
      { type: "list", data: { items: [{ content: bad, items: [bad] }] } },
      { type: "table", data: { content: [[bad]] } },
      { type: "image", data: { file: { url: "javascript:alert(1)" }, caption: bad } },
      { type: "unknown", data: { text: bad } },
    ]);
    expect(page.querySelector("script, img, [onerror]")).toBeNull();
    expect(page.innerHTML).not.toContain("javascript:");
  });
});
