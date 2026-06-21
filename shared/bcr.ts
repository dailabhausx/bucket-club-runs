/** Shared BCR business constants used across client + server. */

export const PRICING = {
  dropIn: 15,
  membershipMonthly: 70,
  openGymHourly: 50,
  openGymStandardRate: 70,
  openGymStandardRateLow: 65,
} as const;

export const RUN = {
  capacity: 30,
  teamsPerNight: 6,
  playersPerTeam: 5,
  gameTo: 21,
  courts: 2,
} as const;

/** Placeholder BCR Stripe payment link — swap for the live link any time. */
export const STRIPE_LINKS = {
  dropIn: "https://buy.stripe.com/test_bcr_dropin",
  membership: "https://buy.stripe.com/test_bcr_membership",
  openGym: "https://buy.stripe.com/test_bcr_opengym",
} as const;

/** Email sender placeholder (Resend). */
export const EMAIL_SENDER = "mobuckets@bucketclub.com";

/** ±24h validity window for QR scans, in milliseconds. */
export const QR_WINDOW_MS = 24 * 60 * 60 * 1000;

export type VerifyResult = {
  status: "valid" | "invalid";
  reason:
    | "ok"
    | "unpaid"
    | "already_checked_in"
    | "wrong_day"
    | "not_found";
  message: string;
  playerName?: string;
  passType?: "drop_in" | "member";
  dayLabel?: string;
  runDate?: number;
};
