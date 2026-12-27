import Link from "next/link";
import { Recycle, MapPin, Mail, Phone } from "lucide-react";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaXTwitter,
} from "react-icons/fa6";
import CurrentYear from "./CurrentYear";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Waste Categories", href: "/waste-categories" },
];

const supportLinks = [
  { label: "Contact Us", href: "/contact" },
  { label: "Login", href: "/login" },
  { label: "Register", href: "/register" },
];

export default function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-gray-50 transition-colors duration-300 dark:border-gray-800 dark:bg-gray-950">
      <div className="mx-auto max-w-7xl px-5 pb-8 pt-16 sm:px-8 lg:px-16">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Link href="/" className="mb-5 inline-flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-700 text-white">
                <Recycle size={24} />
              </div>

              <span className="text-2xl font-bold text-gray-900 dark:text-white">
                Eco
                <span className="text-green-700 dark:text-green-400">
                  Cycle
                </span>
              </span>
            </Link>

            <p className="max-w-xs text-sm leading-7 text-gray-600 dark:text-gray-400">
              Making waste collection and recycling easier for everyone.
              Together, we can create a cleaner and more sustainable future.
            </p>

            <div className="mt-6 flex items-center gap-3">
              <a
                href="#"
                aria-label="Facebook"
                className="rounded-lg bg-gray-200 p-2.5 text-gray-700 transition hover:bg-green-700 hover:text-white dark:bg-gray-800 dark:text-gray-300"
              >
                <FaFacebookF size={18} />
              </a>

              <a
                href="#"
                aria-label="Instagram"
                className="rounded-lg bg-gray-200 p-2.5 text-gray-700 transition hover:bg-green-700 hover:text-white dark:bg-gray-800 dark:text-gray-300"
              >
                <FaInstagram size={18} />
              </a>

              <a
                href="#"
                aria-label="LinkedIn"
                className="rounded-lg bg-gray-200 p-2.5 text-gray-700 transition hover:bg-green-700 hover:text-white dark:bg-gray-800 dark:text-gray-300"
              >
                <FaLinkedinIn size={18} />
              </a>

              <a
                href="#"
                aria-label="X"
                className="rounded-lg bg-gray-200 p-2.5 text-gray-700 transition hover:bg-green-700 hover:text-white dark:bg-gray-800 dark:text-gray-300"
              >
                <FaXTwitter size={18} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-6 text-lg font-bold text-gray-900 dark:text-white">
              Quick Links
            </h3>

            <ul className="space-y-4">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-600 transition hover:text-green-700 dark:text-gray-400 dark:hover:text-green-400"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="mb-6 text-lg font-bold text-gray-900 dark:text-white">
              Support
            </h3>

            <ul className="space-y-4">
              {supportLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-600 transition hover:text-green-700 dark:text-gray-400 dark:hover:text-green-400"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-6 text-lg font-bold text-gray-900 dark:text-white">
              Get in Touch
            </h3>

            <ul className="space-y-5">
              <li className="flex items-start gap-3 text-sm text-gray-600 dark:text-gray-400">
                <MapPin
                  size={19}
                  className="mt-0.5 shrink-0 text-green-700 dark:text-green-400"
                />
                <span>Bangladesh</span>
              </li>

              <li className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                <Mail
                  size={19}
                  className="shrink-0 text-green-700 dark:text-green-400"
                />
                <a
                  href="mailto:support@ecocycle.com"
                  className="transition hover:text-green-700 dark:hover:text-green-400"
                >
                  support@ecocycle.com
                </a>
              </li>

              <li className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                <Phone
                  size={19}
                  className="shrink-0 text-green-700 dark:text-green-400"
                />
                <span>Contact support</span>
              </li>
            </ul>

            <Link
              href="/contact"
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-green-700 transition hover:text-green-800 dark:text-green-400 dark:hover:text-green-300"
            >
              Contact Us
            </Link>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-gray-200 pt-7 text-center dark:border-gray-800 sm:flex-row sm:text-left">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            © <CurrentYear/> EcoCycle. All rights reserved.
          </p>

          <p className="text-sm text-gray-500 dark:text-gray-400">
            Built for a cleaner, greener tomorrow.
          </p>
        </div>
      </div>
    </footer>
  );
}
