import type { Metadata } from "next";
import { AcademyView } from "@/components/views";

export const metadata: Metadata = { title: "الأكاديمية والمختبر" };

export default function AcademyPage() {
  return <AcademyView />;
}
