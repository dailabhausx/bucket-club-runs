import { boolean, int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Squads — teams of 5 registered for the runs. Ranked by W-L.
 */
export const squads = mysqlTable("squads", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 80 }).notNull(),
  /** Hex color for the squad's color stripe, e.g. #2F6BFF */
  colorStripe: varchar("colorStripe", { length: 16 }).notNull().default("#2F6BFF"),
  captainName: varchar("captainName", { length: 120 }).notNull(),
  captainEmail: varchar("captainEmail", { length: 320 }),
  captainPhone: varchar("captainPhone", { length: 40 }),
  wins: int("wins").notNull().default(0),
  losses: int("losses").notNull().default(0),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Squad = typeof squads.$inferSelect;
export type InsertSquad = typeof squads.$inferInsert;

/**
 * Players — individuals tracked on the individual leaderboard.
 * A player may belong to a squad (squadId) or be a solo-queue player (null).
 */
export const players = mysqlTable("players", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  email: varchar("email", { length: 320 }),
  squadId: int("squadId"),
  wins: int("wins").notNull().default(0),
  losses: int("losses").notNull().default(0),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Player = typeof players.$inferSelect;
export type InsertPlayer = typeof players.$inferInsert;

/**
 * Runs — scheduled open-run nights (Tuesday / Friday). 30-player cap each.
 */
export const runs = mysqlTable("runs", {
  id: int("id").autoincrement().primaryKey(),
  /** UTC timestamp of the run start time */
  runDate: timestamp("runDate").notNull(),
  /** "Tuesday" | "Friday" label for convenience */
  dayLabel: varchar("dayLabel", { length: 20 }).notNull(),
  startTime: varchar("startTime", { length: 20 }).notNull().default("7:00 PM"),
  endTime: varchar("endTime", { length: 20 }).notNull().default("10:00 PM"),
  capacity: int("capacity").notNull().default(30),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Run = typeof runs.$inferSelect;
export type InsertRun = typeof runs.$inferInsert;

/**
 * Registrations — a player registering for a specific run.
 * Generates a unique QR token. Payment is staff-verified.
 */
export const registrations = mysqlTable("registrations", {
  id: int("id").autoincrement().primaryKey(),
  runId: int("runId").notNull(),
  playerName: varchar("playerName", { length: 120 }).notNull(),
  playerEmail: varchar("playerEmail", { length: 320 }),
  playerPhone: varchar("playerPhone", { length: 40 }),
  /** Unique token embedded in the QR code */
  qrToken: varchar("qrToken", { length: 64 }).notNull().unique(),
  /** drop_in ($15) or member ($70/mo) */
  passType: mysqlEnum("passType", ["drop_in", "member"]).notNull().default("drop_in"),
  /** solo-queue flag: placed on a team that night */
  soloQueue: boolean("soloQueue").notNull().default(false),
  squadId: int("squadId"),
  /** UNPAID until staff verifies payment */
  paymentStatus: mysqlEnum("paymentStatus", ["unpaid", "paid"]).notNull().default("unpaid"),
  /** Checked in at door */
  checkedIn: boolean("checkedIn").notNull().default(false),
  checkedInAt: timestamp("checkedInAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Registration = typeof registrations.$inferSelect;
export type InsertRegistration = typeof registrations.$inferInsert;

/**
 * Open Gym bookings — $50/hr court rental outside run nights.
 */
export const openGymBookings = mysqlTable("openGymBookings", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 40 }),
  /** UTC timestamp of requested booking */
  bookingDate: timestamp("bookingDate").notNull(),
  startTime: varchar("startTime", { length: 20 }).notNull(),
  hours: int("hours").notNull().default(1),
  notes: text("notes"),
  status: mysqlEnum("status", ["requested", "confirmed", "completed", "cancelled"]).notNull().default("requested"),
  paymentStatus: mysqlEnum("paymentStatus", ["unpaid", "paid"]).notNull().default("unpaid"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type OpenGymBooking = typeof openGymBookings.$inferSelect;
export type InsertOpenGymBooking = typeof openGymBookings.$inferInsert;

/**
 * Champions — Hall of Champions. Archived monthly belt holders.
 */
export const champions = mysqlTable("champions", {
  id: int("id").autoincrement().primaryKey(),
  /** e.g. "May 2026" */
  monthLabel: varchar("monthLabel", { length: 40 }).notNull(),
  topSquadName: varchar("topSquadName", { length: 80 }),
  topSquadRecord: varchar("topSquadRecord", { length: 20 }),
  topPlayerName: varchar("topPlayerName", { length: 120 }),
  topPlayerRecord: varchar("topPlayerRecord", { length: 20 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Champion = typeof champions.$inferSelect;
export type InsertChampion = typeof champions.$inferInsert;
