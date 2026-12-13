import Link from "next/link";
import { LINKS } from "@/data/links";

export const AFFILIATION = "Prototype for Masters India APM assignment · not affiliated · fictional data";

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-4 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <span>{AFFILIATION}</span>
        <nav className="flex flex-wrap gap-x-4 gap-y-1">
          {LINKS.repo && (
            <a href={LINKS.repo} target="_blank" rel="noreferrer" className="rounded hover:text-brand-700 hover:underline">
              Code repository
            </a>
          )}
          <a href={LINKS.prompts} target="_blank" rel="noreferrer" className="rounded hover:text-brand-700 hover:underline">
            PROMPTS.md
          </a>
          <Link href={LINKS.reviews} className="rounded hover:text-brand-700 hover:underline">
            User reviews
          </Link>
          <Link href="/#sources" className="rounded hover:text-brand-700 hover:underline">
            Sources
          </Link>
        </nav>
      </div>
    </footer>
  );
}
