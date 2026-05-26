import type { NextFunction, Request, Response } from "express";
import { AppError } from "../errors.js";
import { prisma } from "../prisma.js";

declare global {
  namespace Express {
    interface Request {
      currentUser?: {
        id: number;
        name: string;
        email: string;
      };
    }
  }
}

export async function currentUser(req: Request, _res: Response, next: NextFunction) {
  try {
    const nameHeader = req.header("USER_NAME");
    const emailHeader = req.header("USER_EMAIL");

    const name = typeof nameHeader === "string" ? nameHeader.trim() : "";
    const email = typeof emailHeader === "string" ? emailHeader.trim().toLowerCase() : "";

    if (!name || !email) {
      throw new AppError(401, "USER_NAME and USER_EMAIL headers are required.");
    }

    const user = await prisma.user.upsert({
      where: { email },
      update: { name },
      create: { name, email },
      select: { id: true, name: true, email: true }
    });

    req.currentUser = user;
    next();
  } catch (error) {
    next(error);
  }
}
