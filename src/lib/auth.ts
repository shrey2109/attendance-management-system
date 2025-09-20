import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { NextRequest } from "next/server";
import { prisma } from "./prisma";

const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret";

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
}

export const hashPassword = async (password: string): Promise<string> => {
  return await bcrypt.hash(password, 12);
};

export const comparePassword = async (
  password: string,
  hash: string
): Promise<boolean> => {
  return await bcrypt.compare(password, hash);
};

export const generateToken = (payload: JWTPayload): string => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "24h" });
};

export const verifyToken = (token: string): JWTPayload => {
  return jwt.verify(token, JWT_SECRET) as JWTPayload;
};

export const getTokenFromRequest = (req: NextRequest): string | null => {
  // Debug: log cookies and headers
  console.log('Cookies:', req.cookies.getAll());
  console.log('Headers:', Array.from(req.headers.entries()));
  // First check Authorization header
  const authHeader = req.headers.get("authorization");
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.substring(7);
  }

  // Then check cookies
  const token = req.cookies.get("token")?.value;
  return token || null;
};

export const authenticateRequest = async (req: NextRequest) => {
  try {
    const token = getTokenFromRequest(req);
    if (!token) {
      return { user: null, error: "No token provided" };
    }
    const payload = verifyToken(token);
    console.log('JWT payload:', payload);
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, email: true, name: true, role: true },
    });
    console.log('User from DB:', user);
    if (!user) {
      return { user: null, error: "User not found" };
    }
    return { user, error: null };
  } catch (error) {
    console.error("Auth error:", error);
    return { user: null, error: "Invalid token" };
  }
};

export class AuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AuthError";
  }
}

export const requireAuth = async (req: NextRequest) => {
  const { user, error } = await authenticateRequest(req);
  if (error || !user) {
    throw new AuthError(error || "Authentication required");
  }
  return user;
};

export const requireRole = async (req: NextRequest, allowedRoles: string[]) => {
  const user = await requireAuth(req);
  if (!allowedRoles.includes(user.role)) {
    throw new AuthError("Insufficient permissions");
  }
  return user;
};
