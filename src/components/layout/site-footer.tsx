"use client";

import Link from "next/link";
import { reveal } from "@/components/reveal/reveal";
import { PixelDivider } from "@/components/ui/pixel-divider";
import { profile } from "@/data/profile";
import { useI18n } from "@/hooks/use-i18n";
import { useYarnStore, YARN_IDS } from "@/store/yarn-store";

export function SiteFooter() {
  const { dict, t } = useI18n();
  const found = useYarnStore((state) => state.found.length);

  return (
    <footer className="relative bg-panel" data-print="hide">
      <PixelDivider />
      <div
        {...reveal}
        className="container-page flex flex-col gap-3 py-10 text-base text-ink-soft sm:flex-row sm:items-center sm:justify-between"
      >
        <p suppressHydrationWarning>
          © {new Date().getFullYear()} {t(profile.name)}
        </p>
        <p role="status">
          {found === 0 ? dict.yarn.hint : found < YARN_IDS.length ? dict.yarn.found(found, YARN_IDS.length) : dict.yarn.all}{" "}
          {found === YARN_IDS.length ? (
            <Link href="/play" className="link">
              {dict.yarn.play}
            </Link>
          ) : null}
        </p>
        <a href={profile.sourceUrl} target="_blank" rel="noopener noreferrer" className="link">
          {dict.footer.source}
          <span className="sr-only"> ({dict.work.newTab})</span>
        </a>
      </div>
    </footer>
  );
}
