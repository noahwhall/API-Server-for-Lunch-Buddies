import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export const demoUsers = [
  { name: "Alice Johnson", email: "alice.johnson@megacorp.test" },
  { name: "Ben Carter", email: "ben.carter@megacorp.test" },
  { name: "Carla Gomez", email: "carla.gomez@megacorp.test" },
  { name: "Dev Patel", email: "dev.patel@megacorp.test" },
  { name: "Emma Smith", email: "emma.smith@megacorp.test" },
  { name: "Finn O'Brien", email: "finn.obrien@megacorp.test" },
  { name: "Grace Lee", email: "grace.lee@megacorp.test" },
  { name: "Hana Kim", email: "hana.kim@megacorp.test" },
  { name: "Ivan Novak", email: "ivan.novak@megacorp.test" },
  { name: "Jules Martin", email: "jules.martin@megacorp.test" }
];

export async function seedDemoUsers(client: PrismaClient) {
  for (const user of demoUsers) {
    // Upsert keeps repeated seed runs harmless while preserving existing bookings.
    await client.user.upsert({
      where: { email: user.email },
      update: { name: user.name },
      create: user
    });
  }
}

async function main() {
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
