import { nanoid } from "nanoid";
import {
  createChampion,
  createPlayer,
  createRun,
  createSquad,
  getDb,
  isSeeded,
} from "./db";

/** Returns the next given weekday (0=Sun..6=Sat) at the given hour (UTC). If today matches, returns today. */
function nextWeekday(weekday: number, hour = 23): Date {
  const d = new Date();
  const diff = (weekday - d.getUTCDay() + 7) % 7; // 0 = today
  d.setUTCDate(d.getUTCDate() + diff);
  d.setUTCHours(hour, 0, 0, 0);
  return d;
}

const SAMPLE_SQUADS = [
  { name: "Night Shift", colorStripe: "#2F6BFF", captainName: "Marcus Vaughn", wins: 14, losses: 3 },
  { name: "Rim Reapers", colorStripe: "#F2731C", captainName: "Andre Cole", wins: 12, losses: 5 },
  { name: "Goldblooded", colorStripe: "#C8A96E", captainName: "Tre Sullivan", wins: 10, losses: 6 },
  { name: "Late Checkout", colorStripe: "#8E44FF", captainName: "Devin Park", wins: 8, losses: 8 },
  { name: "Cold Bloods", colorStripe: "#1ABC9C", captainName: "Jordan Reyes", wins: 5, losses: 11 },
];

const SAMPLE_PLAYERS = [
  { name: "Marcus Vaughn", wins: 41, losses: 9 },
  { name: "Andre Cole", wins: 36, losses: 14 },
  { name: "Tre Sullivan", wins: 30, losses: 16 },
  { name: "Devin Park", wins: 24, losses: 22 },
  { name: "Jordan Reyes", wins: 18, losses: 28 },
  { name: "Kayden Brooks", wins: 33, losses: 12 },
  { name: "Malik Turner", wins: 27, losses: 19 },
  { name: "Sean Whitlock", wins: 15, losses: 25 },
];

export async function runSeed(force = false): Promise<{ seeded: boolean }> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  if (!force && (await isSeeded())) {
    return { seeded: false };
  }

  // Squads
  const createdSquads: { id: number; name: string }[] = [];
  for (const s of SAMPLE_SQUADS) {
    const squad = await createSquad({
      name: s.name,
      colorStripe: s.colorStripe,
      captainName: s.captainName,
      wins: s.wins,
      losses: s.losses,
    });
    if (squad) createdSquads.push({ id: squad.id, name: squad.name });
  }

  // Players (assign first 5 to squads, rest solo)
  for (let i = 0; i < SAMPLE_PLAYERS.length; i++) {
    const p = SAMPLE_PLAYERS[i];
    await createPlayer({
      name: p.name,
      wins: p.wins,
      losses: p.losses,
      squadId: createdSquads[i]?.id ?? null,
    });
  }

  // Runs — next Tuesday (2) and next Friday (5)
  await createRun({
    runDate: nextWeekday(2),
    dayLabel: "Tuesday",
    startTime: "7:00 PM",
    endTime: "10:00 PM",
    capacity: 30,
  });
  await createRun({
    runDate: nextWeekday(5),
    dayLabel: "Friday",
    startTime: "7:00 PM",
    endTime: "10:00 PM",
    capacity: 30,
  });

  // Past champion in Hall of Champions
  await createChampion({
    monthLabel: "May 2026",
    topSquadName: "Night Shift",
    topSquadRecord: "18-2",
    topPlayerName: "Marcus Vaughn",
    topPlayerRecord: "52-6",
  });

  return { seeded: true };
}

/** Generates a unique QR token for a registration. */
export function makeQrToken(): string {
  return nanoid(24);
}
