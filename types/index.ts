import type { Timestamp } from "firebase/firestore";

export type Visibility = "public" | "unlisted" | "private";
export interface HolsUser {
  uid: string;
  displayName: string;
  photoURL: string | null;
  createdAt: Timestamp;
  settings: { theme: "dark" | "light" | "system"; autoplay: boolean };
}
export interface HolsChannel {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  avatarURL: string | null;
  bannerURL: string | null;
  subscriberCount: number;
  createdAt: Timestamp;
}
export interface HolsVideo {
  id: string;
  ownerId: string;
  channelId: string;
  title: string;
  description: string;
  videoURL: string;
  thumbnailURL: string | null;
  durationSeconds: number;
  visibility: Visibility;
  tags: string[];
  publishedAt: Timestamp;
  viewCount: number;
}
export interface HolsComment {
  id: string;
  videoId: string;
  authorId: string;
  text: string;
  createdAt: Timestamp;
  parentId: string | null;
}
