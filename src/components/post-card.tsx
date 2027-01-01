"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  MoreHorizontal, 
  MessageCircle, 
  Heart, 
  Bookmark, 
  Share2, 
  BadgeCheck, 
  Eye, 
  Sparkles,
  ChevronDown,
  X,
  Send,
  Lightbulb
} from "lucide-react";

export function PostCard({ user, handle, avatar, content, category, views, time, isVerified = false, isGeometricAvatar = false, media }: {
  user: string;
  handle: string;
  avatar?: string;
  content: string;
  category: string;
  views: string;
  time: string;
  isVerified?: boolean;
  isGeometricAvatar?: boolean;
  media?: { type: "image" | "video"; url: string } | null;
}) {
  const [isAiExpanded, setIsAiExpanded] = useState(false);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(152);
  const [insightful, setInsightful] = useState(false);
  const [insightfulCount, setInsightfulCount] = useState(34);
  const [bookmarked, setBookmarked] = useState(false);
  const [commentDrawerOpen, setCommentDrawerOpen] = useState(false);
  const [comments, setComments] = useState([
    { user: "سارة المنصور", text: "طرح رائع جداً ومبهم لمستقبل واعد!", time: "منذ 5 دقائق" },
    { user: "أحمد الفلكي", text: "أتفق معك تماماً في هذه النقطة.", time: "منذ دقيقة" }
  ]);
  const [newCommentText, setNewCommentText] = useState("");

  function handleLike() {
    if (liked) {
      setLiked(false);
      setLikeCount(likeCount - 1);
    } else {
      setLiked(true);
      setLikeCount(likeCount + 1);
    }
  }

  function handleInsightful() {
    if (insightful) {
      setInsightful(false);
      setInsightfulCount(insightfulCount - 1);
    } else {
      setInsightful(true);
      setInsightfulCount(insightfulCount + 1);
    }
  }

  function handleAddComment(e: React.FormEvent) {
    e.preventDefault();
    if (!newCommentText.trim()) return;
    setComments([{ user: "وليد", text: newCommentText.trim(), time: "الآن" }, ...comments]);
    setNewCommentText("");
  }


  return (
    <article className="p-4 transition-colors hover:bg-white/[0.02]">
      <div className="flex gap-3">
        <img src={avatar} className="h-12 w-12 rounded-full object-cover shrink-0" alt="avatar" />
        <div className="flex flex-col gap-1 w-full">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <span className="font-bold text-white hover:underline cursor-pointer">{user}</span>
              {isVerified && <BadgeCheck className="h-4 w-4 fill-[#2563eb] text-white" />}
              <span className="text-sm text-white/40">@{handle} · {time}</span>
            </div>
            <button className="text-white/40 hover:text-[#2563eb] transition-colors">
              <MoreHorizontal className="h-5 w-5" />
            </button>
          </div>
          
          <div className="mt-1 flex items-center">
            <span className="rounded-full bg-[#2563eb]/10 px-2.5 py-0.5 text-[10px] font-bold text-[#2563eb] border border-[#2563eb]/20">
              {category}
            </span>
          </div>

          <p className="mt-2 text-[15px] leading-relaxed text-white/90">
            {content}
          </p>

          {/* AI Summary Section */}
          <div className="mt-3">
            <button 
              onClick={() => setIsAiExpanded(!isAiExpanded)}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2563eb]/10 to-transparent px-3 py-2 text-xs font-bold text-[#2563eb] transition-all hover:from-[#2563eb]/20"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>✨ لخّص ودقق السياق</span>
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${isAiExpanded ? 'rotate-180' : ''}`} />
            </button>
            
            <AnimatePresence>
              {isAiExpanded && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="mt-2 rounded-2xl bg-white/[0.03] border border-white/10 p-3 text-[13px] text-white/70 italic leading-loose">
                    ملخص الذكاء الاصطناعي: يتناول هذا المنشور أهمية الوعي البشري في عصر التكنولوجيا الفائقة، مؤكداً أن التكامل وليس التنافس هو المفتاح للمستقبل القريب.
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Actions */}
          <div className="mt-4 flex max-w-md justify-between text-white/40">
            <button className="group flex items-center gap-2 transition-colors hover:text-[#2563eb]">
              <div className="flex h-8 w-8 items-center justify-center rounded-full group-hover:bg-[#2563eb]/10">
                <MessageCircle className="h-4.5 w-4.5" />
              </div>
              <span className="text-xs">24</span>
            </button>
            <button onClick={handleLike} className={`group flex items-center gap-2 transition-colors ${liked ? "text-pink-500" : "hover:text-pink-500"}`}>
              <div className={`flex h-8 w-8 items-center justify-center rounded-full ${liked ? "bg-pink-500/20" : "group-hover:bg-pink-500/10"}`}>
                <Heart className={`h-4.5 w-4.5 ${liked ? "fill-pink-500" : ""}`} />
              </div>
              <span className="text-xs">{likeCount}</span>
            </button>
            <button className="group flex items-center gap-2 transition-colors hover:text-[#2563eb]">
              <div className="flex h-8 w-8 items-center justify-center rounded-full group-hover:bg-[#2563eb]/10">
                <Eye className="h-4.5 w-4.5" />
              </div>
              <span className="text-xs">{views}</span>
            </button>
            <div className="flex gap-1">
               <button className="group flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-[#2563eb]/10 hover:text-[#2563eb]">
                <Bookmark className="h-4.5 w-4.5" />
              </button>
              <button className="group flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-[#2563eb]/10 hover:text-[#2563eb]">
                <Share2 className="h-4.5 w-4.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
