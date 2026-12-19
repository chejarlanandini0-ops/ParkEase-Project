import crypto from "crypto";

const secret = () => process.env.QR_SECRET || process.env.JWT_SECRET;

export function createQrPayload(booking) {
  const bookingId = String(booking._id);
  const token = booking.qrToken;
  const signed = `${bookingId}.${token}`;
  const signature = crypto.createHmac("sha256", secret()).update(signed).digest("hex");
  return `PK1:${signed}:${signature}`;
}

export function verifyQrPayload(payload) {
  if (typeof payload !== "string" || !payload.startsWith("PK1:")) return null;
  const parts = payload.split(":");
  if (parts.length !== 4) return null;
  const [, bookingId, token, signature] = parts;
  const signed = `${bookingId}.${token}`;
  const expected = crypto.createHmac("sha256", secret()).update(signed).digest("hex");
  if (signature.length !== expected.length ||
      !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null;
  return { bookingId, token };
}
