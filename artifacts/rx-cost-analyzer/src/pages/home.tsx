import { useState } from "react";
import { Link, useLocation } from "wouter";
import {
  Search,
  TrendingUp,
  Pill,
  BadgeIndianRupee,
  ChevronRight,
  ArrowRight,
  ShieldCheck,
  Store,
  BarChart2,
} from "lucide-react";
import {
  useGetAnalyticsSummary,
  useGetTrendingMedicines,
  useGetTopSavings,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";

import heroBg from "@/assets/images/hero.jpg";

const STAT_CONFIGS = [
  {
    key: "totalMedicines",
    label: "Medicines Tracked",
    icon: Pill,
    color: "text-primary",
    bg: "bg-primary/10",
    desc: "Generic drug formulations",
  },
  {
    key: "totalBrands",
    label: "Brands Analyzed",
    icon: BarChart2,
    color: "text-primary",
    bg: "bg-primary/10",
    desc: "Across all formulations",
  },
  {
    key: "averageSavingsPercent",
    label: "Avg. Savings",
    icon: BadgeIndianRupee,
    color: "text-accent",
    bg: "bg-accent/10",
    desc: "vs. most expensive brand",
    suffix: "%",
  },
  {
    key: "janAushadhiBrands",
    label: "Jan Aushadhi",
    icon: Store,
    color: "text-green-600",
    bg: "bg-green-100",
    desc: "Government generic brands",
  },
];

export default function Home() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");

  const { data: analytics, isLoading: analyticsLoading } = useGetAnalyticsSummary();
  const { data: trending, isLoading: trendingLoading } = useGetTrendingMedicines();
  const { data: topSavings, isLoading: topSavingsLoading } = useGetTopSavings();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/medicines?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div className="flex flex-col gap-14 pb-16">
      {/* ── Hero ── */}
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 z-0">
          <img
            src={heroBg}
            alt="Pharmacy background"
            className="w-full h-full object-cover opacity-[0.07]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/80 to-background" />
        </div>

        <div className="container relative z-10 mx-auto px-4 pt-20 pb-16 md:pt-28 md:pb-20 flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-4 py-1.5 mb-7">
            <ShieldCheck className="w-3.5 h-3.5 text-accent" />
            <span className="text-xs font-semibold text-accent tracking-wide uppercase">
              Save up to 94% on prescription medicines
            </span>
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold text-foreground tracking-tight max-w-3xl mb-5 leading-tight">
            Find the most{" "}
            <span className="text-primary">cost-effective</span>{" "}
            medicine brands in India.
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-10 leading-relaxed">
            Compare prices across generic and branded medicines. Discover Jan
            Aushadhi alternatives and make informed healthcare decisions.
          </p>

          <form
            onSubmit={handleSearch}
            className="w-full max-w-2xl flex items-center shadow-lg rounded-2xl bg-background p-2 border border-border gap-2"
          >
            <Search className="w-5 h-5 text-muted-foreground ml-2 shrink-0" />
            <Input
              type="search"
              placeholder="Search by medicine name, brand, or composition..."
              className="border-0 shadow-none focus-visible:ring-0 text-base h-12 flex-1 bg-transparent"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Button
              type="submit"
              size="lg"
              className="rounded-xl px-6 h-12 font-semibold gap-2 shrink-0"
            >
              Search
              <ArrowRight className="w-4 h-4" />
            </Button>
          </form>

          {/* Quick links */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-5">
            <span className="text-xs text-muted-foreground">Popular:</span>
            {["Metformin", "Atorvastatin", "Amlodipine", "Omeprazole", "Paracetamol"].map(
              (term) => (
                <button
                  key={term}
                  onClick={() => setLocation(`/medicines?q=${encodeURIComponent(term)}`)}
                  className="text-xs text-primary hover:text-primary/80 hover:underline transition-colors font-medium"
                >
                  {term}
                </button>
              )
            )}
          </div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="container mx-auto px-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {analyticsLoading
            ? Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-32 w-full rounded-2xl" />
              ))
            : analytics
            ? STAT_CONFIGS.map((cfg) => {
                const value = analytics[cfg.key as keyof typeof analytics];
                const Icon = cfg.icon;
                return (
                  <Card
                    key={cfg.key}
                    className="rounded-2xl border-border hover:shadow-md transition-shadow overflow-hidden"
                  >
                    <CardContent className="p-5 flex flex-col gap-3">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${cfg.bg}`}>
                        <Icon className={`w-4.5 h-4.5 ${cfg.color}`} />
                      </div>
                      <div>
                        <div className={`text-2xl md:text-3xl font-extrabold ${cfg.color}`}>
                          {typeof value === "number" ? value.toLocaleString() : value}
                          {cfg.suffix ?? ""}
                        </div>
                        <div className="font-semibold text-sm text-foreground mt-0.5">
                          {cfg.label}
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5">
                          {cfg.desc}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            : null}
        </div>
      </section>

      {/* ── Trending + Top Savings ── */}
      <div className="container mx-auto px-4 grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Trending Medicines */}
        <div className="lg:col-span-2 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-extrabold flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                Trending Medicines
              </h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                Most commonly searched formulations
              </p>
            </div>
            <Link href="/medicines">
              <Button variant="ghost" size="sm" className="text-primary gap-1 font-semibold">
                View All <ChevronRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {trendingLoading
              ? Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} className="h-36 w-full rounded-2xl" />
                ))
              : trending?.medicines.map((medicine) => (
                  <Link key={medicine.id} href={`/medicines/${medicine.id}`}>
                    <Card className="hover:border-primary/40 hover:shadow-md transition-all cursor-pointer h-full rounded-2xl group border-border">
                      <CardContent className="p-5 flex flex-col h-full gap-3">
                        <div>
                          <div className="flex justify-between items-start gap-2 mb-2">
                            <h3 className="font-bold text-base text-foreground group-hover:text-primary transition-colors line-clamp-1">
                              {medicine.name}
                            </h3>
                            <Badge
                              variant="outline"
                              className="bg-primary/5 text-primary border-primary/20 shrink-0 text-xs"
                            >
                              {medicine.brandCount} brands
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground font-mono bg-muted/60 px-2 py-0.5 rounded inline-block">
                            {medicine.composition}
                          </p>
                        </div>

                        <Separator />

                        <div className="flex justify-between items-end mt-auto">
                          <div>
                            <p className="text-[11px] text-muted-foreground mb-0.5 uppercase tracking-wider font-medium">
                              Price Range
                            </p>
                            <p className="font-semibold text-sm">
                              ₹{medicine.lowestPrice.toFixed(2)} –{" "}
                              ₹{medicine.highestPrice.toFixed(2)}
                            </p>
                          </div>
                          {medicine.maxSavingsPercent > 0 && (
                            <div className="text-right">
                              <p className="text-[11px] text-muted-foreground mb-0.5 uppercase tracking-wider font-medium">
                                Save up to
                              </p>
                              <Badge className="bg-accent text-accent-foreground border-0 text-sm font-bold">
                                {medicine.maxSavingsPercent}%
                              </Badge>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
          </div>
        </div>

        {/* Top Savings Categories */}
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-extrabold flex items-center gap-2">
                <BadgeIndianRupee className="w-5 h-5 text-accent" />
                Top Savings
              </h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                Categories with highest savings
              </p>
            </div>
            <Link href="/categories">
              <Button variant="ghost" size="sm" className="text-primary gap-1 font-semibold">
                All <ChevronRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>

          <div className="flex flex-col gap-3">
            {topSavingsLoading
              ? Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-20 w-full rounded-xl" />
                ))
              : topSavings?.categories.slice(0, 7).map((cat, index) => (
                  <Link
                    key={cat.category}
                    href={`/medicines?category=${encodeURIComponent(cat.category)}`}
                  >
                    <Card className="hover:border-accent/40 hover:shadow-sm transition-all cursor-pointer rounded-xl border-border">
                      <CardContent className="p-3.5 flex items-center gap-3">
                        <div className="bg-accent/10 border border-accent/20 rounded-xl w-9 h-9 flex items-center justify-center font-bold text-accent text-sm shrink-0">
                          {index + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-sm text-foreground truncate">
                            {cat.category}
                          </h4>
                          <p className="text-[11px] text-muted-foreground truncate">
                            Best: {cat.topMedicine}
                          </p>
                        </div>
                        <Badge className="bg-accent/10 text-accent border border-accent/30 font-bold text-xs shrink-0 hover:bg-accent/20">
                          {cat.maxSavingsPercent}%
                        </Badge>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
          </div>

          {/* Jan Aushadhi callout */}
          <Card className="rounded-2xl bg-green-50 border-green-200">
            <CardContent className="p-5">
              <div className="flex items-start gap-3">
                <div className="bg-green-100 p-2 rounded-xl shrink-0">
                  <Store className="w-4 h-4 text-green-700" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-green-900 mb-1">
                    Jan Aushadhi Stores
                  </h4>
                  <p className="text-xs text-green-800 leading-relaxed">
                    Government-backed generic medicines available at 9,000+
                    Pradhan Mantri Bhartiya Jan Aushadhi Kendras across India —
                    often 50–90% cheaper than branded alternatives.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* ── How it works ── */}
      <section className="bg-muted/40 border-y border-border py-14">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl font-extrabold mb-2">How RxSavings India Works</h2>
          <p className="text-muted-foreground mb-10 max-w-xl mx-auto text-sm">
            Three simple steps to find the most cost-effective medicine for your prescription.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
            {[
              {
                step: "1",
                title: "Search your medicine",
                desc: "Enter the generic drug name, brand name, or composition from your prescription.",
              },
              {
                step: "2",
                title: "Compare all brands",
                desc: "See all available brands side-by-side with prices, cost-effectiveness scores, and Jan Aushadhi options.",
              },
              {
                step: "3",
                title: "Make an informed choice",
                desc: "Share the cheapest equivalent with your pharmacist and save significantly on your prescription costs.",
              },
            ].map((item) => (
              <div key={item.step} className="flex flex-col items-center gap-3 p-6 bg-background rounded-2xl border border-border shadow-sm">
                <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-extrabold text-base">
                  {item.step}
                </div>
                <h3 className="font-bold text-base">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
