import { EMAIL_SENDER } from "@shared/bcr";

/**
 * Resend email placeholder.
 *
 * This is a stub wired into the booking/registration flow. When a real
 * RESEND_API_KEY is provided as a secret, set USE_RESEND and this module
 * will POST to the Resend API; otherwise it no-ops and logs (so the rest of
 * the app works without external dependencies).
 *
 * Sender is fixed to mobuckets@bucketclub.com per brand spec.
 */

type SendArgs = {
  to: string;
  subject: string;
  html: string;
};

export async function sendEmail({ to, subject, html }: SendArgs): Promise<{ sent: boolean; provider: string }> {
  const apiKey = process.env.RESEND_API_KEY;

  // No key configured → placeholder mode. Log intent and return gracefully.
  if (!apiKey) {
    console.log(`[email:placeholder] from=${EMAIL_SENDER} to=${to} subject="${subject}" (no RESEND_API_KEY — not sent)`);
    return { sent: false, provider: "placeholder" };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from: EMAIL_SENDER, to, subject, html }),
    });
    if (!res.ok) {
      console.warn(`[email:resend] failed status=${res.status}`);
      return { sent: false, provider: "resend" };
    }
    return { sent: true, provider: "resend" };
  } catch (err) {
    console.warn("[email:resend] error", err);
    return { sent: false, provider: "resend" };
  }
}

/** Builds the run-registration confirmation email body. */
export function buildRegistrationEmail(args: {
  playerName: string;
  dayLabel: string;
  verifyUrl: string;
  passType: "drop_in" | "member";
}): { subject: string; html: string } {
  const pass = args.passType === "member" ? "Member" : "Drop-In";
  return {
    subject: `You're in — ${args.dayLabel} Night at Bucket Club Runs`,
    html: `
      <div style="background:#0A0A0A;color:#F5F0E8;padding:32px;font-family:Inter,Arial,sans-serif">
        <h1 style="font-family:Oswald,Arial;text-transform:uppercase;letter-spacing:-0.5px;color:#C8A96E">Bucket Club Runs</h1>
        <p>What's good, ${args.playerName}.</p>
        <p>You're locked in for <strong>${args.dayLabel} Night</strong> (${pass} pass). Your pass stays <strong>red</strong> at the door until staff verifies your payment — pay on arrival and you're in.</p>
        <p><a href="${args.verifyUrl}" style="color:#2F6BFF">Open your pass / QR</a></p>
        <p style="color:#C8A96E;text-transform:uppercase;letter-spacing:3px;font-size:12px;margin-top:24px">the game answers</p>
      </div>`,
  };
}
