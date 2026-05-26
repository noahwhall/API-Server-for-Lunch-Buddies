import express from "express";
import { bookingsRouter } from "./routes/bookings.routes.js";
import { usersRouter } from "./routes/users.routes.js";
import { errorHandler } from "./middleware/error-handler.js";

export function createApp() {
  const app = express();

  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.use("/users", usersRouter);
  app.use("/bookings", bookingsRouter);
  app.use(errorHandler);

  return app;
}
