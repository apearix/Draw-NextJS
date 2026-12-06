import type { ReactNode } from "react";
import Link from "next/link";
import { DrawNavbar } from "@/components/draw/DrawNavbar";
import { DrawFooter } from "@/components/draw/DrawFooter";
import { Toaster } from "@/components/admin/common/Toaster";

export default function AdminLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <div className="roles-font bg-surface min-h-screen flex flex-col">
      <DrawNavbar />
      <div className="border-b border-border bg-white">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-2.5 text-xs font-semibold sm:px-6 lg:px-8">
          <span className="text-muted uppercase tracking-wider text-[10px]">
            Admin Console
          </span>
          <Link
            href="/admin/moderation"
            className="text-heading hover:text-primary transition-colors"
          >
            Moderation Queue
          </Link>
          <Link
            href="/admin/categories"
            className="text-heading hover:text-primary transition-colors"
          >
            Categories
          </Link>
        </div>
      </div>
      <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      <DrawFooter />
      <Toaster />
    </div>
  );
}
