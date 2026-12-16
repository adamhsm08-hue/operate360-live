import { PrismaClient } from "@prisma/client";
import { seedOrganization } from "../src/lib/seed-org";

const prisma = new PrismaClient();

async function main() {
  const organization = await prisma.organization.upsert({
    where: { clerkOrgId: "seed_demo_org" },
    update: {},
    create: {
      clerkOrgId: "seed_demo_org",
      name: "East Anglia TM Ltd",
    },
  });
  await seedOrganization(organization.id);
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
