import type { Metadata } from "next";
import { CategoriesAdminClient } from "@/components/draw/CategoriesAdminClient";

export const metadata: Metadata = {
  title: "Categories Admin",
};

export default function AdminCategoriesPage() {
  return <CategoriesAdminClient />;
}
