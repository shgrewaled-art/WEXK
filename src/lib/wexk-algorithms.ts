// محرك الخوارزميات الأساسية لمنصة WEXK

export interface BuilderProfile {
  id: string;
  name: string;
  handle: string;
  city: string;
  role: string;
  skills: string[];
  focusHours: number;
  reliabilityScore: number; // مؤشر الموثوقية والالتزام (0 - 100%)
  status: string;
  currentPlace?: string;
}

export interface ArenaProject {
  id: string;
  author: string;
  handle: string;
  city: string;
  title: string;
  desc: string;
  stage: "فكرة 💡" | "قيد التطوير 🛠️" | "تم الإطلاق 🚀";
  progress: number;
  focusHours: number;
  reliabilityScore: number;
  skillsNeeded: string[];
  meetType: "حضوري" | "أونلاين";
}

// 1. خوارزمية المطابقة الذكية (Autonomous AI Matchmaker)
export function calculateSkillMatchScore(
  userCity: string,
  userSkills: string[],
  candidate: BuilderProfile
): number {
  let score = 55;
  if (userCity && candidate.city.includes(userCity)) score += 20;
  const overlap = candidate.skills.filter((s) =>
    userSkills.some((u) => u.includes(s) || s.includes(u))
  );
  score += Math.min(15, overlap.length * 8);
  if (candidate.reliabilityScore >= 90) score += 8;
  return Math.min(99, score);
}

// 2. خوارزمية ترتيب المشاريع والفرص حسب الجدية والقرب الجغرافي (Proof-of-Work Ranking)
export function rankProjectsByProofOfWork(
  projects: ArenaProject[],
  userCity: string
): ArenaProject[] {
  return [...projects].sort((a, b) => {
    const scoreA =
      a.focusHours * 2 +
      a.reliabilityScore * 0.5 +
      (userCity && a.city.includes(userCity) ? 30 : 0);
    const scoreB =
      b.focusHours * 2 +
      b.reliabilityScore * 0.5 +
      (userCity && b.city.includes(userCity) ? 30 : 0);
    return scoreB - scoreA;
  });
}

// 3. خوارزمية تقسيم المشاريع إلى عقود إنجاز مصغرة (48 ساعة لكل مهمة)
export function generateMicroMilestones(projectTitle: string): { id: string; title: string; deadline: string; done: boolean }[] {
  return [
    { id: "ms-1", title: `تحديد المتطلبات الجوهرية لـ: ${projectTitle.slice(0, 28)}`, deadline: "خلال 48 ساعة", done: false },
    { id: "ms-2", title: "بناء النموذج الأولي القابل للتجربة (MVP)", deadline: "خلال 4 أيام", done: false },
    { id: "ms-3", title: "اختبار ميداني مع أول 5 مستخدمين", deadline: "خلال 6 أيام", done: false },
  ];
}
