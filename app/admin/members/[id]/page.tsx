import type { Metadata } from "next";
import { MemberPage } from "@/features/members/member-page";

export const metadata: Metadata = { title: "Member" };

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <MemberPage id={decodeURIComponent(id)} />;
}
