import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { RoomDetailsPage } from "@/components/RoomDetailsPage";
import { getRoom, roomCategories } from "@/lib/rooms";

export function generateStaticParams() {
  return roomCategories.map((room) => ({ slug: room.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/rooms/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const room = getRoom(slug);
  if (!room) return {};
  const title = `${room.title} | JK Residency, Chirala`;
  return {
    title,
    description: `Book the ${room.title} at JK Residency, Vidya College Road, Hyerpet, Chirala. Choose your dates, rooms and guests.`,
    openGraph: { title, type: "website" },
  };
}

export default async function Page({ params }: PageProps<"/rooms/[slug]">) {
  const { slug } = await params;
  const room = getRoom(slug);
  if (!room) notFound();

  // The booking form reads its starting values from the query string (useSearchParams),
  // which needs a Suspense boundary on a prerendered page.
  return (
    <Suspense fallback={null}>
      <RoomDetailsPage slug={room.slug} />
    </Suspense>
  );
}
