import { describe, expect, it, vi, beforeEach } from "vitest";

/* ------------------------------------------------------------------ *
 * Mock the db module so verify logic can be tested in isolation.
 * ------------------------------------------------------------------ */
const dbMock = vi.hoisted(() => ({
  getRegistrationByToken: vi.fn(),
  getRunById: vi.fn(),
  setRegistrationCheckedIn: vi.fn(),
}));

vi.mock("./db", () => dbMock);

import { verifyToken } from "./verify";
import { generateQrDataUrl } from "./qr";
import { assertAdmin, ADMIN_PASSWORD } from "./adminAuth";
import { QR_WINDOW_MS } from "@shared/bcr";
import { makeQrToken } from "./seed";

const now = Date.now();

function reg(overrides: Record<string, unknown> = {}) {
  return {
    id: 1,
    runId: 1,
    playerName: "Test Hooper",
    qrToken: "tok",
    passType: "drop_in",
    paymentStatus: "paid",
    checkedIn: false,
    soloQueue: false,
    squadId: null,
    ...overrides,
  };
}

function run(overrides: Record<string, unknown> = {}) {
  return { id: 1, dayLabel: "Tuesday", runDate: new Date(now), capacity: 30, ...overrides };
}

beforeEach(() => {
  dbMock.getRegistrationByToken.mockReset();
  dbMock.getRunById.mockReset();
  dbMock.setRegistrationCheckedIn.mockReset();
});

describe("verifyToken", () => {
  it("returns invalid/not_found for an unknown token", async () => {
    dbMock.getRegistrationByToken.mockResolvedValue(undefined);
    const r = await verifyToken("nope");
    expect(r.status).toBe("invalid");
    expect(r.reason).toBe("not_found");
  });

  it("returns invalid/unpaid when payment is not collected", async () => {
    dbMock.getRegistrationByToken.mockResolvedValue(reg({ paymentStatus: "unpaid" }));
    dbMock.getRunById.mockResolvedValue(run());
    const r = await verifyToken("tok");
    expect(r.status).toBe("invalid");
    expect(r.reason).toBe("unpaid");
  });

  it("returns invalid/wrong_day when outside the ±24h window", async () => {
    dbMock.getRegistrationByToken.mockResolvedValue(reg());
    dbMock.getRunById.mockResolvedValue(run({ runDate: new Date(now - QR_WINDOW_MS - 60_000) }));
    const r = await verifyToken("tok");
    expect(r.status).toBe("invalid");
    expect(r.reason).toBe("wrong_day");
  });

  it("returns valid for a paid pass within the window", async () => {
    dbMock.getRegistrationByToken.mockResolvedValue(reg());
    dbMock.getRunById.mockResolvedValue(run());
    const r = await verifyToken("tok");
    expect(r.status).toBe("valid");
    expect(r.reason).toBe("ok");
    expect(r.playerName).toBe("Test Hooper");
  });

  it("marks checked-in on consume and blocks re-scan (already_checked_in)", async () => {
    dbMock.getRegistrationByToken.mockResolvedValue(reg());
    dbMock.getRunById.mockResolvedValue(run());
    const first = await verifyToken("tok", true);
    expect(first.status).toBe("valid");
    expect(dbMock.setRegistrationCheckedIn).toHaveBeenCalledWith(1, true);

    // Simulate the now checked-in state on a second scan.
    dbMock.getRegistrationByToken.mockResolvedValue(reg({ checkedIn: true }));
    const second = await verifyToken("tok", true);
    expect(second.status).toBe("invalid");
    expect(second.reason).toBe("already_checked_in");
  });

  it("does not mutate on peek (consume=false)", async () => {
    dbMock.getRegistrationByToken.mockResolvedValue(reg());
    dbMock.getRunById.mockResolvedValue(run());
    await verifyToken("tok", false);
    expect(dbMock.setRegistrationCheckedIn).not.toHaveBeenCalled();
  });
});

describe("generateQrDataUrl", () => {
  it("produces a PNG data URL", async () => {
    const url = await generateQrDataUrl("https://example.com/verify?token=abc");
    expect(url.startsWith("data:image/png;base64,")).toBe(true);
    expect(url.length).toBeGreaterThan(100);
  });
});

describe("assertAdmin", () => {
  it("accepts the correct password", () => {
    expect(() => assertAdmin(ADMIN_PASSWORD)).not.toThrow();
  });
  it("rejects a wrong or empty password", () => {
    expect(() => assertAdmin("wrong")).toThrow();
    expect(() => assertAdmin(undefined)).toThrow();
  });
});

describe("makeQrToken", () => {
  it("returns a unique 24-char token", () => {
    const a = makeQrToken();
    const b = makeQrToken();
    expect(a).toHaveLength(24);
    expect(a).not.toBe(b);
  });
});

describe("crown-month ranking logic", () => {
  // Mirrors the sort used in admin.crownMonth: most wins, tie-break by win%.
  const winPct = (w: number, l: number) => (w + l === 0 ? 0 : w / (w + l));
  const top = <T extends { wins: number; losses: number }>(arr: T[]) =>
    [...arr].sort((a, b) => b.wins - a.wins || winPct(b.wins, b.losses) - winPct(a.wins, a.losses))[0];

  it("picks the squad with the most wins", () => {
    const squads = [
      { name: "A", wins: 10, losses: 6 },
      { name: "B", wins: 14, losses: 3 },
      { name: "C", wins: 12, losses: 5 },
    ];
    expect(top(squads).name).toBe("B");
  });

  it("breaks ties by win percentage", () => {
    const squads = [
      { name: "A", wins: 10, losses: 10 },
      { name: "B", wins: 10, losses: 2 },
    ];
    expect(top(squads).name).toBe("B");
  });
});
