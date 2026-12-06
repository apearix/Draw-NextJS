import type { ReactNode } from "react";
import { DrawNavbar } from "@/components/draw/DrawNavbar";
import { DrawFooter } from "@/components/draw/DrawFooter";
import { BackToTop } from "@/components/site/layout/BackToTop";
import { Toaster } from "@/components/admin/common/Toaster";

export default function SiteLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <div className="site-font min-h-screen flex flex-col bg-white">
      <DrawNavbar />
      <main className="flex-1">{children}</main>
      <DrawFooter />
      <BackToTop />
      <Toaster />
    </div>
  );
}
