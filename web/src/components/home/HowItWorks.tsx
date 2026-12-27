import {
  ClipboardList,
  CheckCircle2,
  Truck,
  CreditCard,
  Recycle,
} from "lucide-react";

const steps = [
  {
    icon: ClipboardList,
    number: "01",
    title: "Submit a Request",
    description:
      "Choose your waste categories, provide estimated weights, and submit a collection request.",
  },
  {
    icon: CheckCircle2,
    number: "02",
    title: "Admin Approval",
    description:
      "Our admin reviews your request and approves it for the collection process.",
  },
  {
    icon: Truck,
    number: "03",
    title: "Waste Collection",
    description:
      "An assigned operator visits your location and collects your recyclable waste.",
  },
  {
    icon: CreditCard,
    number: "04",
    title: "Complete Payment",
    description:
      "Your final amount is calculated from the actual collected weight and applicable category prices.",
  },
  {
    icon: Recycle,
    number: "05",
    title: "Sort & Recycle",
    description:
      "Collected waste is sorted and sent for appropriate recycling and responsible processing.",
  },
];

export default function HowItWorks() {
  return (
    <section className="bg-white px-5 py-20 transition-colors duration-300 dark:bg-gray-900 sm:px-8 lg:px-16">
      <div className="mx-auto max-w-7xl">
        {/* Heading */}
        <div className="mx-auto mb-16 max-w-2xl text-center">
          <p className="mb-3 text-sm font-bold uppercase tracking-widest text-green-700 dark:text-green-400">
            Simple Process
          </p>

          <h2 className="text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
            How It Works
          </h2>

          <p className="mt-4 leading-7 text-gray-600 dark:text-gray-400">
            Turning your waste into valuable resources is easier than you think.
            Follow these five simple steps.
          </p>
        </div>

        {/* Steps */}
        <div className="relative grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <div key={step.number} className="relative text-center">
                {/* Connector */}
                {index !== steps.length - 1 && (
                  <div className="absolute left-[calc(50%+38px)] top-9 hidden h-0.5 w-[calc(100%-12px)] bg-green-200 dark:bg-green-900 lg:block" />
                )}

                {/* Icon */}
                <div className="relative mx-auto mb-6 flex h-19 w-19 items-center justify-center rounded-2xl border border-green-200 bg-green-50 text-green-700 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md dark:border-green-900 dark:bg-green-950 dark:text-green-400">
                  <Icon size={32} strokeWidth={1.8} />

                  <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-green-700 text-xs font-bold text-white dark:bg-green-500 dark:text-gray-950">
                    {index + 1}
                  </span>
                </div>

                <h3 className="mb-3 text-lg font-bold text-gray-900 dark:text-white">
                  {step.title}
                </h3>

                <p className="text-sm leading-7 text-gray-600 dark:text-gray-400">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
