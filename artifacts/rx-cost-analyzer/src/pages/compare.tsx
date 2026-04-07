import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import {
  Crown,
  BadgeIndianRupee,
  ChevronRight,
  X,
  AlertTriangle,
  Store,
  Building2,
  Package,
  ArrowRightLeft,
  TrendingDown,
} from "lucide-react";
import { useCompareBrands } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

const RATING_CONFIG: Record<
  string,
  { badgeClass: string; barClass: string }
> = {
  excellent: {
    badgeClass: "bg-teal-100 text-teal-800 border border-teal-200",
    barClass: "bg-teal-500",
  },
  good: {
    badgeClass: "bg-green-100 text-green-800 border border-green-200",
    barClass: "bg-green-500",
  },
  average: {
    badgeClass: "bg-amber-100 text-amber-800 border border-amber-200",
    barClass: "bg-amber-500",
  },
  expensive: {
    badgeClass: "bg-red-100 text-red-800 border border-red-200",
    barClass: "bg-red-500",
  },
};

function MetricRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold mb-1">
        {label}
      </p>
      {children}
    </div>
  );
}

export default function Compare() {
  const [, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const idsParam = searchParams.get("ids");
  const brandIds = idsParam
    ? idsParam
        .split(",")
        .map((id) => parseInt(id))
        .filter((id) => !isNaN(id))
    : [];

  const compareMutation = useCompareBrands();

  useEffect(() => {
    if (brandIds.length > 0 && !compareMutation.data && !compareMutation.isPending) {
      compareMutation.mutate({ data: { brandIds } });
    }
  }, [brandIds.join(",")]);

  if (brandIds.length < 2) {
    return (
      <div className="container mx-auto px-4 py-20 text-center max-w-md">
        <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-5">
          <ArrowRightLeft className="w-7 h-7 text-muted-foreground" />
        </div>
        <h2 className="text-2xl font-extrabold mb-3">No brands to compare</h2>
        <p className="text-muted-foreground mb-8 leading-relaxed">
          Select at least 2 brands from any medicine detail page to compare them side-by-side.
        </p>
        <Link href="/medicines">
          <Button className="gap-2 font-semibold">Browse Medicines</Button>
        </Link>
      </div>
    );
  }

  if (compareMutation.isPending) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-7 w-64 mb-8 rounded-lg" />
        <div className="flex gap-5 overflow-hidden">
          {Array.from({ length: brandIds.length }).map((_, i) => (
            <Skeleton key={i} className="h-[500px] w-[300px] rounded-2xl shrink-0" />
          ))}
        </div>
      </div>
    );
  }

  const comparison = compareMutation.data;
  if (!comparison) return null;

  const sortedBrands = [...comparison.brands].sort(
    (a, b) => b.costEffectivenessScore - a.costEffectivenessScore
  );

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1 text-muted-foreground mb-6 text-sm flex-wrap">
        <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href="/medicines" className="hover:text-foreground transition-colors">Medicines</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link
          href={`/medicines/${comparison.medicineId}`}
          className="hover:text-foreground transition-colors truncate max-w-[180px]"
        >
          {comparison.medicineName}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-foreground font-semibold">Compare</span>
      </nav>

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-extrabold text-foreground mb-1">
          Brand Comparison
        </h1>
        <p className="text-muted-foreground">
          Comparing{" "}
          <strong className="text-foreground">{comparison.brands.length} brands</strong>{" "}
          for <strong className="text-foreground">{comparison.medicineName}</strong>
          <code className="text-xs ml-2 text-muted-foreground bg-muted px-2 py-0.5 rounded font-mono">
            {comparison.composition}
          </code>
        </p>
      </div>

      {/* Savings callout */}
      {comparison.potentialSavings > 0 && (
        <div className="bg-accent/10 border border-accent/20 rounded-2xl p-5 mb-8 flex items-start gap-4">
          <div className="bg-accent text-accent-foreground p-2.5 rounded-xl shrink-0">
            <TrendingDown className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-foreground mb-1">
              Potential Savings Identified
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Switching from the most expensive brand to the best value option in this
              comparison could save you{" "}
              <strong className="text-accent text-base">
                ₹{comparison.potentialSavings.toFixed(2)}
              </strong>{" "}
              per pack. Ask your pharmacist for the equivalent.
            </p>
          </div>
        </div>
      )}

      {/* Brand cards */}
      <ScrollArea className="w-full pb-4">
        <div className="flex gap-5 min-w-max pb-2">
          {sortedBrands.map((brand) => {
            const isBestValue = brand.id === comparison.bestValueBrandId;
            const isMostExpensive = brand.id === comparison.mostExpensiveBrandId;
            const ratingKey = brand.costEffectivenessRating.toLowerCase();
            const ratingCfg =
              RATING_CONFIG[ratingKey] ?? RATING_CONFIG.average;

            return (
              <Card
                key={brand.id}
                className={`w-[300px] shrink-0 rounded-2xl border-2 flex flex-col relative ${
                  isBestValue
                    ? "border-accent bg-accent/5"
                    : isMostExpensive
                    ? "border-red-200 bg-red-50/30"
                    : "border-border bg-card"
                }`}
              >
                {isBestValue && (
                  <div className="absolute -top-3.5 inset-x-0 flex justify-center z-10">
                    <div className="bg-accent text-accent-foreground px-4 py-1 rounded-full text-xs font-bold shadow-sm flex items-center gap-1">
                      <Crown className="w-3 h-3" /> Best Value
                    </div>
                  </div>
                )}
                {isMostExpensive && (
                  <div className="absolute -top-3.5 inset-x-0 flex justify-center z-10">
                    <div className="bg-red-100 text-red-700 border border-red-200 px-4 py-1 rounded-full text-xs font-bold shadow-sm flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> Most Expensive
                    </div>
                  </div>
                )}

                <CardHeader className="pb-4 pt-6">
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-lg font-extrabold leading-tight break-words">
                        {brand.brandName}
                      </CardTitle>
                      <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                        <Building2 className="w-3 h-3" />
                        {brand.manufacturer}
                      </p>
                    </div>
                    <button
                      className="text-muted-foreground hover:text-foreground hover:bg-muted p-1.5 rounded-lg transition-colors shrink-0"
                      onClick={() => {
                        const newIds = brandIds.filter((id) => id !== brand.id);
                        if (newIds.length >= 2) {
                          setLocation(`/compare?ids=${newIds.join(",")}`);
                        } else {
                          setLocation(`/medicines/${comparison.medicineId}`);
                        }
                      }}
                      title="Remove from comparison"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Badges */}
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {brand.janAushadhi && (
                      <Badge className="bg-green-100 text-green-800 border-0 gap-1 text-xs">
                        <Store className="w-3 h-3" /> Jan Aushadhi
                      </Badge>
                    )}
                    {brand.isGeneric && !brand.janAushadhi && (
                      <Badge variant="outline" className="text-primary border-primary/30 bg-primary/5 text-xs">
                        Generic
                      </Badge>
                    )}
                    {!brand.isGeneric && (
                      <Badge variant="secondary" className="text-xs">Branded</Badge>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="flex-1 flex flex-col gap-5">
                  {/* Price hero */}
                  <div className="text-center bg-background rounded-xl border border-border p-4 shadow-sm">
                    <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wider font-medium">Pack Price</p>
                    <div className="text-4xl font-black text-foreground">
                      ₹{brand.packPrice.toFixed(2)}
                    </div>
                    <div className="flex items-center justify-center gap-2 mt-2">
                      <Badge variant="secondary" className="font-mono text-xs">
                        <Package className="w-3 h-3 mr-1" />
                        {brand.packSize}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      ₹{brand.pricePerUnit.toFixed(2)} per unit
                    </p>
                  </div>

                  <div className="space-y-4 flex-1">
                    <MetricRow label="Value Rating">
                      <div className="space-y-1.5">
                        <div className="flex justify-between text-xs">
                          <span className={`font-bold rounded-md px-2 py-0.5 ${ratingCfg.badgeClass}`}>
                            {brand.costEffectivenessRating}
                          </span>
                          <span className="font-bold text-foreground">{brand.costEffectivenessScore}/100</span>
                        </div>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${ratingCfg.barClass}`}
                            style={{ width: `${brand.costEffectivenessScore}%` }}
                          />
                        </div>
                      </div>
                    </MetricRow>

                    <Separator />

                    <MetricRow label="Savings vs. Costliest">
                      {brand.savingsVsBestBrand > 0 ? (
                        <Badge className="bg-accent/10 text-accent border border-accent/30 font-bold text-sm">
                          {brand.savingsVsBestBrand}% cheaper
                        </Badge>
                      ) : (
                        <span className="text-sm text-muted-foreground">—</span>
                      )}
                    </MetricRow>

                    <Separator />

                    <MetricRow label="Availability">
                      <p className="text-sm font-medium">{brand.availability}</p>
                    </MetricRow>
                  </div>

                  <div className="mt-auto pt-2">
                    <Link href={`/medicines/${comparison.medicineId}`}>
                      <Button variant="outline" className="w-full rounded-xl font-semibold">
                        View Medicine Details
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>

      {/* Summary table */}
      <div className="mt-8 bg-card rounded-2xl border border-border p-5 md:p-6">
        <h3 className="font-extrabold text-base mb-4">Comparison Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          {[
            {
              label: "Brands Compared",
              value: comparison.brands.length,
              color: "text-foreground",
            },
            {
              label: "Average Price",
              value: `₹${comparison.averagePrice.toFixed(2)}`,
              color: "text-foreground",
            },
            {
              label: "Potential Savings",
              value: `₹${comparison.potentialSavings.toFixed(2)}`,
              color: "text-accent",
            },
            {
              label: "Jan Aushadhi Available",
              value: comparison.brands.some((b) => b.janAushadhi) ? "Yes" : "No",
              color: comparison.brands.some((b) => b.janAushadhi)
                ? "text-green-600"
                : "text-muted-foreground",
            },
          ].map((stat) => (
            <div key={stat.label} className="bg-muted/40 rounded-xl p-3">
              <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wider font-medium">
                {stat.label}
              </p>
              <p className={`text-xl font-extrabold ${stat.color}`}>{stat.value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
