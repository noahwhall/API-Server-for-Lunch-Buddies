import type { Booking, User } from "@prisma/client";
import { AppError } from "../errors.js";
import { prisma } from "../prisma.js";

type BookingWithUsers = Booking & {
  requester: Pick<User, "id" | "name" | "email">;
  buddy: Pick<User, "id" | "name" | "email">;
};

export function formatBooking(booking: BookingWithUsers, currentUserId?: number) {
  const otherUser =
    currentUserId === booking.requesterId
      ? booking.buddy
      : currentUserId === booking.buddyId
        ? booking.requester
        : undefined;

  return {
    id: booking.id,
    date: booking.date,
    requester: booking.requester,
    buddy: booking.buddy,
    lunchBuddy: otherUser,
    cancelledAt: booking.cancelledAt,
    createdAt: booking.createdAt
  };
}

export async function listBookingsForUser(userId: number) {
  const bookings = await prisma.booking.findMany({
    where: {
      cancelledAt: null,
      OR: [{ requesterId: userId }, { buddyId: userId }]
    },
    include: {
      requester: { select: { id: true, name: true, email: true } },
      buddy: { select: { id: true, name: true, email: true } }
    },
    orderBy: [{ date: "asc" }, { id: "asc" }]
  });

  return bookings.map((booking) => formatBooking(booking, userId));
}

export async function createRandomBooking(userId: number, date: string) {
  return prisma.$transaction(async (tx) => {
    const existingBookings = await tx.booking.findMany({
      where: {
        date,
        cancelledAt: null
      },
      select: {
        requesterId: true,
        buddyId: true
      }
    });

    const bookedUserIds = new Set<number>();
    for (const booking of existingBookings) {
      bookedUserIds.add(booking.requesterId);
      bookedUserIds.add(booking.buddyId);
    }

    if (bookedUserIds.has(userId)) {
      throw new AppError(409, "You already have a lunch buddy booking for this date.");
    }

    const availableUsers = await tx.user.findMany({
      where: {
        id: {
          not: userId,
          notIn: [...bookedUserIds]
        }
      },
      select: {
        id: true
      }
    });

    if (availableUsers.length === 0) {
      throw new AppError(409, "No available lunch buddies for this date.");
    }

    const buddy = availableUsers[Math.floor(Math.random() * availableUsers.length)];

    const booking = await tx.booking.create({
      data: {
        date,
        requesterId: userId,
        buddyId: buddy.id
      },
      include: {
        requester: { select: { id: true, name: true, email: true } },
        buddy: { select: { id: true, name: true, email: true } }
      }
    });

    return formatBooking(booking, userId);
  });
}

export async function cancelBooking(userId: number, bookingId: number) {
  const booking = await prisma.booking.findFirst({
    where: {
      id: bookingId,
      cancelledAt: null,
      OR: [{ requesterId: userId }, { buddyId: userId }]
    }
  });

  if (!booking) {
    throw new AppError(404, "Active booking not found.");
  }

  const cancelledBooking = await prisma.booking.update({
    where: { id: booking.id },
    data: { cancelledAt: new Date() },
    include: {
      requester: { select: { id: true, name: true, email: true } },
      buddy: { select: { id: true, name: true, email: true } }
    }
  });

  return formatBooking(cancelledBooking, userId);
}
