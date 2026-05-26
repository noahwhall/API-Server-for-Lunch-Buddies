import { Router } from "express";
import { currentUser } from "../middleware/current-user.js";
import { createBookingSchema } from "../schemas/bookings.schema.js";
import {
  cancelBooking,
  createRandomBooking,
  listBookingsForUser
} from "../services/bookings.service.js";
import { AppError } from "../errors.js";

export const bookingsRouter = Router();

bookingsRouter.use(currentUser);

bookingsRouter.get("/", async (req, res, next) => {
  try {
    const bookings = await listBookingsForUser(req.currentUser!.id);
    res.json({ bookings });
  } catch (error) {
    next(error);
  }
});

bookingsRouter.post("/", async (req, res, next) => {
  try {
    const body = createBookingSchema.parse(req.body);
    const booking = await createRandomBooking(req.currentUser!.id, body.date);
    res.status(201).json({ booking });
  } catch (error) {
    next(error);
  }
});

bookingsRouter.delete("/:id", async (req, res, next) => {
  try {
    const bookingId = Number(req.params.id);

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      throw new AppError(400, "Booking id must be a positive integer.");
    }

    const booking = await cancelBooking(req.currentUser!.id, bookingId);
    res.json({ booking });
  } catch (error) {
    next(error);
  }
});
