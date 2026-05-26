import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { seedDemoUsers } from "./seed.js";

const prisma = new PrismaClient();

async function main() {
  await prisma.booking.deleteMany();
  await prisma.user.deleteMany();
  await seedDemoUsers(prisma);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
