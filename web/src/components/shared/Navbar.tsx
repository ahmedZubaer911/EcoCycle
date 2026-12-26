"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FiSun, FiMoon } from "react-icons/fi";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "About", href: "/about" },
  { name: "Services", href: "/services" },
  { name: "Contact", href: "/contact" },
];

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Load saved theme
  useEffect(() => {
    const savedTheme = localStorage.getItem("ecocycle-theme");

    const shouldUseDark = savedTheme
      ? savedTheme === "dark"
      : window.matchMedia("(prefers-color-scheme: dark)").matches;

    document.documentElement.classList.toggle("dark", shouldUseDark);
  }, []);

  // Toggle theme
  const toggleTheme = () => {
    const isDark = document.documentElement.classList.contains("dark");
    const nextTheme = !isDark;

    document.documentElement.classList.toggle("dark", nextTheme);

    localStorage.setItem("ecocycle-theme", nextTheme ? "dark" : "light");
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-background/95 text-foreground backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        {/* Brand Logo */}
        <Link
          href="/"
          onClick={() => setIsMenuOpen(false)}
          className="flex items-center gap-2.5"
        >
          <svg
            width="38"
            height="38"
            viewBox="0 0 40 40"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <circle cx="20" cy="20" r="19" fill="#15803D" />

            <path
              d="M11 22C11 14 17 9 27 10C27 19 22 25 14 25"
              stroke="white"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            <path
              d="M13 30C17 24 21 20 27 16"
              stroke="white"
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            <path
              d="M26 10L27 16L32 13"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          <span className="text-2xl font-bold tracking-tight">
            Eco<span className="text-green-600">Cycle</span>
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="font-medium text-foreground/70 transition hover:text-green-600"
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="rounded-full p-2.5 text-gray-700 transition-colors
             hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
          >
            <FiMoon size={20} className="block dark:hidden" />
            <FiSun size={20} className="hidden dark:block" />
          </button>

          <Link
            href="/login"
            className="rounded-lg px-4 py-2 font-medium text-green-700 transition hover:bg-green-50 dark:text-green-400 dark:hover:bg-green-950"
          >
            Login
          </Link>

          <Link
            href="/register"
            className="rounded-lg bg-green-700 px-5 py-2.5 font-semibold text-white transition hover:bg-green-800"
          >
            Get Started
          </Link>
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-3 md:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="rounded-full p-2.5 text-gray-700 transition-colors
             hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
          >
            <FiMoon size={20} className="block dark:hidden" />
            <FiSun size={20} className="hidden dark:block" />
          </button>

          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle navigation menu"
            aria-expanded={isMenuOpen}
            className="text-2xl"
          >
            {isMenuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="border-t border-border bg-background px-6 py-5 md:hidden">
          <div className="flex flex-col gap-5">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setIsMenuOpen(false)}
                className="font-medium text-foreground/80 hover:text-green-600"
              >
                {link.name}
              </Link>
            ))}

            <hr className="border-border" />

            <Link
              href="/login"
              onClick={() => setIsMenuOpen(false)}
              className="font-medium text-green-700 dark:text-green-400"
            >
              Login
            </Link>

            <Link
              href="/register"
              onClick={() => setIsMenuOpen(false)}
              className="rounded-lg bg-green-700 px-5 py-2.5 text-center font-semibold text-white hover:bg-green-800"
            >
              Get Started
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
