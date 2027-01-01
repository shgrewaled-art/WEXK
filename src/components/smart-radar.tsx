"use client";

import { Search, TrendingUp, MoreHorizontal, Briefcase } from "lucide-react";

export function SmartRadar() {
  return (
    <aside className="sticky top-0 hidden h-screen w-[350px] flex-col gap-4 p-4 lg:flex overflow-y-auto">
      {/* Search */}
      <div className="relative group">
        <Search className="absolute right-4 top-3 h-5 w-5 text-white/40 group-focus-within:text-[#2563eb] transition-colors" />
        <input 
          type="text" 
          placeholder="بحث في WEXK" 
          className="w-full rounded-full bg-white/5 border border-transparent py-3 pr-12 pl-4 outline-none focus:bg-transparent focus:border-[#2563eb] transition-all text-right"
        />
      </div>

      {/* Trending Card */}
      <div className="rounded-3xl border border-white/10 bg-white/[0.02] p-5 text-right">
        <div className="flex items-center justify-end gap-2 mb-4">
          <h3 className="text-lg font-bold">نبض الوعي اليوم</h3>
          <TrendingUp className="h-5 w-5 text-[#2563eb]" />
        </div>
        <div className="flex flex-col gap-4">
          {[
            { tag: "#الذكاء_الاصطناعي", posts: "12.5K" },
            { tag: "#تطوير_الذات", posts: "8.2K" },
            { tag: "#برمجة_المستقبل", posts: "5.1K" },
            { tag: "#العمل_الحر", posts: "3.9K" }
          ].map((item, i) => (
            <div key={i} className="group cursor-pointer">
              <div className="flex justify-between items-start">
                <MoreHorizontal className="h-4 w-4 text-white/40" />
                <div>
                  <span className="text-xs text-white/40 font-medium">متصدر في السعودية</span>
                  <p className="font-bold text-[15px] group-hover:text-[#2563eb] transition-colors">{item.tag}</p>
                  <span className="text-xs text-white/40">{item.posts} تدوينة</span>
                </div>
              </div>
            </div>
          ))}
        </div>
        <button className="mt-4 text-sm font-medium text-[#2563eb] hover:underline w-full text-right">عرض المزيد</button>
      </div>

      {/* Opportunities Card */}
      <div className="rounded-3xl border border-white/10 bg-white/[0.02] p-5 text-right">
        <div className="flex items-center justify-end gap-2 mb-4">
          <h3 className="text-lg font-bold">فرص ومهارات قريبة منك</h3>
          <Briefcase className="h-5 w-5 text-[#2563eb]" />
        </div>
        <div className="flex flex-col gap-3">
          <div className="rounded-2xl bg-white/5 p-3 hover:bg-white/[0.08] transition-colors cursor-pointer border border-white/5">
            <p className="text-sm font-bold">مطور واجهات - WEXK</p>
            <p className="text-xs text-white/50">عن بعد · دوام كامل</p>
          </div>
          <div className="rounded-2xl bg-white/5 p-3 hover:bg-white/[0.08] transition-colors cursor-pointer border border-white/5">
            <p className="text-sm font-bold">كورس الذكاء التوليدي</p>
            <p className="text-xs text-white/50">مجاني لفترة محدودة</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
