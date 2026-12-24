"use client";

import Link from "next/link";
import { YarnRun } from "@/components/game/yarn-run";
import { useI18n } from "@/hooks/use-i18n";

/** The /play page: the game on its own, where the five balls of yarn lead. */
export function PlayRoom() {
  const { dict } = useI18n();

  return (
    <main id="main" className="container-page py-16 sm:py-24">
      <h1 className="type-title">{dict.game.title}</h1>
      <p className="type-lead measure mt-4 mb-8 text-ink-soft">{dict.game.body}</p>
      <YarnRun />
      <Link href="/" className="btn btn-primary mt-6 max-w-full whitespace-normal text-center text-balance">
        {dict.notFound.home}
      </Link>
    </main>
  );
}
