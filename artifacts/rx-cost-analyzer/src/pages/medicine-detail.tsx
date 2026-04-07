import { useState } from "react";
import { Link, useLocation } from "wouter";
import {
  CheckCircle2,
  Shield,
  Info,
  TrendingDown,
  Crown,
  BadgeIndianRupee,
  ChevronRight,
  AlertTriangle,
  Store,
  ArrowRightLeft,
  Package,
  Building2,
} from "lucide-react";
import {
  useGetMedicine,
  useGetMedicineBrands,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";

const RATING_CONFIG: Record<string, { bar: string; badge: string; bg: string }> = {
  excellent: {
    bar: "bg-teal-500",
    badge: "bg-teal-100 text-teal-800 border-teal-200",
    bg: "bg-teal-50 border-teal-200",
  },
  good: {
    bar: "bg-green-500",
    badge: "bg-green-100 text-green-800 border-green-200",
    bg: "bg-green-50 border-green-200",
  },
  average: {
    bar: "bg-amber-500",
    badge: "bg-amber-100 text-amber-800 border-amber-200",
    bg: "bg-amber-50 border-amber-200",
  },
  expensive: {
    bar: "bg-red-500",
    badge: "bg-red-100 text-red-800 border-red-200",
    bg: "bg-red-50 border-red-200",
  },
};

export default function MedicineDetail({ params }: { params: { id: string } }) {
  const medicineId = parseInt(params.id);
  const [, setLocation] = useLocation();
  const [selectedBrands, setSelectedBrands] = useState<Set<number>>(new Set());

  const { data: medicine, isLoading: medicineLoading } = useGetMedicine(
    medicineId,
    { query: { enabled: !!medicineId } }
  );
  const { data: comparison, isLoading: brandsLoading } = useGetMedicineBrands(
    medicineId,
    { query: { enabled: !!medicineId } }
  );

  const toggleBrand = (brandId: number) => {
    setSelectedBrands((prev) => {
      const next = new Set(prev);
      if (next.has(brandId)) {
        next.delete(brandId);
      } else if (next.size < 3) {
        next.add(brandId);
      }
      return next;
    });
  };

  const handleCompare = () => {
    if (selectedBrands.size > 1) {
      setLocation(`/compare?ids=${Array.from(selectedBrands).join(",")}`);
    }
  };

  if (medicineLoading || brandsLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-6 w-48 mb-6" />
        <Skeleton className="h-44 w-full mb-8 rounded-2xl" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full rounded-2xl" />
            ))}
          </div>
          <Skeleton className="h-96 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!medicine || !comparison) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">Medicine not found</h2>
        <Link href="/medicines">
          <Button>Back to Medicines</Button>
        </Link>
      </div>
    );
  }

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
        <span className="text-foreground font-semibold truncate">{medicine.name}</span>
      </nav>

      {/* Header card */}
      <div className="rounded-2xl border border-border bg-card shadow-sm p-6 md:p-8 mb-8">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="flex-1">
            <Badge
              variant="outline"
              className="mb-3 bg-primary/5 text-primary border-primary/20 text-xs px-3 py-1"
            >
              {medicine.category}
            </Badge>
            <h1 className="text-3xl md:text-4xl font-extrabold text-foreground mb-2 leading-tight">
              {medicine.name}
            </h1>
            <code className="text-sm text-muted-foreground bg-muted px-3 py-1 rounded-lg inline-block font-mono">
              {medicine.composition}
            </code>
            {medicine.description && (
              <p className="text-sm text-muted-foreground mt-3 leading-relaxed max-w-2xl">
                {medicine.description}
              </p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row md:flex-col gap-3 shrink-0">
            <div className="bg-accent/10 border border-accent/20 rounded-2xl p-4 text-center min-w-[160px]">
              <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wider font-semibold">
                Max Savings
              </p>
              <div className="text-3xl font-black text-accent flex items-center justify-center gap-1">
                <TrendingDown className="w-5 h-5" />
                {medicine.maxSavingsPercent}%
              </div>
              <p className="text-xs text-muted-foreground mt-1">vs. costliest brand</p>
            </div>
            <div className="bg-muted rounded-2xl p-4 text-center min-w-[160px]">
              <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wider font-semibold">
                Brands Available
              </p>
              <div className="text-3xl font-black text-foreground">
                {medicine.brandCount}
              </div>
              <p className="text-xs text-muted-foreground mt-1">options to compare</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* ── Brand List ── */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold flex items-center gap-2">
              Available Brands
              <Badge variant="secondary" className="font-bold">
                {comparison.brands.length}
              </Badge>
            </h2>
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground hidden sm:block">
                {selectedBrands.size > 0
                  ? `${selectedBrands.size} of 3 selected`
                  : "Select up to 3 to compare"}
              </span>
            </div>
          </div>

          <div className="space-y-3">
            {sortedBrands.map((brand) => {
              const isBestValue = brand.id === comparison.bestValueBrandId;
              const isMostExpensive = brand.id === comparison.mostExpensiveBrandId;
              const isSelected = selectedBrands.has(brand.id);
              const ratingKey = brand.costEffectivenessRating.toLowerCase() as keyof typeof RATING_CONFIG;
              const ratingCfg = RATING_CONFIG[ratingKey] ?? RATING_CONFIG.average;

              return (
                <Card
                  key={brand.id}
                  onClick={() => toggleBrand(brand.id)}
                  className={`cursor-pointer transition-all duration-150 rounded-2xl overflow-hidden border-2 ${
                    isSelected
                      ? "border-primary shadow-md ring-1 ring-primary/20"
                      : isBestValue
                      ? "border-accent/30 hover:border-accent/60"
                      : "border-border hover:border-border/80 hover:shadow-sm"
                  }`}
                >
                  <CardContent className="p-0">
                    <div className="flex">
                      {/* Checkbox column */}
                      <div
                        className={`flex items-center justify-center px-4 border-r border-border ${
                          isSelected ? "bg-primary/5" : "bg-muted/30"
                        }`}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={() => toggleBrand(brand.id)}
                          className="w-5 h-5 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                        />
                      </div>

                      {/* Main content */}
                      <div className="flex-1 p-4 md:p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                        {/* Brand name + badges */}
                        <div className="md:col-span-5 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            {isBestValue && (
                              <Badge className="bg-accent text-accent-foreground border-0 gap-1 text-xs pl-1.5">
                                <Crown className="w-3 h-3" /> Best Value
                              </Badge>
                            )}
                            {isMostExpensive && (
                              <Badge
                                variant="outline"
                                className="text-red-600 border-red-200 bg-red-50 gap-1 text-xs"
                              >
                                <AlertTriangle className="w-3 h-3" /> Most Expensive
                              </Badge>
                            )}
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
                          </div>
                          <h3 className="font-bold text-base text-foreground leading-tight">
                            {brand.brandName}
                          </h3>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Building2 className="w-3 h-3" />
                            {brand.manufacturer}
                          </div>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Package className="w-3 h-3" />
                            <span className="font-mono">{brand.packSize}</span>
                          </div>
                        </div>

                        {/* Value score */}
                        <div className="md:col-span-4 space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-muted-foreground font-medium uppercase tracking-wider">
                              Value Score
                            </span>
                            <span className="font-bold text-foreground">
                              {brand.costEffectivenessScore}/100
                            </span>
                          </div>
                          <div className="h-2 bg-muted rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${ratingCfg.bar}`}
                              style={{ width: `${brand.costEffectivenessScore}%` }}
                            />
                          </div>
                          <div>
                            <Badge
                              variant="outline"
                              className={`text-xs border ${ratingCfg.badge}`}
                            >
                              {brand.costEffectivenessRating}
                            </Badge>
                          </div>
                        </div>

                        {/* Price */}
                        <div className="md:col-span-3 text-right">
                          <p className="text-[10px] text-muted-foreground mb-0.5 uppercase tracking-wider font-medium">
                            Pack Price
                          </p>
                          <div className="text-2xl font-extrabold text-foreground leading-none">
                            ₹{brand.packPrice.toFixed(2)}
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">
                            ₹{brand.pricePerUnit.toFixed(2)} / unit
                          </p>
                          {brand.savingsVsBestBrand > 0 && !isBestValue && (
                            <p className="text-xs font-semibold text-accent mt-1.5">
                              Save {brand.savingsVsBestBrand}% vs costliest
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* ── Sidebar ── */}
        <div className="space-y-5">
          {/* About card */}
          <Card className="rounded-2xl bg-primary/5 border-primary/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Info className="w-4 h-4 text-primary" />
                About this Medicine
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5 text-sm">
              {medicine.uses && medicine.uses.length > 0 && (
                <div>
                  <h4 className="font-semibold text-foreground mb-2 text-xs uppercase tracking-wider text-muted-foreground">
                    Primary Uses
                  </h4>
                  <ul className="space-y-1.5">
                    {medicine.uses.map((use, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                        <span className="text-foreground/80">{use}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {medicine.sideEffects && medicine.sideEffects.length > 0 && (
                <>
                  <Separator />
                  <div>
                    <h4 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground mb-2">
                      Common Side Effects
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {medicine.sideEffects.map((effect, i) => (
                        <Badge
                          key={i}
                          variant="secondary"
                          className="text-xs font-normal"
                        >
                          {effect}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {medicine.drugInteractions && medicine.drugInteractions.length > 0 && (
                <>
                  <Separator />
                  <div>
                    <h4 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground mb-2">
                      Drug Interactions
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {medicine.drugInteractions.map((drug, i) => (
                        <Badge
                          key={i}
                          variant="outline"
                          className="text-xs font-normal text-red-700 border-red-200 bg-red-50"
                        >
                          {drug}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Quality assurance */}
          <Card className="rounded-2xl border-green-200 bg-green-50">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2 text-green-900">
                <Shield className="w-4 h-4 text-green-700" />
                Quality Assurance
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-green-800 space-y-3 leading-relaxed">
              <p>
                Generic medicines contain the same active ingredients, dosage,
                and efficacy as branded alternatives — and must meet CDSCO
                standards.
              </p>
              <p>
                Cost-effectiveness scores compare price per unit against the
                full market range — not just the cheapest option.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* ── Sticky Compare Bar ── */}
      {selectedBrands.size > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-background/95 backdrop-blur-md border-t border-border shadow-xl py-3 px-4">
          <div className="container mx-auto flex items-center justify-between gap-4">
            <p className="text-sm font-semibold text-foreground">
              {selectedBrands.size} brand{selectedBrands.size > 1 ? "s" : ""} selected
              {selectedBrands.size < 2 && (
                <span className="text-muted-foreground font-normal ml-1">
                  — select 1 more to compare
                </span>
              )}
            </p>
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedBrands(new Set())}
                className="text-muted-foreground"
              >
                Clear
              </Button>
              <Button
                onClick={handleCompare}
                disabled={selectedBrands.size < 2}
                className="gap-2 font-semibold"
              >
                <ArrowRightLeft className="w-4 h-4" />
                Compare Selected
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
