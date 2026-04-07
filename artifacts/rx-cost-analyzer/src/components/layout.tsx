import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import {
  Pill,
  ArrowRightLeft,
  Menu,
  X,
  ChevronRight,
  Phone,
  Info,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

const NAV_LINKS = [
  { href: "/medicines", label: "Medicines" },
  { href: "/categories", label: "Categories" },
  { href: "/compare", label: "Compare" },
];

function NavLink({
  href,
  label,
  currentPath,
  onClick,
}: {
  href: string;
  label: string;
  currentPath: string;
  onClick?: () => void;
}) {
  const isActive = currentPath === href || (href !== "/" && currentPath.startsWith(href));
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`text-sm font-semibold transition-colors relative group ${
        isActive
          ? "text-primary"
          : "text-muted-foreground hover:text-foreground"
      }`}
    >
      {label}
      {isActive && (
        <span className="absolute -bottom-[21px] left-0 right-0 h-0.5 bg-primary rounded-full" />
      )}
    </Link>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [location]);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <div className="min-h-[100dvh] flex flex-col">
      {/* Sticky Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border bg-background/90 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="bg-primary text-primary-foreground p-1.5 rounded-lg shadow-sm group-hover:shadow-md group-hover:bg-primary/90 transition-all">
              <Pill className="w-5 h-5" />
            </div>
            <div className="leading-none">
              <span className="font-extrabold text-lg tracking-tight text-foreground block">
                RxSavings <span className="text-primary">India</span>
              </span>
              <span className="text-[10px] text-muted-foreground font-medium tracking-widest uppercase hidden sm:block">
                Medicine Price Comparison
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-7 border-l border-border pl-7 ml-2">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.href}
                href={link.href}
                label={link.label}
                currentPath={location}
              />
            ))}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-3 ml-auto">
            <Link href="/compare">
              <Button
                variant={location.startsWith("/compare") ? "default" : "outline"}
                size="sm"
                className="gap-2 font-semibold"
              >
                <ArrowRightLeft className="w-4 h-4" />
                Compare Brands
              </Button>
            </Link>
          </div>

          {/* Mobile menu toggle */}
          <button
            className="md:hidden ml-auto p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-background/95 backdrop-blur-sm md:hidden pt-16"
          onClick={() => setMobileOpen(false)}
        >
          <nav
            className="flex flex-col gap-1 p-4 border-b border-border"
            onClick={(e) => e.stopPropagation()}
          >
            {NAV_LINKS.map((link) => {
              const isActive =
                location === link.href ||
                (link.href !== "/" && location.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between px-4 py-3 rounded-xl font-semibold transition-colors ${
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-foreground hover:bg-muted"
                  }`}
                >
                  {link.label}
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </Link>
              );
            })}
            <div className="px-4 py-3">
              <Link href="/compare" onClick={() => setMobileOpen(false)}>
                <Button className="w-full gap-2 font-semibold">
                  <ArrowRightLeft className="w-4 h-4" />
                  Compare Brands
                </Button>
              </Link>
            </div>
          </nav>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="border-t border-border bg-card mt-auto">
        {/* Disclaimer banner */}
        <div className="bg-amber-50 border-b border-amber-200 py-3">
          <div className="container mx-auto px-4 flex items-start gap-3 text-amber-800">
            <Info className="w-4 h-4 mt-0.5 shrink-0" />
            <p className="text-xs leading-relaxed">
              <strong>Medical Disclaimer:</strong> RxSavings India provides price comparison
              information for educational purposes only. Prices may vary by pharmacy and
              region. Always consult a licensed doctor or pharmacist before changing
              medications. Do not substitute medicines without professional guidance.
            </p>
          </div>
        </div>

        <div className="container mx-auto px-4 py-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-10">
            {/* Brand column */}
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <div className="bg-primary text-primary-foreground p-1.5 rounded-lg">
                  <Pill className="w-4 h-4" />
                </div>
                <span className="font-extrabold text-base tracking-tight">
                  RxSavings India
                </span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                Empowering Indian patients and pharmacists to find the most
                cost-effective medicine options — from branded formulations to
                Jan Aushadhi generics.
              </p>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="gap-1 text-xs">
                  <ShieldCheck className="w-3 h-3" />
                  Trusted Price Data
                </Badge>
              </div>
            </div>

            {/* Navigation column */}
            <div>
              <h4 className="font-bold text-sm text-foreground uppercase tracking-widest mb-4">
                Browse
              </h4>
              <ul className="space-y-2">
                {[
                  { href: "/medicines", label: "All Medicines" },
                  { href: "/categories", label: "Therapeutic Categories" },
                  { href: "/compare", label: "Compare Brands" },
                  { href: "/medicines?category=Antidiabetic", label: "Antidiabetic Drugs" },
                  { href: "/medicines?category=Antihypertensive", label: "Antihypertensive Drugs" },
                ].map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center gap-1.5 group"
                    >
                      <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* About column */}
            <div>
              <h4 className="font-bold text-sm text-foreground uppercase tracking-widest mb-4">
                About
              </h4>
              <ul className="space-y-3 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <Pill className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span>
                    Data covers branded, generic, and Jan Aushadhi (BPPI) medicines available across India.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                  <span>
                    Generic medicines contain the same active ingredients as their branded equivalents and meet CDSCO standards.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Info className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <span>
                    Prices are indicative MRPs. Actual pharmacy prices may differ.
                  </span>
                </li>
              </ul>
            </div>
          </div>

          <Separator className="mb-6" />

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
            <p>
              &copy; {new Date().getFullYear()} RxSavings India. For informational
              purposes only.
            </p>
            <p className="text-center">
              Jan Aushadhi data sourced from BPPI (Bureau of Pharma PSUs of India).
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
