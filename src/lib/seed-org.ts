import { getPrisma } from "./prisma";
import { createSampleJobs, sampleGangs, sampleOperatives, sampleVehicles } from "./sample-data";
import type { LantraModule } from "./types";

export async function seedOrganization(organizationId: string): Promise<void> {
  const prisma = getPrisma();
  const existing = await prisma.job.count({ where: { organizationId } });
  if (existing > 0) return;

  const gangIdMap = new Map<string, string>();

  for (const gang of sampleGangs) {
    const created = await prisma.gang.create({
      data: {
        organizationId,
        name: gang.name,
        callsign: gang.callsign,
      },
    });
    gangIdMap.set(gang.id, created.id);
  }

  for (const operative of sampleOperatives) {
    await prisma.operative.create({
      data: {
        organizationId,
        name: operative.name,
        phone: operative.phone,
        lantraModules: operative.lantraModules as LantraModule[],
        gangId: operative.gangId ? gangIdMap.get(operative.gangId) : null,
      },
    });
  }

  for (const vehicle of sampleVehicles) {
    await prisma.vehicle.create({
      data: {
        organizationId,
        registration: vehicle.registration,
        vehicleType: vehicle.vehicleType,
        gangId: vehicle.gangId ? gangIdMap.get(vehicle.gangId) : null,
      },
    });
  }

  for (const job of createSampleJobs()) {
    const created = await prisma.job.create({
      data: {
        organizationId,
        reference: job.reference,
        clientName: job.clientName,
        postcode: job.postcode,
        streetName: job.streetName,
        usrn: job.usrn,
        startDate: new Date(job.startDate),
        endDate: new Date(job.endDate),
        speedLimitMph: job.speedLimitMph,
        status: job.status,
        tmPlans: {
          create: job.tmPlans.map((plan) => ({
            tmp360PlanId: `${plan.tmp360PlanId}_${organizationId.slice(-6)}`,
            revision: plan.revision,
            status: plan.status,
            pdfUrl: plan.pdfUrl,
            signedOffBy: plan.signedOffBy,
            signedOffAt: plan.signedOffAt ? new Date(plan.signedOffAt) : null,
            signalPhases: plan.signalPhases,
          })),
        },
        pickingItems: {
          create: job.pickingItems.map((item) => ({
            tsrgdCode: item.tsrgdCode,
            description: item.description,
            quantity: item.quantity,
            pickedQuantity: item.pickedQuantity,
            isChecked: item.isChecked,
            vanLoaded: item.vanLoaded,
          })),
        },
      },
    });

    for (const assignment of job.assignments) {
      const gangId = gangIdMap.get(assignment.gangId);
      if (!gangId) continue;
      await prisma.dispatch.create({
        data: {
          jobId: created.id,
          gangId,
          notes: assignment.notes,
        },
      });
    }
  }
}
