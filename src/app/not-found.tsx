import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, Home } from 'lucide-react';

export default function NotFound() {
  return (
    <>
      <style>{`
        header, footer {
          display: none !important;
        }
      `}</style>

      <main className="min-h-screen flex items-center justify-center py-16 bg-linear-to-b from-white via-surface to-primary-light/40">
        <div className="container max-w-7xl mx-auto px-4 sm:px-6 text-center">
          {/* 404 SVG Illustration */}
          <div className="mx-auto mb-6 w-full max-w-70 sm:max-w-120">
            <Image
              src="/illustrations/404.svg"
              alt="404 Page Not Found Illustration"
              width={340}
              height={260}
              priority
              className="w-full h-auto select-none"
            />
          </div>

          <p className="text-base text-body max-w-md mx-auto mb-9 leading-relaxed">
            The page you are looking for does not exist or has been moved. Explore our solutions or return to the homepage.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Link
              href="/"
              className="w-full sm:w-auto h-12 px-6 rounded-xl bg-primary hover:bg-primary-hover text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors shadow-sm shadow-primary/20"
            >
              <Home className="w-4 h-4" />
              <span>Back to Home</span>
            </Link>

            <Link
              href="/contact"
              className="w-full sm:w-auto h-12 px-6 rounded-xl bg-white border border-border text-heading hover:border-border-accent hover:bg-surface font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Contact Support</span>
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}