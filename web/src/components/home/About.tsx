"use client";

import Link from "next/link";
import {
  FiArrowRight,
  FiCheckCircle,
  FiGlobe,
  FiTruck,
  FiUsers,
} from "react-icons/fi";
import { FaRecycle } from "react-icons/fa";
import { motion, useReducedMotion } from "motion/react";

const features = [
  {
    icon: FiTruck,
    title: "Smart Collection",
    description:
      "Schedule waste pickups easily and keep track of your collection requests.",
  },
  {
    icon: FaRecycle,
    title: "Responsible Recycling",
    description:
      "Encourage proper waste sorting and give recyclable materials a new purpose.",
  },
  {
    icon: FiUsers,
    title: "Community Impact",
    description:
      "Bring communities together to create cleaner neighborhoods and a greener future.",
  },
];

export default function About() {
  const shouldReduceMotion = useReducedMotion();

  const fadeUp = {
    hidden: {
      opacity: 0,
      y: shouldReduceMotion ? 0 : 30,
    },
    visible: {
      opacity: 1,
      y: 0,
    },
  };

  const transition = {
    duration: shouldReduceMotion ? 0 : 0.6,
    ease: "easeOut" as const,
  };

  return (
    <section
      id="about"
      className="scroll-mt-24 overflow-hidden bg-white px-6 py-20 dark:bg-gray-950 md:px-12 lg:px-20 lg:py-28"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-2">
        {/* Left: Illustration */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, x: -35 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={transition}
          className="relative mx-auto w-full max-w-lg"
        >
          <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-4xl border border-green-200 bg-linear-to-br from-lime-200 via-green-200 to-emerald-300 shadow-xl shadow-green-900/10 dark:border-green-900 dark:from-green-950 dark:via-emerald-950 dark:to-gray-900">
            {/* Decorative circles */}
            <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full border-30 border-white/30" />
            <div className="absolute -bottom-16 -left-12 h-64 w-64 rounded-full border-35 border-green-500/10" />

            {/* Main illustration */}
            <div className="relative flex h-64 w-64 items-center justify-center rounded-full border border-white/70 bg-white/90 shadow-2xl shadow-green-900/20 backdrop-blur-sm dark:border-gray-700 dark:bg-gray-800/90">
              <div className="flex h-48 w-48 items-center justify-center rounded-full bg-linear-to-br from-green-300 via-emerald-400 to-teal-500 shadow-inner dark:from-green-800 dark:to-emerald-950">
                <FaRecycle
                  className="h-20 w-20 text-white drop-shadow-md"
                  strokeWidth={1.5}
                />
              </div>
            </div>

            {/* Floating labels */}
            <motion.div
              animate={shouldReduceMotion ? undefined : { y: [0, -8, 0] }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute left-5 top-12 rounded-2xl bg-white px-4 py-3 shadow-lg dark:bg-gray-800"
            >
              <div className="flex items-center gap-2">
                <FiGlobe className="text-xl text-green-600 dark:text-green-400" />
                <span className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                  Go Green
                </span>
              </div>
            </motion.div>

            <motion.div
              animate={shouldReduceMotion ? undefined : { y: [0, 8, 0] }}
              transition={{
                duration: 3.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute bottom-12 right-5 rounded-2xl bg-white px-4 py-3 shadow-lg dark:bg-gray-800"
            >
              <div className="flex items-center gap-2">
                <FiCheckCircle className="text-xl text-green-600 dark:text-green-400" />
                <span className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                  Cleaner Future
                </span>
              </div>
            </motion.div>
          </div>

          <p className="mt-4 text-center text-sm text-gray-500 dark:text-gray-400">
            Small actions today. A better planet tomorrow.
          </p>
        </motion.div>

        {/* Right: Content */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={{
            hidden: {},
            visible: {
              transition: {
                staggerChildren: shouldReduceMotion ? 0 : 0.15,
              },
            },
          }}
          className="flex flex-col"
        >
          <motion.div variants={fadeUp} transition={transition}>
            <span className="inline-flex items-center gap-2 rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-700 dark:bg-green-900/40 dark:text-green-400">
              <FaRecycle className="text-lg" />
              About EcoCycle
            </span>
          </motion.div>

          <motion.h2
            variants={fadeUp}
            transition={transition}
            className="mt-6 text-3xl leading-tight font-bold text-gray-900 dark:text-white md:text-4xl lg:text-5xl"
          >
            Turning Waste Into
            <span className="text-green-600 dark:text-green-400"> Worth.</span>
            <br />
            Building a Better Tomorrow.
          </motion.h2>

          <motion.p
            variants={fadeUp}
            transition={transition}
            className="mt-6 text-base leading-8 text-gray-600 dark:text-gray-300"
          >
            EcoCycle is a smart waste collection and recycling platform designed
            to make waste management easier, more organized, and more
            sustainable. We connect communities with responsible collection and
            recycling services to reduce waste and protect our environment.
          </motion.p>

          <motion.p
            variants={fadeUp}
            transition={transition}
            className="mt-4 text-base leading-8 text-gray-600 dark:text-gray-300"
          >
            Our goal is simple: make responsible waste disposal accessible to
            everyone and turn everyday actions into meaningful environmental
            change.
          </motion.p>

          {/* Feature cards */}
          <div className="mt-8 grid gap-5">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <motion.div
                  key={feature.title}
                  variants={fadeUp}
                  transition={transition}
                  className="flex gap-4 rounded-2xl border border-gray-100 bg-gray-50 p-4 transition-colors hover:border-green-200 hover:bg-green-50/70 dark:border-gray-800 dark:bg-gray-900 dark:hover:border-green-900 dark:hover:bg-green-950/30"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-green-100 text-xl text-green-700 dark:bg-green-900/50 dark:text-green-400">
                    <Icon />
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {feature.title}
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-gray-600 dark:text-gray-400">
                      {feature.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Learn More Button */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={transition}
            className="mx-auto mt-10 flex w-full justify-center"
          >
            <Link
              href="/#about"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 px-6 py-3 font-semibold text-white transition-all hover:bg-green-700 hover:shadow-lg hover:shadow-green-600/20"
            >
              Learn More
              <FiArrowRight />
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
