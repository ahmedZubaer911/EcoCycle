import { Recycle, Clock, ShieldCheck, Wallet, Leaf, Users } from "lucide-react";

const benefits = [
  {
    icon: Recycle,
    title: "Easy Waste Recycling",
    description:
      "Submit waste collection requests easily and let EcoCycle help you recycle responsibly.",
  },
  {
    icon: Clock,
    title: "Convenient Collection",
    description:
      "Request waste pickup from your location without the hassle of finding recycling centers.",
  },
  {
    icon: ShieldCheck,
    title: "Reliable Service",
    description:
      "Our organized collection process ensures responsible handling of your recyclable waste.",
  },
  {
    icon: Wallet,
    title: "Transparent Pricing",
    description:
      "Know the estimated value of your recyclable waste with clear category-based pricing.",
  },
  {
    icon: Leaf,
    title: "A Greener Environment",
    description:
      "Help reduce pollution, conserve natural resources, and build a sustainable future.",
  },
  {
    icon: Users,
    title: "Community Impact",
    description:
      "Become part of a community working together for cleaner neighborhoods and better living.",
  },
];

export default function WhyChooseUs() {
  return (
    <section className="bg-green-50 px-5 py-20 transition-colors duration-300 dark:bg-gray-950 sm:px-8 lg:px-16">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <p className="mb-3 text-sm font-bold uppercase tracking-widest text-green-700 dark:text-green-400">
            Why EcoCycle?
          </p>

          <h2 className="text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
            Why Choose Us?
          </h2>

          <p className="mt-4 leading-7 text-gray-600 dark:text-gray-400">
            We make waste collection and recycling simpler, more convenient, and
            more rewarding for everyone.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {benefits.map((benefit) => {
            const Icon = benefit.icon;

            return (
              <article
                key={benefit.title}
                className="group rounded-2xl border border-green-100 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-green-300 hover:shadow-lg dark:border-gray-800 dark:bg-gray-900 dark:hover:border-green-800"
              >
                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-green-100 text-green-700 transition duration-300 group-hover:bg-green-700 group-hover:text-white dark:bg-green-950 dark:text-green-400 dark:group-hover:bg-green-600 dark:group-hover:text-white">
                  <Icon size={28} strokeWidth={1.8} />
                </div>

                <h3 className="mb-3 text-xl font-bold text-gray-900 dark:text-white">
                  {benefit.title}
                </h3>

                <p className="text-sm leading-7 text-gray-600 dark:text-gray-400">
                  {benefit.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
