import Link from "next/link";
import { ArrowRight, Recycle, Leaf, Users } from "lucide-react";

export default function JoinEcoCycle() {
  return (
    <section className="relative overflow-hidden bg-green-800 px-5 py-20 transition-colors duration-300 dark:bg-green-950 sm:px-8 lg:px-16">
      {/* Decorative background elements */}
      <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full border-40 border-white/5" />
      <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full border-50 border-white/5" />

      <div className="relative mx-auto max-w-5xl text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 text-green-100">
          <Recycle size={34} />
        </div>

        <p className="mb-4 text-sm font-bold uppercase tracking-widest text-green-200">
          Be Part of the Change
        </p>

        <h2 className="text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-5xl">
          Together, Let&apos;s Build a Cleaner Tomorrow
        </h2>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-green-100 sm:text-lg">
          Every small recycling effort makes a difference. Join EcoCycle, manage
          your waste responsibly, and help create a healthier environment for
          future generations.
        </p>

        <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            href="/register"
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-white px-7 py-3.5 font-bold text-green-800 transition hover:bg-green-50 sm:w-auto"
          >
            Join EcoCycle
            <ArrowRight size={18} />
          </Link>

          <Link
            href="/waste-categories"
            className="inline-flex w-full items-center justify-center rounded-lg border border-white/40 px-7 py-3.5 font-semibold text-white transition hover:bg-white/10 sm:w-auto"
          >
            Explore Categories
          </Link>
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-center gap-8 text-sm font-medium text-green-100">
          <div className="flex items-center gap-2">
            <Leaf size={19} />
            Responsible Recycling
          </div>

          <div className="flex items-center gap-2">
            <Users size={19} />
            Community Participation
          </div>

          <div className="flex items-center gap-2">
            <Recycle size={19} />
            Sustainable Future
          </div>
        </div>
      </div>
    </section>
  );
}
