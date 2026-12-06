import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CreatorProfileClient } from "@/components/draw/CreatorProfileClient";
import { fetchCreatorProfileServer } from "@/lib/services/drawApi";

const getProfile = cache(async (username: string) =>
  fetchCreatorProfileServer(username),
);

interface PageProps {
  params: Promise<{ username: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { username } = await params;
  const profile = await getProfile(username);
  if (!profile) {
    return { title: "Creator Not Found" };
  }
  return {
    title: `${profile.user.name} (@${profile.user.username})`,
    description: `Browse ${profile.stats.approved_count} open-source SVG illustrations contributed by ${profile.user.name} on Apearix Draw.`,
    alternates: {
      canonical: `https://draw.apearix.com/u/${profile.user.username}`,
    },
  };
}

export default async function CreatorProfilePage({ params }: PageProps) {
  const { username } = await params;
  const profile = await getProfile(username);

  if (!profile) {
    notFound();
  }

  return <CreatorProfileClient profile={profile} />;
}
