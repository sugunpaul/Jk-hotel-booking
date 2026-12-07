// Seeds the four confirmed room categories. Safe to run repeatedly (upsert by slug).
// `capacity` and `totalUnits` are PLACEHOLDERS: replace them with the hotel's real figures.
import { config } from "dotenv";
import { ROOM_CATALOG } from "../src/lib/room-catalog";
import { createPrismaClient } from "../src/lib/server/prisma-client";

config({ path: [".env.local", ".env"], quiet: true });

const PLACEHOLDER_DETAILS: Record<string, { capacity: number; totalUnits: number }> = {
  "deluxe-room": { capacity: 2, totalUnits: 5 },
  "executive-room": { capacity: 2, totalUnits: 5 },
  "premium-room": { capacity: 3, totalUnits: 5 },
  "family-suite": { capacity: 4, totalUnits: 5 },
};

async function main() {
  const prisma = createPrismaClient();
  try {
    for (const room of ROOM_CATALOG) {
      const details = PLACEHOLDER_DETAILS[room.slug];
      await prisma.room.upsert({
        where: { slug: room.slug },
        update: { name: room.title },
        create: { slug: room.slug, name: room.title, ...details },
      });
    }
    console.log(`Seeded ${ROOM_CATALOG.length} rooms.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
