import { COOKIE_NAME } from "@shared/const";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { assertAdmin } from "./adminAuth";
import * as db from "./db";
import { buildRegistrationEmail, sendEmail } from "./email";
import { generateQrDataUrl } from "./qr";
import { makeQrToken, runSeed } from "./seed";
import { verifyToken } from "./verify";

const adminInput = z.object({ password: z.string() });

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  /* ------------------------------- Public -------------------------------- */

  seed: publicProcedure.mutation(() => runSeed(false)),

  runs: router({
    list: publicProcedure.query(async () => {
      const runs = await db.listUpcomingRuns();
      const withCounts = await Promise.all(
        runs.map(async run => {
          const count = await db.countRegistrationsForRun(run.id);
          return { ...run, registered: count, spotsLeft: Math.max(0, run.capacity - count) };
        }),
      );
      return withCounts;
    }),
    get: publicProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      const run = await db.getRunById(input.id);
      if (!run) throw new TRPCError({ code: "NOT_FOUND" });
      const count = await db.countRegistrationsForRun(run.id);
      return { ...run, registered: count, spotsLeft: Math.max(0, run.capacity - count) };
    }),
  }),

  squads: router({
    list: publicProcedure.query(() => db.listSquads()),
    register: publicProcedure
      .input(
        z.object({
          name: z.string().min(2).max(80),
          colorStripe: z.string().min(4).max(16),
          captainName: z.string().min(2).max(120),
          captainEmail: z.string().email().optional().or(z.literal("")),
          captainPhone: z.string().max(40).optional().or(z.literal("")),
        }),
      )
      .mutation(async ({ input }) => {
        const squad = await db.createSquad({
          name: input.name,
          colorStripe: input.colorStripe,
          captainName: input.captainName,
          captainEmail: input.captainEmail || null,
          captainPhone: input.captainPhone || null,
        });
        return squad;
      }),
  }),

  players: router({
    list: publicProcedure.query(() => db.listPlayers()),
  }),

  leaderboard: router({
    // Records are monthly-scoped by design: they accumulate over the current
    // month and are archived + reset to 0-0 via admin.crownMonth on the 1st.
    // The scope label reflects the active month the live board represents.
    scope: publicProcedure.query(() => ({
      monthLabel: new Date().toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" }),
    })),
    teams: publicProcedure.query(() => db.listSquads()),
    individuals: publicProcedure.query(() => db.listPlayers()),
    champions: publicProcedure.query(() => db.listChampions()),
  }),

  registrations: router({
    create: publicProcedure
      .input(
        z.object({
          runId: z.number(),
          playerName: z.string().min(2).max(120),
          playerEmail: z.string().email().optional().or(z.literal("")),
          playerPhone: z.string().max(40).optional().or(z.literal("")),
          passType: z.enum(["drop_in", "member"]),
          soloQueue: z.boolean().default(false),
          squadId: z.number().optional(),
          origin: z.string().optional(),
        }),
      )
      .mutation(async ({ input }) => {
        const run = await db.getRunById(input.runId);
        if (!run) throw new TRPCError({ code: "NOT_FOUND", message: "Run not found" });
        const count = await db.countRegistrationsForRun(run.id);
        if (count >= run.capacity) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "This run is full (30-player cap reached)." });
        }
        const token = makeQrToken();
        const reg = await db.createRegistration({
          runId: input.runId,
          playerName: input.playerName,
          playerEmail: input.playerEmail || null,
          playerPhone: input.playerPhone || null,
          qrToken: token,
          passType: input.passType,
          soloQueue: input.soloQueue,
          squadId: input.squadId ?? null,
        });
        const origin = input.origin?.replace(/\/+$/, "") || "";
        const verifyUrl = `${origin}/verify?token=${token}`;
        const qrDataUrl = await generateQrDataUrl(verifyUrl);

        // Fire-and-forget confirmation email (placeholder unless RESEND_API_KEY set).
        if (input.playerEmail) {
          const { subject, html } = buildRegistrationEmail({
            playerName: input.playerName,
            dayLabel: run.dayLabel,
            verifyUrl,
            passType: input.passType,
          });
          void sendEmail({ to: input.playerEmail, subject, html });
        }

        return { registration: reg, qrDataUrl, verifyUrl, token };
      }),
    getByToken: publicProcedure.input(z.object({ token: z.string() })).query(async ({ input }) => {
      const reg = await db.getRegistrationByToken(input.token);
      if (!reg) throw new TRPCError({ code: "NOT_FOUND" });
      const run = await db.getRunById(reg.runId);
      return { registration: reg, run };
    }),
  }),

  openGym: router({
    book: publicProcedure
      .input(
        z.object({
          name: z.string().min(2).max(120),
          email: z.string().email().optional().or(z.literal("")),
          phone: z.string().max(40).optional().or(z.literal("")),
          bookingDate: z.number(),
          startTime: z.string().min(1).max(20),
          hours: z.number().min(1).max(8),
          notes: z.string().max(500).optional().or(z.literal("")),
        }),
      )
      .mutation(async ({ input }) => {
        return db.createOpenGymBooking({
          name: input.name,
          email: input.email || null,
          phone: input.phone || null,
          bookingDate: new Date(input.bookingDate),
          startTime: input.startTime,
          hours: input.hours,
          notes: input.notes || null,
        });
      }),
  }),

  /* ----------------------------- Verify (staff) -------------------------- */

  verify: router({
    peek: publicProcedure.input(z.object({ token: z.string() })).query(({ input }) => verifyToken(input.token, false)),
    consume: publicProcedure
      .input(z.object({ token: z.string(), password: z.string() }))
      .mutation(({ input }) => {
        assertAdmin(input.password);
        return verifyToken(input.token, true);
      }),
  }),

  /* -------------------------------- Admin -------------------------------- */

  admin: router({
    login: publicProcedure.input(adminInput).mutation(({ input }) => {
      assertAdmin(input.password);
      return { ok: true } as const;
    }),

    // Door tab — registrations for a given run
    door: publicProcedure
      .input(adminInput.extend({ runId: z.number() }))
      .query(async ({ input }) => {
        assertAdmin(input.password);
        const run = await db.getRunById(input.runId);
        const regs = await db.listRegistrationsForRun(input.runId);
        return {
          run,
          registrations: regs,
          headcount: regs.length,
          checkedInCount: regs.filter(r => r.checkedIn).length,
          paidCount: regs.filter(r => r.paymentStatus === "paid").length,
        };
      }),

    setPayment: publicProcedure
      .input(adminInput.extend({ id: z.number(), status: z.enum(["unpaid", "paid"]) }))
      .mutation(({ input }) => {
        assertAdmin(input.password);
        return db.setRegistrationPayment(input.id, input.status);
      }),

    setCheckedIn: publicProcedure
      .input(adminInput.extend({ id: z.number(), checkedIn: z.boolean() }))
      .mutation(({ input }) => {
        assertAdmin(input.password);
        return db.setRegistrationCheckedIn(input.id, input.checkedIn);
      }),

    // Rec tab — adjust W-L
    setSquadRecord: publicProcedure
      .input(adminInput.extend({ id: z.number(), wins: z.number().min(0), losses: z.number().min(0) }))
      .mutation(({ input }) => {
        assertAdmin(input.password);
        return db.updateSquadRecord(input.id, input.wins, input.losses);
      }),

    setPlayerRecord: publicProcedure
      .input(adminInput.extend({ id: z.number(), wins: z.number().min(0), losses: z.number().min(0) }))
      .mutation(async ({ input }) => {
        assertAdmin(input.password);
        await db.updatePlayerRecord(input.id, input.wins, input.losses);
        return { ok: true } as const;
      }),

    // Crown the Month — archive winners, reset records
    crownMonth: publicProcedure.input(adminInput).mutation(async ({ input }) => {
      assertAdmin(input.password);
      const squads = await db.listSquads();
      const players = await db.listPlayers();
      const winPct = (w: number, l: number) => (w + l === 0 ? 0 : w / (w + l));
      const topSquad = [...squads].sort(
        (a, b) => b.wins - a.wins || winPct(b.wins, b.losses) - winPct(a.wins, a.losses),
      )[0];
      const topPlayer = [...players].sort(
        (a, b) => b.wins - a.wins || winPct(b.wins, b.losses) - winPct(a.wins, a.losses),
      )[0];

      const monthLabel = new Date().toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
      await db.createChampion({
        monthLabel,
        topSquadName: topSquad?.name ?? null,
        topSquadRecord: topSquad ? `${topSquad.wins}-${topSquad.losses}` : null,
        topPlayerName: topPlayer?.name ?? null,
        topPlayerRecord: topPlayer ? `${topPlayer.wins}-${topPlayer.losses}` : null,
      });
      await db.resetAllSquadRecords();
      await db.resetAllPlayerRecords();
      return { ok: true, monthLabel } as const;
    }),

    // Open gym management
    openGymList: publicProcedure.input(adminInput).query(({ input }) => {
      assertAdmin(input.password);
      return db.listOpenGymBookings();
    }),

    setOpenGymStatus: publicProcedure
      .input(
        adminInput.extend({
          id: z.number(),
          status: z.enum(["requested", "confirmed", "completed", "cancelled"]),
          paymentStatus: z.enum(["unpaid", "paid"]).optional(),
        }),
      )
      .mutation(({ input }) => {
        assertAdmin(input.password);
        return db.setOpenGymStatus(input.id, input.status, input.paymentStatus);
      }),
  }),
});

export type AppRouter = typeof appRouter;
