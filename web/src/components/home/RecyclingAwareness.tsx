import {
  Leaf,
  Droplets,
  TreePine,
  Earth,
  Recycle,
  ArrowRight,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const benefits = [
  {
    icon: TreePine,
    title: "Protect Natural Resources",
    description:
      "Recycling reduces the need for raw materials and helps preserve forests, minerals, and other natural resources.",
  },
  {
    icon: Droplets,
    title: "Reduce Pollution",
    description:
      "Responsible waste management helps keep our rivers, soil, and surroundings cleaner.",
  },
  {
    icon: Earth,
    title: "Fight Climate Change",
    description:
      "Recycling and reducing landfill waste can help lower greenhouse gas emissions.",
  },
  {
    icon: Recycle,
    title: "Build a Circular Economy",
    description:
      "Turn discarded materials into useful resources instead of letting valuable materials go to waste.",
  },
];

export default function RecyclingAwareness() {
  return (
    <section className="bg-green-50 px-5 py-20 transition-colors duration-300 dark:bg-gray-950 sm:px-8 lg:px-16">
      <div className="mx-auto max-w-7xl">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          {/* Image */}
          <div className="relative">
            <div className="relative h-87.5 overflow-hidden rounded-3xl sm:h-112.5">
              <Image
                src="https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=1200&q=85"
                alt="Recycling and sustainable waste management"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>

            <div className="absolute -bottom-6 -right-3 rounded-2xl border border-green-100 bg-white p-5 shadow-lg dark:border-gray-800 dark:bg-gray-900 sm:-right-6">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-green-100 p-3 text-green-700 dark:bg-green-950 dark:text-green-400">
                  <Leaf size={28} />
                </div>
                <div>
                  <p className="font-bold text-gray-900 dark:text-white">
                    Small Actions
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Create a Greener Future
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="pt-5 lg:pt-0">
            <p className="mb-3 text-sm font-bold uppercase tracking-widest text-green-700 dark:text-green-400">
              Learn & Make a Difference
            </p>

            <h2 className="text-3xl font-bold leading-tight text-gray-900 dark:text-white sm:text-4xl">
              A Cleaner Planet Starts With Responsible Recycling
            </h2>

            <p className="mt-5 leading-7 text-gray-600 dark:text-gray-400">
              Waste doesn&apos;t have to be the end of a product&apos;s life. By
              separating recyclable materials and managing waste responsibly, we
              can protect the environment and create valuable resources for
              future generations.
            </p>

            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              {benefits.map((benefit) => {
                const Icon = benefit.icon;

                return (
                  <div key={benefit.title} className="flex gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400">
                      <Icon size={23} />
                    </div>

                    <div>
                      <h3 className="font-bold text-gray-900 dark:text-white">
                        {benefit.title}
                      </h3>

                      <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-400">
                        {benefit.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <Link
              href="/waste-categories"
              className="mt-9 flex w-fit items-center justify-center gap-2 rounded-lg bg-green-700 px-6 py-3 font-semibold text-white transition hover:bg-green-800 dark:bg-green-600 dark:hover:bg-green-500 mx-auto"
            >
              Explore Waste Categories
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
