const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
const SUPABASE_KEY = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "").trim();

export const isCloudEnabled = Boolean(SUPABASE_URL && SUPABASE_KEY);

async function sbFetch(path: string, options: RequestInit = {}) {
  if (!isCloudEnabled) return null;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
      ...options,
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates,return=representation",
        ...(options.headers || {}),
      },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export const wexkCloud = {
  async upsertUser(user: {
    handle: string;
    user_name: string;
    email: string;
    city: string;
    skills: string[];
    bio: string;
    avatar_url?: string | null;
    is_founder?: boolean;
  }) {
    return sbFetch("wexk_users", {
      method: "POST",
      body: JSON.stringify(user),
    });
  },

  async fetchAllUsers() {
    return sbFetch("wexk_users?select=*&order=created_at.desc");
  },

  async upsertPost(post: any) {
    return sbFetch("wexk_posts", {
      method: "POST",
      body: JSON.stringify({
        id: post.id,
        author: post.author,
        handle: post.handle,
        author_avatar: post.authorAvatar || null,
        session_mode: post.sessionMode || "all",
        content: post.content,
        media_url: post.mediaUrl || null,
        media_type: post.mediaType || null,
        location: post.location || null,
        views: post.views || 1,
        likes: post.likes || 0,
        comments: post.comments || [],
        created_at: post.createdAt || Date.now(),
      }),
    });
  },

  async fetchAllPosts() {
    return sbFetch("wexk_posts?select=*&order=created_at.desc");
  },

  async sendCloudMessage(msg: {
    id: string;
    thread_id: string;
    category: string;
    thread_name: string;
    sender_name: string;
    sender_handle: string;
    recipient_handle?: string;
    text?: string;
    media_url?: string;
    media_type?: string;
    file_name?: string;
  }) {
    return sbFetch("wexk_messages", {
      method: "POST",
      body: JSON.stringify(msg),
    });
  },

  async fetchCloudMessages() {
    return sbFetch("wexk_messages?select=*&order=created_at.asc");
  },
};
