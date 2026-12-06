import Link from "next/link";
import ApearixWhite from "@/components/common/ApearixWhite";

export function DrawFooter() {
  return (
    <footer className="bg-footer text-gray-300 border-t border-white/10 mt-auto">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-2 space-y-3">
            <Link href="/" className="inline-flex items-center gap-2">
              <ApearixWhite />
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#C4B5FD]">
                Draw
              </span>
            </Link>
            <p className="max-w-md text-sm text-gray-400 leading-relaxed">
              Open-source, XSS-sanitized SVG illustrations for developers and SaaS teams. Pick your brand color once and copy clean SVG, React JSX, or high-res PNGs in one click.
            </p>
            <p className="text-xs text-gray-500">
              MIT License · Free for personal and commercial projects.
            </p>
          </div>

          <div className="space-y-2.5 text-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Platform
            </h3>
            <ul className="space-y-2 text-gray-400">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Explore Illustrations
                </Link>
              </li>
              <li>
                <Link href="/submit" className="hover:text-white transition-colors">
                  Contribution Studio
                </Link>
              </li>
              <li>
                <Link href="/saved" className="hover:text-white transition-colors">
                  Saved Collection
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white transition-colors">
                  Creator Sign In
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5 text-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Ecosystem
            </h3>
            <ul className="space-y-2 text-gray-400">
              <li>
                <a
                  href="https://github.com/apearix"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  GitHub Open Source
                </a>
              </li>
              <li>
                <a
                  href="https://www.apearix.com"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Apearix Engineering
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-gray-500">
          <p>© {new Date().getFullYear()} Apearix Draw (draw.apearix.com). Released under MIT License.</p>
          <p>Built with Next.js, NestJS, SVGO & Neon PostgreSQL</p>
        </div>
      </div>
    </footer>
  );
}
