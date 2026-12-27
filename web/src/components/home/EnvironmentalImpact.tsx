import { Trees, Droplets, Earth, Recycle, ArrowRight } from "lucide-react";
import Link from "next/link";

const impacts = [
  {
    icon: Trees,
    title: "Preserve Natural Resources",
    description:
      "Recycling materials reduces the demand for raw resources and helps protect forests, minerals, and ecosystems.",
  },
  {
    icon: Droplets,
    title: "Keep Our Environment Clean",
    description:
      "Proper waste collection and disposal help prevent pollution in our rivers, soil, and communities.",
  },
  {
    icon: Earth,
    title: "Reduce Environmental Harm",
    description:
      "Responsible waste management helps reduce landfill pressure and supports a healthier environment.",
  },
  {
    icon: Recycle,
    title: "Give Waste a New Life",
    description:
      "Recovering reusable materials helps turn discarded products into valuable resources.",
  },
];

export default function EnvironmentalImpact() {
  return (
    <section className="bg-white px-5 py-20 transition-colors duration-300 dark:bg-gray-900 sm:px-8 lg:px-16">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <p className="mb-3 text-sm font-bold uppercase tracking-widest text-green-700 dark:text-green-400">
            Our Environmental Impact
          </p>

          <h2 className="text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
            Small Actions, Lasting Impact
          </h2>

          <p className="mt-4 leading-7 text-gray-600 dark:text-gray-400">
            Every responsible waste collection contributes to a cleaner
            environment and a more sustainable future.
          </p>
        </div>

        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {impacts.map((impact) => {
            const Icon = impact.icon;

            return (
              <article
                key={impact.title}
                className="group rounded-2xl border border-gray-200 bg-gray-50 p-7 transition duration-300 hover:-translate-y-1 hover:border-green-300 hover:shadow-lg dark:border-gray-800 dark:bg-gray-950 dark:hover:border-green-800"
              >
                <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-green-100 text-green-700 transition-colors group-hover:bg-green-700 group-hover:text-white dark:bg-green-950 dark:text-green-400 dark:group-hover:bg-green-600 dark:group-hover:text-white">
                  <Icon size={28} strokeWidth={1.8} />
                </div>

                <h3 className="mb-3 text-lg font-bold text-gray-900 dark:text-white">
                  {impact.title}
                </h3>

                <p className="text-sm leading-7 text-gray-600 dark:text-gray-400">
                  {impact.description}
                </p>
              </article>
            );
          })}
        </div>

        <div className="mt-12 text-center">
          <Link
            href="/waste-categories"
            className="inline-flex items-center gap-2 rounded-lg bg-green-700 px-6 py-3 font-semibold text-white transition hover:bg-green-800 dark:bg-green-600 dark:hover:bg-green-500"
          >
            Start Recycling
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
}
