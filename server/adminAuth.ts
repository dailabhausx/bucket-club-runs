import { TRPCError } from "@trpc/server";

/** Shared staff/admin password gate for BCR admin + verify operations. */
export const ADMIN_PASSWORD = process.env.BCR_ADMIN_PASSWORD || "BigbucketAC";

export function assertAdmin(password: string | undefined) {
  if (!password || password !== ADMIN_PASSWORD) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Invalid staff password" });
  }
}
