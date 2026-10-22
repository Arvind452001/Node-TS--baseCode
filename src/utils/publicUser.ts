import type { Types } from "mongoose";
import type { UserRole } from "../types/auth.types.js";

interface PublicUserSource {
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
}

export const toPublicUser = (user: PublicUserSource) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  profilePic: user.profilePic,
  role: user.role,
  emailVerified: user.emailVerified,
  company: user.company || "",
  phone: user.phone || "",
  location: user.location || "",
  region: user.region || "",
  territory: user.territory || "",
  timezone: user.timezone || "",
  jobRole: user.jobRole || "",
});