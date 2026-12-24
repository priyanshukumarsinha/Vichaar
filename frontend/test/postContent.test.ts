import { describe, expect, it } from "vitest";
import { parseContent, plainText } from "../src/handlers/postContent";

const withText = (text: string) => ({
  title: "Title",
  content: JSON.stringify({
    blocks: [
      { type: "header", data: { level: 1, text: "Old" } },
      { type: "paragraph", data: { text } },
    ],
  }),
});
const textOf = (text: string) => parseContent(withText(text)).blocks[1].data.text;

describe("post content", () => {
  it("keeps simple formatting", () => {
    expect(textOf('a <b>b</b> <a href="https://x.test">c</a>')).toBe(
      'a <b>b</b> <a href="https://x.test">c</a>'
    );
    expect(textOf("Q&A")).toBe("Q&A");
  });

  it("drops anything that could run code", () => {
    expect(textOf('hi<img src=x onerror="alert(1)">')).toBe("hi");
    expect(textOf("<b onclick='x()'>hi</b>")).toBe("<b>hi</b>");
    expect(textOf('<a href="javascript:x()">hi</a>')).toBe("<a>hi</a>");
  });

  it("cleans lists and tables too", () => {
    const content = JSON.stringify({
      blocks: [{ type: "list", data: { items: [{ content: "a<script>x</script>", items: [] }] } }],
    });
    const { blocks } = parseContent({ title: "Title", content });
    expect(blocks[1].data.items[0].content).toBe("a");
  });

  it("uses the saved title as the first block", () => {
    expect(parseContent(withText("x")).blocks[0].data.text).toBe("Title");
    expect(parseContent({ title: "<img src=x>", content: "" }).blocks[0].data.text).toBe("&lt;img src=x>");
  });

  it("gives back the same title after an edit", () => {
    const title = "Tom & Jerry < 3";
    const { blocks } = parseContent({ title, content: "" });
    expect(plainText(blocks[0].data.text)).toBe(title);
  });

  it("shows text that did not come from the editor", () => {
    expect(parseContent({ title: "T", content: "plain <i>" }).blocks[1].data.text).toBe("plain &lt;i>");
  });
});
