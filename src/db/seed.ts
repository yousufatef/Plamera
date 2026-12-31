import { loadEnvConfig } from "@next/env";
import { and, eq, isNull } from "drizzle-orm";

import { closeDatabase, getDatabase } from "./index";
import { complaintHistory, complaints, news, projects } from "./schema/community";
import { transactions } from "./schema/finance";
import { units, userPermissions, users } from "./schema/residents";
import { developmentNews } from "../features/news/news-data";
import { developmentProjects } from "../features/projects/project-data";

if (process.env.NODE_ENV === "production") throw new Error("Development seed is disabled in production.");
if (process.env.DATABASE_URL) throw new Error("Run the development seed with the URL set in .env.development.local only.");
loadEnvConfig(process.cwd(), true, { info() {}, error() { throw new Error("Could not load development environment."); } });

const operator = "palmera-development-operator";
const reviewer = "palmera-development-reviewer";
const resident = "palmera-development-resident";
const unit = "palmera-development-unit-6";
const complaint = "dbe32d25-8fa7-4cf8-ad52-4758a9d77fd5";

async function seed() {
  await getDatabase().transaction(async (tx) => {
    await tx.insert(units).values([
      { id: unit, street: "شارع النخيل", building: "١٢", number: "٦", maxAccounts: 2 },
      { id: "palmera-development-unit-11", street: "شارع الحديقة", building: "٨", number: "١١", maxAccounts: 2 },
      { id: "palmera-development-unit-3", street: "شارع المدخل", building: "٤", number: "٣", maxAccounts: 2 },
    ]).onConflictDoNothing();

    await tx.insert(users).values([
      { id: operator, name: "موظف تسجيل المساهمات", email: "operator@palmera.invalid" },
      { id: reviewer, name: "مسؤول شؤون السكان", email: "reviewer@palmera.invalid",
        phoneNumber: "+201000000001", phoneNumberVerified: true },
      { id: resident, name: "محمود حسن", email: "resident@palmera.invalid", unitId: unit,
        phoneNumberVerified: true, residencyType: "owner", verificationStatus: "verified",
        privacyAcceptedAt: new Date("2026-12-18T09:00:00Z") },
    ]).onConflictDoNothing();

    await tx.update(users).set({ phoneNumber: "+201000000003", phoneNumberVerified: true })
      .where(and(eq(users.id, operator), isNull(users.phoneNumber)));

    await tx.insert(userPermissions).values([
      { id: "palmera-reviewer-residents", userId: reviewer, permission: "residents.verify" },
      { id: "palmera-reviewer-complaints", userId: reviewer, permission: "complaints.manage" },
      { id: "palmera-reviewer-news", userId: reviewer, permission: "news.publish" },
      { id: "palmera-reviewer-projects", userId: reviewer, permission: "projects.manage" },
      { id: "palmera-operator-finance", userId: operator, permission: "finance.create" },
      { id: "palmera-reviewer-finance", userId: reviewer, permission: "finance.approve" },
      { id: "palmera-reviewer-methods", userId: reviewer, permission: "finance.methods" },
    ]).onConflictDoNothing();

    await tx.insert(news).values(developmentNews.map((item) => ({
      id: item.id, title: item.title, body: item.summary, category: item.category,
      publishedAt: new Date(item.publishedAt + "T09:00:00Z"), approvedBy: reviewer,
    }))).onConflictDoNothing();

    await tx.insert(projects).values(developmentProjects.map((item) => ({
      id: item.id, name: item.title, description: item.summary, category: "مرافق الحي",
      targetCost: item.targetInPiastres, executionPercent: item.executionPercent, status: item.status,
    }))).onConflictDoNothing();

    await tx.insert(transactions).values(developmentProjects.flatMap((item) => item.contributions.map((entry, index) => ({
      id: `palmera-${item.id}-${index + 1}`,
      receiptNo: `PAL-26-${item.id}-${index + 1}`,
      type: "contribution" as const,
      projectId: item.id,
      amount: entry.amountInPiastres,
      userId: resident,
      status: entry.status,
      createdBy: operator,
      approvedBy: entry.status === "approved" ? reviewer : null,
    })))).onConflictDoNothing();

    await tx.insert(transactions).values({
      id: "palmera-expense-lighting-inspection",
      type: "expense",
      amount: BigInt(185_000),
      projectId: "walkway-lighting",
      status: "approved",
      createdBy: operator,
      approvedBy: reviewer,
      reason: "معاينة وحدات الإنارة وقياس الأحمال في الممر الشمالي",
    }).onConflictDoNothing();

    await tx.insert(complaints).values({
      id: complaint, trackingNo: complaint, userId: resident, category: "services",
      description: "وحدة الإنارة عند تقاطع شارع النخيل مع مدخل العمارة ١٢ مطفأة منذ مساء الخميس.",
      location: "شارع النخيل، أمام العمارة ١٢", status: "under_review", hideName: true,
    }).onConflictDoNothing();
    await tx.insert(complaintHistory).values({
      id: "a3bc877d-b32c-4db0-9dc6-d14dad6ee94a", complaintId: complaint,
      fromStatus: "submitted", toStatus: "under_review", changedBy: reviewer,
    }).onConflictDoNothing();
  });
  console.log("Development data seeded.");
}

seed().catch(() => {
  console.error("Development seed failed. Verify that the development migrations are applied.");
  process.exitCode = 1;
}).finally(closeDatabase);
