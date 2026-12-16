import { hasClerk, hasDatabase } from "./env";
import { DEMO_ORG_ID, DEMO_ORG_NAME } from "./sample-data";
import type { TenantContext } from "./types";

const SEED_ORG_CLERK_ID = "seed_demo_org";

async function ensureSeedOrg(): Promise<{ id: string; name: string }> {
  const { getPrisma } = await import("./prisma");
  const prisma = getPrisma();
  const organization = await prisma.organization.upsert({
    where: { clerkOrgId: SEED_ORG_CLERK_ID },
    update: {},
    create: { clerkOrgId: SEED_ORG_CLERK_ID, name: DEMO_ORG_NAME },
  });
  const jobCount = await prisma.job.count({ where: { organizationId: organization.id } });
  if (jobCount === 0) {
    const { seedOrganization } = await import("./seed-org");
    await seedOrganization(organization.id);
  }
  return organization;
}

export async function getTenant(): Promise<TenantContext> {
  const databaseEnabled = hasDatabase();
  const clerkEnabled = hasClerk();

  if (!databaseEnabled) {
    return {
      organizationId: DEMO_ORG_ID,
      organizationName: DEMO_ORG_NAME,
      mode: "demo",
      clerkEnabled,
      databaseEnabled,
    };
  }

  if (!clerkEnabled) {
    const organization = await ensureSeedOrg();
    return {
      organizationId: organization.id,
      organizationName: organization.name,
      mode: "demo",
      clerkEnabled,
      databaseEnabled,
    };
  }

  const { auth } = await import("@clerk/nextjs/server");
  const session = await auth();
  if (!session.userId) {
    throw new Error("UNAUTHENTICATED");
  }

  const { getPrisma } = await import("./prisma");
  const prisma = getPrisma();
  const clerkOrgId = session.orgId || session.userId;
  const organization = await prisma.organization.upsert({
    where: { clerkOrgId },
    update: {},
    create: {
      clerkOrgId,
      name: session.orgSlug || "Operate360 tenant",
    },
  });

  const jobCount = await prisma.job.count({ where: { organizationId: organization.id } });
  if (jobCount === 0) {
    const { seedOrganization } = await import("./seed-org");
    await seedOrganization(organization.id);
  }

  return {
    organizationId: organization.id,
    organizationName: organization.name,
    mode: "live",
    clerkEnabled,
    databaseEnabled,
  };
}

export async function requireTenant(): Promise<TenantContext> {
  return getTenant();
}
