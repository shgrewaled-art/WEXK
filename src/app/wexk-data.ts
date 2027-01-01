export type BadgeType = "diamond" | "blue" | "gold" | "red";
export type TabType = "home" | "messages" | "field" | "studio" | "profile" | "notifications" | "search" | "settings" | "majalis";

export interface CommentItem {
  id: string;
  author: string;
  handle: string;
  badge: BadgeType;
  text: string;
  time: string;
}

export interface Post {
  id: string;
  author: string;
  handle: string;
  badge: BadgeType;
  time: string;
  content: string;
  mediaUrl?: string;
  mediaType?: "image" | "video";
  location?: string;
  views: number;
  likes: number;
  liked: boolean;
  reposts: number;
  reposted: boolean;
  bookmarked: boolean;
  pinned?: boolean;
  aiSummary: string;
  comments: CommentItem[];
}

export interface StoryItem {
  id: string;
  author: string;
  handle: string;
  viewed: boolean;
  mediaUrl?: string;
  mediaType: "image" | "video";
  caption: string;
  liked: boolean;
}

export const INITIAL_STORIES: StoryItem[] = [];

export const INITIAL_POSTS: Post[] = [
  {
    id: "welcome-wexk",
    author: "WEXK",
    handle: "@wexk_official",
    badge: "diamond",
    time: "الآن",
    content: "مرحباً بك في منصة WEXK — مساحة تجمع بين المعرفة المركزة، بناء المشاريع المشتركة، والتركيز العميق. أطلق أول فكرة أو مشروع لك الآن.",
    views: 1,
    likes: 0,
    liked: false,
    reposts: 0,
    reposted: false,
    bookmarked: false,
    aiSummary: "رسالة الترحيب الرسمية لمنصة WEXK.",
    comments: [],
  },
];
