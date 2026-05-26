import { Router } from "express";
import { prisma } from "../prisma.js";

export const usersRouter = Router();

usersRouter.get("/", async (_req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true
      },
      orderBy: {
        name: "asc"
      }
    });

    res.json({ users });
  } catch (error) {
    next(error);
  }
});
