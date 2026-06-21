import { desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  champions,
  InsertChampion,
  InsertOpenGymBooking,
  InsertPlayer,
  InsertRegistration,
  InsertRun,
  InsertSquad,
  InsertUser,
  openGymBookings,
  players,
  registrations,
  runs,
  squads,
  users,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

function requireDb() {
  if (!process.env.DATABASE_URL) {
    throw new Error("Database not available");
  }
  return getDb().then(db => {
    if (!db) throw new Error("Database not available");
    return db;
  });
}

/* ----------------------------- Users (auth) ----------------------------- */

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = { openId: user.openId };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

/* ------------------------------- Squads -------------------------------- */

export async function listSquads() {
  const db = await requireDb();
  return db.select().from(squads).where(eq(squads.active, true));
}

export async function createSquad(data: InsertSquad) {
  const db = await requireDb();
  const result = await db.insert(squads).values(data);
  const insertId = (result as unknown as { insertId: number }[])[0]?.insertId
    ?? (result as unknown as { insertId: number }).insertId;
  return getSquadById(Number(insertId));
}

export async function getSquadById(id: number) {
  const db = await requireDb();
  const rows = await db.select().from(squads).where(eq(squads.id, id)).limit(1);
  return rows[0];
}

export async function updateSquadRecord(id: number, wins: number, losses: number) {
  const db = await requireDb();
  await db.update(squads).set({ wins, losses }).where(eq(squads.id, id));
  return getSquadById(id);
}

export async function resetAllSquadRecords() {
  const db = await requireDb();
  await db.update(squads).set({ wins: 0, losses: 0 });
}

/* ------------------------------- Players ------------------------------- */

export async function listPlayers() {
  const db = await requireDb();
  return db.select().from(players).where(eq(players.active, true));
}

export async function createPlayer(data: InsertPlayer) {
  const db = await requireDb();
  const result = await db.insert(players).values(data);
  const insertId = (result as unknown as { insertId: number }[])[0]?.insertId
    ?? (result as unknown as { insertId: number }).insertId;
  const rows = await db.select().from(players).where(eq(players.id, Number(insertId))).limit(1);
  return rows[0];
}

export async function updatePlayerRecord(id: number, wins: number, losses: number) {
  const db = await requireDb();
  await db.update(players).set({ wins, losses }).where(eq(players.id, id));
}

export async function resetAllPlayerRecords() {
  const db = await requireDb();
  await db.update(players).set({ wins: 0, losses: 0 });
}

/* -------------------------------- Runs --------------------------------- */

export async function listUpcomingRuns() {
  const db = await requireDb();
  return db.select().from(runs).where(eq(runs.active, true)).orderBy(runs.runDate);
}

export async function getRunById(id: number) {
  const db = await requireDb();
  const rows = await db.select().from(runs).where(eq(runs.id, id)).limit(1);
  return rows[0];
}

export async function createRun(data: InsertRun) {
  const db = await requireDb();
  const result = await db.insert(runs).values(data);
  const insertId = (result as unknown as { insertId: number }[])[0]?.insertId
    ?? (result as unknown as { insertId: number }).insertId;
  return getRunById(Number(insertId));
}

export async function countRegistrationsForRun(runId: number) {
  const db = await requireDb();
  const rows = await db.select().from(registrations).where(eq(registrations.runId, runId));
  return rows.length;
}

/* ---------------------------- Registrations ---------------------------- */

export async function createRegistration(data: InsertRegistration) {
  const db = await requireDb();
  const result = await db.insert(registrations).values(data);
  const insertId = (result as unknown as { insertId: number }[])[0]?.insertId
    ?? (result as unknown as { insertId: number }).insertId;
  return getRegistrationById(Number(insertId));
}

export async function getRegistrationById(id: number) {
  const db = await requireDb();
  const rows = await db.select().from(registrations).where(eq(registrations.id, id)).limit(1);
  return rows[0];
}

export async function getRegistrationByToken(token: string) {
  const db = await requireDb();
  const rows = await db.select().from(registrations).where(eq(registrations.qrToken, token)).limit(1);
  return rows[0];
}

export async function listRegistrationsForRun(runId: number) {
  const db = await requireDb();
  return db.select().from(registrations).where(eq(registrations.runId, runId)).orderBy(registrations.createdAt);
}

export async function setRegistrationPayment(id: number, status: "unpaid" | "paid") {
  const db = await requireDb();
  await db.update(registrations).set({ paymentStatus: status }).where(eq(registrations.id, id));
  return getRegistrationById(id);
}

export async function setRegistrationCheckedIn(id: number, checkedIn: boolean) {
  const db = await requireDb();
  await db
    .update(registrations)
    .set({ checkedIn, checkedInAt: checkedIn ? new Date() : null })
    .where(eq(registrations.id, id));
  return getRegistrationById(id);
}

/* --------------------------- Open Gym bookings ------------------------- */

export async function createOpenGymBooking(data: InsertOpenGymBooking) {
  const db = await requireDb();
  const result = await db.insert(openGymBookings).values(data);
  const insertId = (result as unknown as { insertId: number }[])[0]?.insertId
    ?? (result as unknown as { insertId: number }).insertId;
  const rows = await db.select().from(openGymBookings).where(eq(openGymBookings.id, Number(insertId))).limit(1);
  return rows[0];
}

export async function listOpenGymBookings() {
  const db = await requireDb();
  return db.select().from(openGymBookings).orderBy(desc(openGymBookings.bookingDate));
}

export async function setOpenGymStatus(
  id: number,
  status: "requested" | "confirmed" | "completed" | "cancelled",
  paymentStatus?: "unpaid" | "paid",
) {
  const db = await requireDb();
  const set: Record<string, unknown> = { status };
  if (paymentStatus) set.paymentStatus = paymentStatus;
  await db.update(openGymBookings).set(set).where(eq(openGymBookings.id, id));
  const rows = await db.select().from(openGymBookings).where(eq(openGymBookings.id, id)).limit(1);
  return rows[0];
}

/* ------------------------------ Champions ------------------------------ */

export async function listChampions() {
  const db = await requireDb();
  return db.select().from(champions).orderBy(desc(champions.createdAt));
}

export async function createChampion(data: InsertChampion) {
  const db = await requireDb();
  await db.insert(champions).values(data);
}

/* ------------------------------ Seed check ----------------------------- */

export async function isSeeded() {
  const db = await requireDb();
  const rows = await db.select().from(squads).limit(1);
  return rows.length > 0;
}
