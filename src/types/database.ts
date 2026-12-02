export type Universe = "quebre" | "arte";
export type PostStatus = "pending" | "approved" | "rejected";
export type UserRole = "member" | "admin";
export type AppView =
  | "home"
  | "quebre"
  | "arte"
  | "hall"
  | "profile"
  | "terms"
  | "admin";

export interface UserProfile {
  id: string;
  email: string;
  username: string;
  password?: string;
  avatarUrl: string;
  bio: string;
  socialUrl: string;
  role: UserRole;
  isBlocked: boolean;
  marketingOptIn: boolean;
  termsAcceptedAt: string;
  createdAt: string;
}

export interface Cycle {
  id: string;
  number: number;
  title: string;
  startsAt: string;
  endsAt: string;
  status: "active" | "closed";
  prizeFirst: string;
  prizeSecond: string;
  prizeThird: string;
}

export interface Post {
  id: string;
  cycleId: string;
  userId: string;
  username: string;
  userAvatar: string;
  universe: Universe;
  imageUrl: string;
  caption: string;
  status: PostStatus;
  likes: number;
  likedByUserIds: string[];
  createdAt: string;
  createdAtMs: number;
}

export interface HallOfFameEntry {
  id: string;
  cycleId: string;
  cycleNumber: number;
  cycleTitle: string;
  closedAt: string;
  universe: Universe;
  rank: 1 | 2 | 3;
  postId: string;
  username: string;
  userEmail: string;
  userAvatar: string;
  imageUrl: string;
  caption: string;
  finalLikes: number;
  prizeAwarded: string;
  storeProductUrl?: string;
}

export interface ContactMessage {
  id: string;
  type: "contact" | "report";
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
  targetPostId?: string;
  resolved: boolean;
  createdAt: string;
}

export interface StoreClickEvent {
  id: string;
  source: string;
  userId?: string;
  createdAt: string;
}
