import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Search, TrendingUp, Activity, Pill, BadgeIndianRupee, ChevronRight } from "lucide-react";
import { useGetAnalyticsSummary, useGetTrendingMedicines, useGetTopSavings } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

import heroBg from "@/assets/images/hero.jpg";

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
    <div className="flex flex-col gap-12 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-primary/5 border-b border-primary/10">
        <div className="absolute inset-0 z-0 opacity-10">
          <img src={heroBg} alt="Pharmacy background" className="w-full h-full object-cover" />
        </div>
        <div className="container relative z-10 mx-auto px-4 py-20 md:py-28 flex flex-col items-center text-center">
          <Badge className="mb-6 bg-accent text-accent-foreground hover:bg-accent/90" variant="secondary">
            Save up to 80% on prescription medicines
          </Badge>
          <h1 className="text-4xl md:text-6xl font-extrabold text-foreground tracking-tight max-w-3xl mb-6 leading-tight">
            Find the most <span className="text-primary">cost-effective</span> medicine brands in India.
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-10">
            Compare prices across generic and branded medicines. Discover Jan Aushadhi alternatives and make informed healthcare decisions.
          </p>

          <form onSubmit={handleSearch} className="w-full max-w-2xl flex items-center shadow-lg rounded-xl bg-background p-2 border border-primary/20">
            <Search className="w-6 h-6 text-muted-foreground ml-3" />
            <Input
              type="search"
              placeholder="Search by medicine name, brand, or composition..."
              className="border-0 shadow-none focus-visible:ring-0 text-base h-12"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Button type="submit" size="lg" className="rounded-lg px-8 h-12 font-semibold">
              Search
            </Button>
          </form>
        </div>
      </section>

      {/* Analytics Summary */}
      <section className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {analyticsLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-32 w-full rounded-xl" />
            ))
          ) : analytics ? (
            <>
              <Card className="bg-card shadow-sm border-primary/10 hover:border-primary/30 transition-colors">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total Medicines</CardTitle>
                  <Pill className="w-4 h-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-foreground">{analytics.totalMedicines.toLocaleString()}</div>
                </CardContent>
              </Card>
              <Card className="bg-card shadow-sm border-primary/10 hover:border-primary/30 transition-colors">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Brands Analyzed</CardTitle>
                  <Activity className="w-4 h-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-foreground">{analytics.totalBrands.toLocaleString()}</div>
                </CardContent>
              </Card>
              <Card className="bg-card shadow-sm border-accent/20 hover:border-accent/40 transition-colors">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Average Savings</CardTitle>
                  <BadgeIndianRupee className="w-4 h-4 text-accent" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-accent">{analytics.averageSavingsPercent}%</div>
                  <p className="text-xs text-muted-foreground mt-1">vs most expensive brands</p>
                </CardContent>
              </Card>
              <Card className="bg-card shadow-sm border-primary/10 hover:border-primary/30 transition-colors">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Jan Aushadhi Brands</CardTitle>
                  <Badge className="bg-green-100 text-green-800 hover:bg-green-200 border-0">Govt</Badge>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-foreground">{analytics.janAushadhiBrands.toLocaleString()}</div>
                </CardContent>
              </Card>
            </>
          ) : null}
        </div>
      </section>

      <div className="container mx-auto px-4 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Trending Medicines */}
        <div className="col-span-1 lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-primary" />
              Trending Medicines
            </h2>
            <Link href="/medicines">
              <Button variant="ghost" className="text-primary hover:text-primary/80">
                View All <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {trendingLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-32 w-full rounded-xl" />
              ))
            ) : trending?.medicines.map((medicine) => (
              <Link key={medicine.id} href={`/medicines/${medicine.id}`}>
                <Card className="hover:border-primary/50 hover:shadow-md transition-all cursor-pointer h-full border-primary/10">
                  <CardContent className="p-5 flex flex-col justify-between h-full gap-4">
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-bold text-lg text-foreground line-clamp-1" title={medicine.name}>{medicine.name}</h3>
                        <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 shrink-0">
                          {medicine.brandCount} brands
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2">{medicine.composition}</p>
                    </div>
                    <div className="flex justify-between items-end mt-auto pt-4 border-t border-border">
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Price Range</p>
                        <p className="font-semibold">₹{medicine.lowestPrice.toFixed(2)} - ₹{medicine.highestPrice.toFixed(2)}</p>
                      </div>
                      {medicine.maxSavingsPercent > 0 && (
                        <div className="text-right">
                          <p className="text-xs text-muted-foreground mb-1">Save up to</p>
                          <p className="font-bold text-accent">{medicine.maxSavingsPercent}%</p>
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
        <div className="col-span-1 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <BadgeIndianRupee className="w-6 h-6 text-accent" />
              Top Savings
            </h2>
            <Link href="/categories">
              <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80">
                All <ChevronRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>

          <div className="flex flex-col gap-4">
            {topSavingsLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-20 w-full rounded-xl" />
              ))
            ) : topSavings?.categories.map((cat, index) => (
              <Link key={cat.category} href={`/medicines?category=${encodeURIComponent(cat.category)}`}>
                <Card className="hover:border-accent/50 hover:shadow-sm transition-all cursor-pointer bg-accent/5 border-accent/10">
                  <CardContent className="p-4 flex items-center gap-4">
                    <div className="bg-background rounded-full w-10 h-10 flex items-center justify-center font-bold text-accent shrink-0 shadow-sm border border-accent/10">
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-foreground truncate" title={cat.category}>{cat.category}</h4>
                      <p className="text-xs text-muted-foreground truncate">Top: {cat.topMedicine}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <Badge className="bg-accent text-accent-foreground border-0 font-bold">
                        {cat.maxSavingsPercent}%
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
