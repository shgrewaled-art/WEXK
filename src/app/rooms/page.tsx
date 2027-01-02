import type { Metadata } from "next";
import { RoomsView } from "@/components/views";

export const metadata: Metadata = { title: "الغرف" };

export default function RoomsPage() {
  return <RoomsView />;
}
