"use client";

import Link from "next/link";
import {
  FiArrowRight,
  FiCalendar,
  FiCheckCircle,
  FiMapPin,
  FiTruck,
} from "react-icons/fi";
import { GiRecycle } from "react-icons/gi";
import { motion, useReducedMotion } from "motion/react";

export default function Hero() {
  const shouldReduceMotion = useReducedMotion();

  const fadeUp = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 25 },
    visible: { opacity: 1, y: 0 },
  };

  const transition = {
    duration: shouldReduceMotion ? 0 : 0.65,
    ease: "easeOut" as const,
  };

  return (
    <section className="overflow-hidden bg-linear-to-br from-green-50 via-white to-emerald-50 dark:from-gray-950 dark:via-gray-900 dark:to-green-950">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 py-20 md:grid-cols-2 md:py-28">
        {/* Left Content */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: {
              transition: {
                staggerChildren: shouldReduceMotion ? 0 : 0.15,
              },
            },
          }}
          className="space-y-7"
        >
          <motion.div
            variants={fadeUp}
            transition={transition}
            className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-100/70 px-4 py-2 text-sm font-semibold text-green-800 dark:border-green-800 dark:bg-green-950 dark:text-green-300"
          >
            <GiRecycle size={17} />
            Smart Waste Management Platform
          </motion.div>

          <motion.h1
            variants={fadeUp}
            transition={transition}
            className="max-w-xl text-4xl leading-tight font-extrabold tracking-tight text-gray-900 sm:text-5xl lg:text-6xl dark:text-white"
          >
            Make Waste
            <span className="text-green-600 dark:text-green-400">
              {" "}
              Valuable.
            </span>
            <br />
            Build a Greener Tomorrow.
          </motion.h1>

          <motion.p
            variants={fadeUp}
            transition={transition}
            className="max-w-lg text-base leading-8 text-gray-600 sm:text-lg dark:text-gray-300"
          >
            EcoCycle connects communities with smarter waste collection and
            recycling services. Schedule pickups, track your waste, and make a
            positive environmental impact.
          </motion.p>

          {/* Action Buttons */}
          <motion.div
            variants={fadeUp}
            transition={transition}
            className="flex flex-wrap gap-4"
          >
            <motion.div
              whileHover={
                shouldReduceMotion ? undefined : { scale: 1.04, y: -3 }
              }
              whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
            >
              <Link
                href="/collection"
                className="inline-flex items-center gap-2 rounded-xl bg-green-700 px-6 py-3.5 font-semibold text-white shadow-lg shadow-green-700/20 transition hover:bg-green-800 dark:bg-green-600 dark:hover:bg-green-500"
              >
                <FiCalendar size={19} />
                Schedule a Pickup
                <FiArrowRight size={18} />
              </Link>
            </motion.div>

            <motion.div
              whileHover={
                shouldReduceMotion ? undefined : { scale: 1.04, y: -3 }
              }
              whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
            >
              <Link
                href="/services"
                className="inline-flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-6 py-3.5 font-semibold text-gray-800 transition hover:border-green-600 hover:text-green-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:hover:border-green-400 dark:hover:text-green-400"
              >
                Explore Services
              </Link>
            </motion.div>
          </motion.div>

          {/* Trust Indicators */}
          <motion.div
            variants={fadeUp}
            transition={transition}
            className="flex flex-wrap gap-x-6 gap-y-3 pt-3 text-sm text-gray-600 dark:text-gray-400"
          >
            <div className="flex items-center gap-2">
              <FiCheckCircle className="text-green-600 dark:text-green-400" />
              Easy Scheduling
            </div>

            <div className="flex items-center gap-2">
              <FiCheckCircle className="text-green-600 dark:text-green-400" />
              Track Collections
            </div>
          </motion.div>
        </motion.div>

        {/* Right Illustration */}
        <motion.div
          initial={{
            opacity: 0,
            x: shouldReduceMotion ? 0 : 45,
          }}
          animate={{ opacity: 1, x: 0 }}
          transition={{
            duration: shouldReduceMotion ? 0 : 0.8,
            delay: shouldReduceMotion ? 0 : 0.2,
            ease: "easeOut",
          }}
          className="relative mx-auto w-full max-w-lg"
        >
          {/* Decorative Background */}
          <motion.div
            animate={
              shouldReduceMotion
                ? undefined
                : {
                    scale: [1, 1.08, 1],
                    opacity: [0.5, 0.8, 0.5],
                  }
            }
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute inset-8 rounded-full bg-green-200/60 blur-3xl dark:bg-green-900/30"
          />

          {/* Main Illustration Card */}
          <div className="relative rounded-3xl border border-green-100 bg-white p-6 shadow-2xl shadow-green-900/10 sm:p-8 dark:border-gray-700 dark:bg-gray-900">
            <div className="mb-8 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  EcoCycle Collection
                </p>
                <h2 className="mt-1 text-xl font-bold text-gray-900 dark:text-white">
                  Your greener journey
                </h2>
              </div>

              <div className="rounded-2xl bg-green-100 p-3 text-green-700 dark:bg-green-950 dark:text-green-400">
                <GiRecycle size={28} />
              </div>
            </div>

            {/* Collection Status */}
            <div className="rounded-2xl bg-green-50 p-5 dark:bg-gray-800">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Collection status
                  </p>
                  <p className="mt-1 text-lg font-bold text-green-700 dark:text-green-400">
                    Ready for pickup
                  </p>
                </div>

                <div className="rounded-full bg-green-100 p-3 text-green-700 dark:bg-green-900 dark:text-green-300">
                  <FiTruck size={25} />
                </div>
              </div>

              <div className="mt-5 h-2 overflow-hidden rounded-full bg-green-200 dark:bg-gray-700">
                <motion.div
                  initial={{ width: "0%" }}
                  animate={{ width: "66.67%" }}
                  transition={{
                    duration: shouldReduceMotion ? 0 : 1.2,
                    delay: shouldReduceMotion ? 0 : 0.6,
                  }}
                  className="h-full rounded-full bg-green-600 dark:bg-green-400"
                />
              </div>

              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                Smart collection management
              </p>
            </div>

            {/* Collection Details */}
            <div className="mt-5 space-y-4">
              <div className="flex items-center gap-4 rounded-xl border border-gray-100 p-4 dark:border-gray-700">
                <div className="rounded-xl bg-blue-50 p-3 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                  <FiMapPin size={22} />
                </div>

                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                    Collection Location
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Your registered address
                  </p>
                </div>

                <FiCheckCircle className="text-green-600 dark:text-green-400" />
              </div>

              <div className="flex items-center gap-4 rounded-xl border border-gray-100 p-4 dark:border-gray-700">
                <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
                  <FiCalendar size={22} />
                </div>

                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                    Flexible Scheduling
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Plan your waste collection
                  </p>
                </div>

                <FiCheckCircle className="text-green-600 dark:text-green-400" />
              </div>
            </div>

            {/* Bottom Highlight */}
            <div className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-green-700 px-4 py-3 text-sm font-semibold text-white dark:bg-green-600">
              <GiRecycle size={18} />
              Small Actions. Big Impact.
            </div>
          </div>

          {/* Floating Decorative Icon */}
          <motion.div
            animate={
              shouldReduceMotion
                ? undefined
                : {
                    y: [0, -12, 0],
                    rotate: [0, 8, 0],
                  }
            }
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute -right-4 -top-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-green-600 text-white shadow-xl sm:-right-6"
          >
            <GiRecycle size={32} />
          </motion.div>

          {/* Bottom Floating Badge */}
          <motion.div
            animate={shouldReduceMotion ? undefined : { y: [0, 8, 0] }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute -bottom-5 -left-4 rounded-2xl border border-green-100 bg-white px-5 py-3 shadow-lg dark:border-gray-700 dark:bg-gray-800 sm:-left-6"
          >
            <p className="text-sm font-bold text-green-700 dark:text-green-400">
              Go Green!
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Make every action count
            </p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
