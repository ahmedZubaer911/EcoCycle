"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FiSun, FiMoon, FiUser, FiLogOut, FiChevronDown } from "react-icons/fi";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Services", href: "/services" },
  { name: "Categories", href: "/waste-categories" },
  { name: "Contact", href: "/contact" },
  { name: "About", href: "/#about" },
];

const dashboardRoutes: Record<string, string> = {
  ADMIN: "/admin/dashboard",
  OPERATOR: "/operator/dashboard",
  CUSTOMER: "/dashboard",
};

// Same links as DashboardSidebar, including Overview.
const dashboardNavigation: Record<string, { label: string; href: string }[]> = {
  CUSTOMER: [
    { label: "Overview", href: "/dashboard" },
    { label: "Request Pickup", href: "/dashboard/request-pickup" },
    { label: "My Requests", href: "/dashboard/requests" },
    { label: "Payments", href: "/dashboard/payments" },
  ],
  OPERATOR: [
    { label: "Overview", href: "/operator/dashboard" },
    { label: "Assigned Requests", href: "/operator/requests" },
    { label: "Recycling", href: "/operator/recycling" },
  ],
  ADMIN: [
    { label: "Overview", href: "/admin/dashboard" },
    { label: "Collection Requests", href: "/admin/requests" },
    { label: "Categories", href: "/admin/categories" },
    { label: "Operators", href: "/admin/operators" },
    { label: "Service Areas", href: "/admin/areas" },
  ],
};

export default function Navbar() {
  const router = useRouter();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const { data: session, isPending } = authClient.useSession();

  const user = session?.user as
    | {
        name: string;
        email: string;
        role?: string;
        image?: string | null;
      }
    | undefined;

  const dashboardLink = user?.role ? dashboardRoutes[user.role] : undefined;

  const roleDashboardLinks = user?.role
    ? dashboardNavigation[user.role] || []
    : [];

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

  // Logout
  const handleLogout = async () => {
    setIsLoggingOut(true);

    try {
      const { error } = await authClient.signOut();

      if (error) {
        toast.error(error.message || "Unable to log out.");
        return;
      }

      setIsProfileOpen(false);
      setIsMenuOpen(false);
      toast.success("Logged out successfully.");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Something went wrong while logging out.");
    } finally {
      setIsLoggingOut(false);
    }
  };

  const closeMenus = () => {
    setIsMenuOpen(false);
    setIsProfileOpen(false);
  };

  const userInitials = user?.name
    ?.split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-background/95 text-foreground backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        {/* Brand Logo */}
        <Link
          href="/"
          onClick={closeMenus}
          className="flex items-center gap-2.5"
        >
          <Image
            src="/images/ecocycle-logo.jpeg"
            alt="EcoCycle Logo"
            width={48}
            height={48}
            className="h-11 w-11 rounded-full object-cover"
            priority
          />

          <span className="text-2xl font-bold tracking-tight">
            Eco<span className="text-green-600">Cycle</span>
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden items-center gap-8 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              onClick={closeMenus}
              className="font-medium text-foreground/70 transition hover:text-green-600"
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 lg:flex">
          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="rounded-full p-2.5 text-gray-700 transition-colors hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
          >
            <FiMoon size={20} className="block dark:hidden" />
            <FiSun size={20} className="hidden dark:block" />
          </button>

          {isPending ? (
            <div className="h-10 w-28 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-800" />
          ) : user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                aria-expanded={isProfileOpen}
                className="flex items-center gap-2 rounded-xl px-3 py-2 transition hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                {user.image ? (
                  <Image
                    src={user.image}
                    alt={user.name || "User"}
                    width={36}
                    height={36}
                    className="h-9 w-9 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-green-100 font-semibold text-green-700 dark:bg-green-950 dark:text-green-400">
                    {userInitials || <FiUser />}
                  </span>
                )}

                <span className="max-w-28 truncate font-medium">
                  {user.name}
                </span>

                <FiChevronDown
                  className={`transition-transform ${
                    isProfileOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 top-full mt-3 w-60 rounded-xl border border-border bg-background p-2 shadow-xl">
                  <Link
                    href="/profile"
                    onClick={closeMenus}
                    className="block rounded-lg border-b border-border px-3 py-3 transition hover:bg-green-50 dark:hover:bg-green-950"
                  >
                    <p className="truncate font-semibold">{user.name}</p>
                    <p className="truncate text-sm text-foreground/60">
                      {user.email}
                    </p>
                    <p className="mt-1 text-xs font-semibold uppercase text-green-600">
                      {user.role || "User"}
                    </p>
                  </Link>

                  {dashboardLink && (
                    <Link
                      href={dashboardLink}
                      onClick={closeMenus}
                      className="mt-2 block rounded-lg px-3 py-2.5 text-sm transition hover:bg-green-50 hover:text-green-700 dark:hover:bg-green-950 dark:hover:text-green-400"
                    >
                      My Dashboard
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-red-600 transition hover:bg-red-300 disabled:opacity-50 dark:hover:bg-red-950"
                  >
                    <FiLogOut />
                    {isLoggingOut ? "Logging out..." : "Logout"}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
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
            </>
          )}
        </div>

        {/* Tablet and Mobile Actions */}
        <div className="flex items-center gap-3 lg:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="rounded-full p-2.5 text-gray-700 transition-colors hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
          >
            <FiMoon size={20} className="block dark:hidden" />
            <FiSun size={20} className="hidden dark:block" />
          </button>

          <button
            type="button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle navigation menu"
            aria-expanded={isMenuOpen}
            className="text-2xl"
          >
            {isMenuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {/* Tablet and Mobile Menu */}
      {isMenuOpen && (
        <div className="border-t border-border bg-background px-6 py-5 lg:hidden">
          <div className="flex flex-col gap-5">
            {/* User Profile */}
            {user && !isPending && (
              <Link
                href="/profile"
                onClick={closeMenus}
                className="flex items-center gap-3 border-b border-border pb-4 transition hover:text-green-600"
              >
                {user.image ? (
                  <Image
                    src={user.image}
                    alt={user.name || "User"}
                    width={42}
                    height={42}
                    className="h-10 w-10 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 font-semibold text-green-700 dark:bg-green-950 dark:text-green-400">
                    {userInitials || <FiUser />}
                  </span>
                )}

                <div className="min-w-0">
                  <p className="truncate font-semibold">{user.name}</p>
                  <p className="truncate text-sm text-foreground/60">
                    {user.email}
                  </p>
                  <p className="truncate text-xs font-semibold uppercase text-green-600">
                    {user.role || "User"}
                  </p>
                </div>
              </Link>
            )}

            {/* Public Navigation */}
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={closeMenus}
                className="font-medium text-foreground/70 transition hover:text-green-600"
              >
                {link.name}
              </Link>
            ))}

            <hr className="border-border" />

            {isPending ? (
              <div className="h-10 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-800" />
            ) : user ? (
              <>
                {/* Role-specific Dashboard Navigation */}
                <div className="flex flex-col gap-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-foreground/50">
                    Dashboard Navigation
                  </p>

                  {roleDashboardLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={closeMenus}
                      className="font-medium text-foreground/70 transition hover:text-green-600"
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>

                <hr className="border-border" />

                {/* Logout */}
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="flex items-center gap-2 rounded px-1 text-left font-medium text-red-600 transition hover:text-red-700 disabled:opacity-50 dark:hover:text-red-400"
                >
                  <FiLogOut />
                  {isLoggingOut ? "Logging out..." : "Logout"}
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={closeMenus}
                  className="font-medium text-green-700 dark:text-green-400"
                >
                  Login
                </Link>

                <Link
                  href="/register"
                  onClick={closeMenus}
                  className="rounded-lg bg-green-700 px-5 py-2.5 text-center font-semibold text-white hover:bg-green-800"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
