import { Context } from "hono";
import { failed } from "../utils/failed";
import { jsonResponse } from "../utils/jsonResponse";
import { oneAtATime } from "../utils/oneAtATime";

const MAX_BYTES = 500_000; // the browser makes pictures smaller first
const IMAGES_PER_DAY = 40; // for each person

// Reads the type from the first bytes, because a file name can lie.
// SVG is left out on purpose: it can contain code.
const typeOf = (data: Uint8Array) => {
  const text = String.fromCharCode(...data.slice(0, 12));
  if (text.startsWith("\x89PNG")) return "image/png";
  if (text.startsWith("\xff\xd8\xff")) return "image/jpeg";
  if (text.startsWith("GIF8")) return "image/gif";
  if (text.startsWith("RIFF") && text.endsWith("WEBP")) return "image/webp";
  return null;
};

// save a picture for a post. The request body is the file itself.
export const uploadImage = async (c: Context) => {
  try {
    const prisma = c.get("prisma");
    const userId = c.get("userId");
    const tooBig = () => jsonResponse(c, 413, "error", "The picture is too large");

    if (Number(c.req.header("Content-Length") ?? 0) > MAX_BYTES) return tooBig();
    const data = new Uint8Array(await c.req.arrayBuffer());
    if (data.length > MAX_BYTES) return tooBig();

    const type = typeOf(data);
    if (!type) return jsonResponse(c, 400, "error", "Use a PNG, JPEG, WebP or GIF picture");

    const id = await oneAtATime(prisma, `pictures ${userId}`, async (tx) => {
      const today = await tx.image.count({
        where: { userId, createdAt: { gt: new Date(Date.now() - 24 * 60 * 60 * 1000) } },
      });
      if (today >= IMAGES_PER_DAY) return null;
      return (await tx.image.create({ data: { type, data, userId }, select: { id: true } })).id as string;
    });
    if (!id) {
      return jsonResponse(c, 429, "error", "You reached today's limit for pictures. Please try again tomorrow.");
    }

    return jsonResponse(c, 201, "success", "Picture saved", {
      url: `${new URL(c.req.url).origin}/api/v1/image/${id}`,
    });
  } catch (error) {
    return failed(c, "saving picture", error);
  }
};

export const getImage = async (c: Context) => {
  try {
    const image = await c.get("prisma").image.findUnique({ where: { id: c.req.param("id") } });
    if (!image) return jsonResponse(c, 404, "error", "Picture not found");

    return c.body(new Uint8Array(image.data), 200, {
      "Content-Type": image.type,
      "X-Content-Type-Options": "nosniff",
      // a picture never changes, so browsers can keep it for a year
      "Cache-Control": "public, max-age=31536000, immutable",
    });
  } catch (error) {
    return failed(c, "reading picture", error);
  }
};
