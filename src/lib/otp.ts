import crypto from "node:crypto"

import { env } from "./env"

const OTP_LENGTH = 6
const OTP_TTL_MS = 5 * 60 * 1000

export const generateOtp = () => {
  const otp = crypto.randomInt(0, 10 ** OTP_LENGTH)
  return otp.toString().padStart(OTP_LENGTH, "0")
}

// Keyed with a server secret: there are only a million codes, so a plain hash
// could be reversed (or forged) by anyone able to read or write the table
export const hashOtp = (otp: string, userId: string) =>
  crypto
    .createHmac("sha256", env.SUPABASE_SERVICE_ROLE_KEY)
    .update(`otp:${userId}:${otp}`)
    .digest("hex")

export const isSameHash = (a: string, b: string) => {
  const first = Buffer.from(a)
  const second = Buffer.from(b)

  return first.length === second.length && crypto.timingSafeEqual(first, second)
}

export const getOtpExpiry = () => new Date(Date.now() + OTP_TTL_MS).toISOString()
