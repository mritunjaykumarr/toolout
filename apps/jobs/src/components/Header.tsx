"use client";

import * as React from "react";
import Link from "next/link";
import {
  Briefcase,
  Menu,
  X,
  ArrowUpRight,
  Building2,
  User,
  LogOut,
  ChevronDown,
  Sparkles,
  ShieldAlert,
} from "lucide-react";
import { Button } from "./ui/Button";
import { Container } from "./ui/Container";
import { Badge } from "./ui/Badge";
import { useAuth } from "@/components/AuthProvider";

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [userMenuOpen, setUserMenuOpen] = React.useState(false);
  const { user, role, fullName, avatarUrl, loading, signOut } = useAuth();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90 transition-colors">
      <Container size="xl">
        <div className="flex h-16 items-center justify-between">
          {/* Logo & Brand */}
          <div className="flex items-center gap-8">
            <Link
              href="/"
              className="flex items-center gap-2.5 font-bold text-xl text-slate-900 dark:text-white transition-opacity hover:opacity-90"
              aria-label="ToolOut Jobs Homepage"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-700 to-indigo-600 text-white shadow-sm shadow-blue-500/20">
                <Briefcase className="h-5 w-5" />
              </div>
              <span className="tracking-tight">
                Tool<span className="text-blue-600 dark:text-blue-400">Out</span>
                <span className="ml-1 text-xs font-semibold uppercase px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300">
                  Jobs
                </span>
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-6" aria-label="Main Navigation">
              <Link
                href="/jobs"
                className="text-sm font-medium text-slate-600 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400 transition-colors"
              >
                Find Jobs
              </Link>
              <Link
                href="/companies"
                className="text-sm font-medium text-slate-600 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400 transition-colors"
              >
                Companies
              </Link>
              <a
                href="https://toolout.online"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
              >
                ToolOut Main Tools
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </nav>
          </div>

          {/* Right Action Buttons */}
          <div className="hidden md:flex items-center gap-3">
            {loading ? (
              <div className="h-9 w-32 rounded-lg bg-slate-100 dark:bg-slate-800 animate-pulse" />
            ) : user ? (
              /* Signed-in user view */
              <div className="flex items-center gap-2.5">
                {role === "admin" && (
                  <Link href="/admin">
                    <Button variant="outline" size="sm" className="gap-1.5 font-medium border-indigo-300 text-indigo-700 bg-indigo-50/50 hover:bg-indigo-100">
                      <ShieldAlert className="w-3.5 h-3.5 text-indigo-600" />
                      Admin Trust Desk
                    </Button>
                  </Link>
                )}
                {role === "employer" ? (
                  <Link href="/employer">
                    <Button variant="outline" size="sm" className="gap-1.5 font-medium">
                      <Building2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                      Employer Desk
                    </Button>
                  </Link>
                ) : (
                  <Link href="/candidate">
                    <Button variant="outline" size="sm" className="gap-1.5 font-medium">
                      <User className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                      Candidate Workspace
                    </Button>
                  </Link>
                )}

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors text-xs font-medium text-slate-800 dark:text-slate-200"
                    aria-expanded={userMenuOpen}
                  >
                    <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center text-[10px] font-bold overflow-hidden flex-shrink-0">
                      {avatarUrl ? (
                        <img
                          src={avatarUrl}
                          alt={fullName || "User"}
                          className="w-full h-full object-cover rounded-full"
                          onError={(e) => {
                            (e.currentTarget as HTMLElement).style.display = "none";
                          }}
                        />
                      ) : (
                        (fullName || "U").charAt(0).toUpperCase()
                      )}
                    </div>
                    <span className="max-w-[120px] truncate">{fullName}</span>
                    <Badge variant={role === "employer" ? "accent" : "default"} className="capitalize text-[10px] py-0 px-1">
                      {role || "user"}
                    </Badge>
                    <ChevronDown className="w-3 h-3 text-slate-400" />
                  </button>

                  {userMenuOpen && (
                    <div
                      className="absolute right-0 mt-2 w-52 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                      onMouseLeave={() => setUserMenuOpen(false)}
                    >
                      <div className="px-3.5 py-2.5 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center text-xs font-bold overflow-hidden flex-shrink-0">
                          {avatarUrl ? (
                            <img
                              src={avatarUrl}
                              alt={fullName || "User"}
                              className="w-full h-full object-cover rounded-full"
                            />
                          ) : (
                            (fullName || "U").charAt(0).toUpperCase()
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                            {fullName}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {user.email}
                          </p>
                        </div>
                      </div>

                      <div className="py-1">
                        {role === "admin" && (
                          <Link
                            href="/admin"
                            onClick={() => setUserMenuOpen(false)}
                            className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-indigo-600 hover:bg-indigo-50"
                          >
                            <ShieldAlert className="w-3.5 h-3.5 text-indigo-600" />
                            Admin Moderation Console
                          </Link>
                        )}
                        {role === "employer" ? (
                          <Link
                            href="/employer"
                            onClick={() => setUserMenuOpen(false)}
                            className="flex items-center gap-2 px-3.5 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                          >
                            <Building2 className="w-3.5 h-3.5 text-slate-400" />
                            Employer Desk
                          </Link>
                        ) : (
                          <>
                            <Link
                              href="/candidate"
                              onClick={() => setUserMenuOpen(false)}
                              className="flex items-center gap-2 px-3.5 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                            >
                              <User className="w-3.5 h-3.5 text-slate-400" />
                              Candidate Workspace
                            </Link>
                            <Link
                              href="/candidate/applications"
                              onClick={() => setUserMenuOpen(false)}
                              className="flex items-center gap-2 px-3.5 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                            >
                              <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                              My Applications
                            </Link>
                            <Link
                              href="/candidate/onboarding"
                              onClick={() => setUserMenuOpen(false)}
                              className="flex items-center gap-2 px-3.5 py-2 text-xs text-blue-600 dark:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                              Profile Wizard
                            </Link>
                          </>
                        )}
                      </div>

                      <div className="pt-1 border-t border-slate-100 dark:border-slate-800">
                        <button
                          type="button"
                          onClick={() => {
                            setUserMenuOpen(false);
                            signOut();
                          }}
                          className="w-full flex items-center gap-2 px-3.5 py-2 text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 text-left"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* Guest / unauthenticated view */
              <>
                <Link href="/employer">
                  <Button variant="ghost" size="sm" className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    <Building2 className="w-4 h-4 mr-1 text-slate-500" />
                    For Employers
                  </Button>
                </Link>
                <div className="h-4 w-px bg-slate-200 dark:bg-slate-700" />
                <Link href="/login">
                  <Button variant="outline" size="sm">
                    <User className="w-3.5 h-3.5 mr-1 text-slate-500" />
                    Sign In
                  </Button>
                </Link>
                <Link href="/register">
                  <Button variant="primary" size="sm">
                    Register
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu trigger */}
          <div className="flex md:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </Container>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 pt-2 pb-6 space-y-4 shadow-lg animate-in fade-in slide-in-from-top duration-200">
          <nav className="flex flex-col space-y-2.5 pt-2" aria-label="Mobile Navigation">
            <Link
              href="/jobs"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Find Jobs
            </Link>
            <Link
              href="/companies"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Companies
            </Link>
            {user ? (
              role === "employer" ? (
                <Link
                  href="/employer"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 rounded-lg text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Employer Hiring Desk
                </Link>
              ) : (
                <>
                  <Link
                    href="/candidate"
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-3 py-2 rounded-lg text-sm font-medium text-blue-600 dark:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Candidate Workspace
                  </Link>
                  <Link
                    href="/candidate/onboarding"
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-3 py-2 rounded-lg text-sm font-medium text-blue-600 dark:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Profile Wizard
                  </Link>
                </>
              )
            ) : (
              <Link
                href="/employer"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                For Employers / Post Jobs
              </Link>
            )}
            <a
              href="https://toolout.online"
              target="_blank"
              rel="noreferrer"
              className="px-3 py-2 rounded-lg text-sm font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 flex items-center justify-between"
            >
              <span>ToolOut Main Tools</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </nav>

          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-2.5">
            {user ? (
              <div className="space-y-2">
                <div className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 text-xs">
                  <p className="font-semibold text-slate-800 dark:text-slate-200">{fullName}</p>
                  <p className="text-slate-500 dark:text-slate-400">{user.email}</p>
                  <Badge variant={role === "employer" ? "accent" : "default"} className="mt-1 capitalize">
                    {role}
                  </Badge>
                </div>
                <Button
                  variant="outline"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    signOut();
                  }}
                  className="w-full justify-center text-red-600 hover:text-red-700"
                >
                  <LogOut className="w-4 h-4 mr-1.5" />
                  Sign Out
                </Button>
              </div>
            ) : (
              <>
                <Link href="/login" onClick={() => setMobileMenuOpen(false)} className="w-full">
                  <Button variant="outline" className="w-full justify-center">
                    Sign In
                  </Button>
                </Link>
                <Link href="/register" onClick={() => setMobileMenuOpen(false)} className="w-full">
                  <Button variant="primary" className="w-full justify-center">
                    Register Account
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
