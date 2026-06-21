import { QR_WINDOW_MS, VerifyResult } from "@shared/bcr";
import { getRegistrationByToken, getRunById, setRegistrationCheckedIn } from "./db";

/**
 * Validates a scanned QR token. By default this is a "peek" (no mutation).
 * When `consume` is true, a valid scan marks the registration checked-in
 * (re-scan protection: a second consume returns already_checked_in).
 */
export async function verifyToken(token: string, consume = false): Promise<VerifyResult> {
  const reg = await getRegistrationByToken(token);
  if (!reg) {
    return { status: "invalid", reason: "not_found", message: "Pass not found. This QR is not valid." };
  }

  const run = await getRunById(reg.runId);
  const runDateMs = run ? new Date(run.runDate).getTime() : 0;
  const now = Date.now();
  const withinWindow = run ? Math.abs(now - runDateMs) <= QR_WINDOW_MS : false;

  const base = {
    playerName: reg.playerName,
    passType: reg.passType,
    dayLabel: run?.dayLabel,
    runDate: runDateMs,
  };

  if (reg.paymentStatus !== "paid") {
    return { status: "invalid", reason: "unpaid", message: "UNPAID — collect payment, then mark PAID in admin.", ...base };
  }

  if (!withinWindow) {
    return { status: "invalid", reason: "wrong_day", message: "Wrong day — this pass is outside its ±24h window.", ...base };
  }

  if (reg.checkedIn) {
    return { status: "invalid", reason: "already_checked_in", message: "Already checked in — this pass was already scanned.", ...base };
  }

  if (consume) {
    await setRegistrationCheckedIn(reg.id, true);
  }

  return { status: "valid", reason: "ok", message: "Welcome in. Paid + confirmed.", ...base };
}
