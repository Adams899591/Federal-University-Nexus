import { SignJWT, jwtVerify } from "jose";

const secret = new TextEncoder().encode(process.env.MOBILE_JWT_SECRET);

// create a token for a student (valid 30 days)
export async function signToken(studentId) {
  return new SignJWT({ studentId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(secret);
}

// read "Authorization: Bearer <token>" and return the studentId, or null
export async function getStudentId(request) {
  const header = request.headers.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload.studentId ?? null;
  } catch {
    return null;
  }
}