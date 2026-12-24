import type { Metadata } from "next";
import { PlayRoom } from "@/components/game/play-room";

export const metadata: Metadata = {
  title: "Yarn Run",
  description: "A tiny game: the programmer cat hops over bugs and catches yarn.",
};

export default function PlayPage() {
  return <PlayRoom />;
}
