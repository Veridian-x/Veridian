import express from "express";
import cors    from "cors";
import helmet  from "helmet";
import { router }       from "./routes";
import { errorHandler } from "./middleware/error";

const app  = express();
const PORT = process.env.PORT ?? 4000;

app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN ?? "http://localhost:3000" }));
app.use(express.json());

app.get("/health", (_req, res) => res.json({ status: "ok", service: "veridian-api" }));

app.use("/api/v1", router);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`[veridian:api] listening on http://localhost:${PORT}`);
});

export default app;
