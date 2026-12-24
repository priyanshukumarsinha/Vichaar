import { createApp } from "./app";
import { prismaMiddleware } from "./middlewares/prismaMiddleware";

export default createApp(prismaMiddleware);
