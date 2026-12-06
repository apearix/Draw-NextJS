import type { Metadata } from "next";
import { ModerationQueueClient } from "@/components/draw/ModerationQueueClient";

export const metadata: Metadata = {
  title: "Moderation Queue",
  description: "Review and approve community SVG illustration submissions.",
};

export default function ModerationPage() {
  return <ModerationQueueClient />;
}
