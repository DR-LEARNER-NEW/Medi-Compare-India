import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { ArrowLeft, CheckCircle2, Shield, Info, Crown, BadgeIndianRupee, ChevronRight, X } from "lucide-react";
import { useCompareBrands } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

// Map rating to colors
const getRatingColor = (rating: string) => {
  switch (rating.toLowerCase()) {
    case 'excellent': return 'text-teal-600 bg-teal-50 border-teal-200 dark:bg-teal-950 dark:border-teal-800';
    case 'good': return 'text-green-600 bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-800';
    case 'average': return 'text-amber-600 bg-amber-50 border-amber-200 dark:bg-amber-950 dark:border-amber-800';
    case 'expensive': return 'text-red-600 bg-red-50 border-red-200 dark:bg-red-950 dark:border-red-800';
    default: return 'text-gray-600 bg-gray-50 border-gray-200';
  }
};

export default function Compare() {
  const [, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const idsParam = searchParams.get("ids");
  const brandIds = idsParam ? idsParam.split(',').map(id => parseInt(id)).filter(id => !isNaN(id)) : [];

  const compareMutation = useCompareBrands();
  
  useEffect(() => {
    if (brandIds.length > 0 && !compareMutation.data && !compareMutation.isPending) {
      compareMutation.mutate({ data: { brandIds } });
    }
  }, [brandIds.join(',')]);

  if (brandIds.length < 2) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">Not enough brands selected</h2>
        <p className="text-muted-foreground mb-8">Please select at least 2 brands to compare.</p>
        <Link href="/medicines">
          <Button>Browse Medicines</Button>
        </Link>
      </div>
    );
  }

  if (compareMutation.isPending) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-8 w-64 mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-96 w-full" />
          <Skeleton className="h-96 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  const comparison = compareMutation.data;

  if (!comparison) {
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="flex items-center gap-2 text-muted-foreground mb-6 text-sm">
        <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
        <ChevronRight className="w-4 h-4" />
        <Link href="/medicines" className="hover:text-foreground transition-colors">Medicines</Link>
        <ChevronRight className="w-4 h-4" />
        <Link href={`/medicines/${comparison.medicineId}`} className="hover:text-foreground transition-colors truncate max-w-[200px]">
          {comparison.medicineName}
        </Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-foreground font-medium">Compare Brands</span>
      </div>

      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-foreground mb-2">Brand Comparison</h1>
        <p className="text-lg text-muted-foreground">
          Comparing {comparison.brands.length} brands for <span className="font-bold text-foreground">{comparison.medicineName}</span>
        </p>
      </div>

      {comparison.potentialSavings > 0 && (
        <div className="bg-accent/10 border-l-4 border-accent p-4 rounded-r-lg mb-8 flex items-start gap-4">
          <div className="bg-accent text-accent-foreground p-2 rounded-full shrink-0">
            <BadgeIndianRupee className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-foreground">Potential Savings</h3>
            <p className="text-muted-foreground">
              You could save up to <span className="font-bold text-accent">₹{comparison.potentialSavings.toFixed(2)} per pack</span> by switching from the most expensive brand to the best value brand in this comparison.
            </p>
          </div>
        </div>
      )}

      <ScrollArea className="w-full pb-4">
        <div className="flex gap-6 min-w-max">
          {comparison.brands.map((brand) => {
            const isBestValue = brand.id === comparison.bestValueBrandId;
            
            return (
              <Card 
                key={brand.id} 
                className={`w-[320px] shrink-0 border-2 flex flex-col ${
                  isBestValue ? 'border-accent bg-accent/5' : 'border-border bg-card'
                }`}
              >
                <CardHeader className="pb-4 relative">
                  {isBestValue && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-accent text-accent-foreground px-4 py-1 rounded-full text-xs font-bold shadow-sm flex items-center gap-1 z-10">
                      <Crown className="w-3 h-3" /> Best Value
                    </div>
                  )}
                  
                  <div className="flex justify-between items-start gap-2 mb-2 pt-2">
                    <CardTitle className="text-xl font-bold leading-tight break-words">
                      {brand.brandName}
                    </CardTitle>
                    <button 
                      className="text-muted-foreground hover:text-foreground transition-colors shrink-0"
                      onClick={() => {
                        const newIds = brandIds.filter(id => id !== brand.id);
                        if (newIds.length >= 2) {
                          setLocation(`/compare?ids=${newIds.join(',')}`);
                        } else {
                          setLocation(`/medicines/${comparison.medicineId}`);
                        }
                      }}
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <p className="text-sm text-muted-foreground font-medium">{brand.manufacturer}</p>
                </CardHeader>
                
                <CardContent className="flex-1 flex flex-col gap-6">
                  {/* Price Section */}
                  <div className="text-center py-6 bg-background rounded-xl border border-border shadow-sm">
                    <p className="text-sm text-muted-foreground mb-1">Pack Price</p>
                    <div className="text-4xl font-black text-foreground mb-1">₹{brand.packPrice.toFixed(2)}</div>
                    <Badge variant="secondary" className="font-mono bg-muted">
                      {brand.packSize}
                    </Badge>
                    <div className="mt-3 text-sm text-muted-foreground">
                      ₹{brand.pricePerUnit.toFixed(2)} per unit
                    </div>
                  </div>

                  <div className="space-y-4 flex-1">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wider font-semibold">Value Rating</p>
                      <div className={`px-3 py-2 rounded-lg border font-bold text-sm text-center ${getRatingColor(brand.costEffectivenessRating)}`}>
                        {brand.costEffectivenessScore}/100 - {brand.costEffectivenessRating}
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wider font-semibold">Classification</p>
                      <div className="flex gap-2 flex-wrap">
                        {brand.isGeneric ? (
                          <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">Generic</Badge>
                        ) : (
                          <Badge variant="outline" className="bg-muted text-muted-foreground">Branded</Badge>
                        )}
                        {brand.janAushadhi && (
                          <Badge className="bg-green-100 text-green-800 border-0">Jan Aushadhi</Badge>
                        )}
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wider font-semibold">Availability</p>
                      <p className="font-medium text-sm">{brand.availability}</p>
                    </div>
                  </div>
                  
                  <div className="mt-auto pt-4">
                    <Link href={`/medicines/${comparison.medicineId}`}>
                      <Button variant="outline" className="w-full">View Details</Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
}
