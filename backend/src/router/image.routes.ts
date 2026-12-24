import { Hono } from "hono";
import { getImage, uploadImage } from "../controller/image.controller";
import { authMiddleware } from "../middlewares/authMiddleware";

type Bindings = {
  DATABASE_URL: string;
  JWT_SECRET: string;
};

const image = new Hono<{ Bindings: Bindings }>();

image.post("/", authMiddleware, uploadImage);

image.get("/:id", getImage);

export { image };
