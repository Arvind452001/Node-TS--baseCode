import type { Request } from "express";
import type { Types } from "mongoose";

export const USER_ROLES = ["customer", "representative", "admin"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export interface AuthenticatedUser {
  _id: Types.ObjectId;
  name: string;
  email: string;
  profilePic?: string;
  role: UserRole;
  emailVerified: boolean;
  company?: string;
  phone?: string;
  location?: string;
  region?: string;
  territory?: string;
  timezone?: string;
  jobRole?: string;
  status: "active" | "disabled";
}

export interface AuthRequest extends Request {
  user: AuthenticatedUser;
}

export interface AccessTokenPayload {
  sub: string;
  role: UserRole;
  purpose: "access";
  iat?: number;
  exp?: number;
}

export interface RefreshTokenPayload {
  sub: string;
  sid: string;
  purpose: "refresh";
  iat?: number;
  exp?: number;
}