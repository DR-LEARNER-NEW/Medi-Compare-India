import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { ArrowLeft, CheckCircle2, Shield, Info, TrendingDown, Crown, BadgeIndianRupee, ChevronRight, AlertTriangle } from "lucide-react";
import { useGetMedicine, useGetMedicineBrands, useCompareBrands } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";

// Map rating to colors
const getRatingColor = (rating: string) => {
  switch (rating.toLowerCase()) {
    case 'excellent': return 'bg-teal-500 text-white';
    case 'good': return 'bg-green-500 text-white';
    case 'average': return 'bg-amber-500 text-white';
    case 'expensive': return 'bg-red-500 text-white';
    default: return 'bg-gray-500 text-white';
  }
};

const getScoreColor = (score: number) => {
  if (score >= 80) return 'text-teal-600';
  if (score >= 60) return 'text-green-600';
  if (score >= 40) return 'text-amber-600';
  return 'text-red-600';
};

export default function MedicineDetail({ params }: { params: { id: string } }) {
  const medicineId = parseInt(params.id);
  const [, setLocation] = useLocation();
  const [selectedBrands, setSelectedBrands] = useState<Set<number>>(new Set());

  const { data: medicine, isLoading: medicineLoading } = useGetMedicine(medicineId, {
    query: { enabled: !!medicineId, queryKey: ['getMedicine', medicineId] }
  });
  
  const { data: comparison, isLoading: brandsLoading } = useGetMedicineBrands(medicineId, {
    query: { enabled: !!medicineId, queryKey: ['getMedicineBrands', medicineId] }
  });

  const toggleBrand = (brandId: number) => {
    const newSelected = new Set(selectedBrands);
    if (newSelected.has(brandId)) {
      newSelected.delete(brandId);
    } else {
      if (newSelected.size < 3) {
        newSelected.add(brandId);
      }
    }
    setSelectedBrands(newSelected);
  };

  const handleCompare = () => {
    if (selectedBrands.size > 1) {
      const ids = Array.from(selectedBrands).join(',');
      setLocation(`/compare?ids=${ids}`);
    }
  };

  if (medicineLoading || brandsLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-8 w-64 mb-4" />
        <Skeleton className="h-4 w-96 mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-96 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!medicine || !comparison) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">Medicine not found</h2>
        <Link href="/medicines">
          <Button>Back to search</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-muted-foreground mb-6 text-sm">
        <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
        <ChevronRight className="w-4 h-4" />
        <Link href="/medicines" className="hover:text-foreground transition-colors">Medicines</Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-foreground font-medium truncate">{medicine.name}</span>
      </div>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-8 bg-card p-6 md:p-8 rounded-2xl shadow-sm border border-border">
        <div>
          <Badge variant="outline" className="mb-4 bg-primary/5 text-primary border-primary/20 text-sm py-1 px-3">
            {medicine.category}
          </Badge>
          <h1 className="text-3xl md:text-4xl font-extrabold text-foreground mb-2">{medicine.name}</h1>
          <p className="text-lg text-muted-foreground font-mono bg-muted/50 inline-block px-3 py-1 rounded-md">
            {medicine.composition}
          </p>
        </div>
        
        <div className="flex flex-col items-end gap-3 shrink-0">
          <div className="bg-accent/10 border border-accent/20 rounded-xl p-4 text-center min-w-[200px]">
            <p className="text-sm text-muted-foreground mb-1">Max Potential Savings</p>
            <div className="text-3xl font-black text-accent flex items-center justify-center gap-1">
              <TrendingDown className="w-6 h-6" />
              {medicine.maxSavingsPercent}%
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content - Brands */}
        <div className="lg:col-span-2 space-y-8">
          
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
              Available Brands <Badge variant="secondary">{comparison.brands.length}</Badge>
            </h2>
            
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">
                {selectedBrands.size}/3 selected
              </span>
              <Button 
                onClick={handleCompare} 
                disabled={selectedBrands.size < 2}
                className="font-semibold"
              >
                Compare Selected
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            {comparison.brands.sort((a, b) => b.costEffectivenessScore - a.costEffectivenessScore).map((brand) => {
              const isBestValue = brand.id === comparison.bestValueBrandId;
              const isMostExpensive = brand.id === comparison.mostExpensiveBrandId;
              const isSelected = selectedBrands.has(brand.id);
              
              return (
                <Card 
                  key={brand.id} 
                  className={`transition-all duration-200 border-2 overflow-hidden ${
                    isSelected ? 'border-primary ring-2 ring-primary/20' : 
                    isBestValue ? 'border-accent/40 bg-accent/5 hover:border-accent' : 
                    'border-transparent bg-card hover:border-border'
                  } shadow-sm`}
                >
                  <div className="flex flex-col sm:flex-row">
                    {/* Left Checkbox area */}
                    <div className="p-4 sm:border-r border-border bg-muted/20 flex items-center justify-center">
                      <Checkbox 
                        checked={isSelected} 
                        onCheckedChange={() => toggleBrand(brand.id)}
                        className="w-6 h-6 data-[state=checked]:bg-primary"
                      />
                    </div>
                    
                    {/* Main content */}
                    <div className="p-5 flex-1 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                      
                      {/* Brand Info */}
                      <div className="md:col-span-5 space-y-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-bold text-lg text-foreground">{brand.brandName}</h3>
                          {brand.janAushadhi && (
                            <Badge className="bg-green-100 text-green-800 hover:bg-green-200 border-0 text-xs px-2 py-0.5">
                              Jan Aushadhi
                            </Badge>
                          )}
                          {isBestValue && (
                            <Badge className="bg-accent text-accent-foreground border-0 gap-1 pl-1">
                              <Crown className="w-3 h-3" /> Best Value
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{brand.manufacturer}</p>
                        <div className="text-xs font-mono bg-muted px-2 py-1 rounded inline-block">
                          {brand.packSize}
                        </div>
                      </div>

                      {/* Score */}
                      <div className="md:col-span-4 space-y-1">
                        <div className="flex items-center justify-between text-sm mb-1">
                          <span className="text-muted-foreground">Value Score</span>
                          <span className={`font-bold ${getScoreColor(brand.costEffectivenessScore)}`}>
                            {brand.costEffectivenessScore}/100
                          </span>
                        </div>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div 
                            className={`h-full ${getRatingColor(brand.costEffectivenessRating)}`}
                            style={{ width: `${brand.costEffectivenessScore}%` }}
                          />
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 capitalize font-medium">
                          {brand.costEffectivenessRating} Option
                        </p>
                      </div>

                      {/* Price */}
                      <div className="md:col-span-3 text-right">
                        <p className="text-xs text-muted-foreground mb-1">Pack Price</p>
                        <div className="text-2xl font-bold text-foreground">₹{brand.packPrice.toFixed(2)}</div>
                        <p className="text-xs text-muted-foreground mt-1">
                          ₹{brand.pricePerUnit.toFixed(2)}/unit
                        </p>
                        {brand.savingsVsBestBrand > 0 && !isBestValue && !isMostExpensive && (
                          <p className="text-xs font-medium text-accent mt-2">
                            Save {brand.savingsVsBestBrand}% vs max
                          </p>
                        )}
                        {isMostExpensive && (
                          <p className="text-xs font-medium text-red-500 mt-2 flex items-center justify-end gap-1">
                            <AlertTriangle className="w-3 h-3" /> Most Expensive
                          </p>
                        )}
                      </div>

                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Sidebar - Info */}
        <div className="space-y-6">
          <Card className="bg-primary/5 border-primary/20 shadow-none">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Info className="w-5 h-5 text-primary" /> About this medicine
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 text-sm text-foreground/80">
              {medicine.description && (
                <div>
                  <h4 className="font-semibold text-foreground mb-1">Description</h4>
                  <p>{medicine.description}</p>
                </div>
              )}
              
              {medicine.uses && medicine.uses.length > 0 && (
                <div>
                  <h4 className="font-semibold text-foreground mb-2">Primary Uses</h4>
                  <ul className="space-y-1">
                    {medicine.uses.map((use, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                        <span>{use}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {medicine.sideEffects && medicine.sideEffects.length > 0 && (
                <div>
                  <h4 className="font-semibold text-foreground mb-2">Common Side Effects</h4>
                  <ul className="list-disc pl-5 space-y-1">
                    {medicine.sideEffects.map((effect, i) => (
                      <li key={i}>{effect}</li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="bg-card">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Shield className="w-5 h-5 text-green-500" /> Quality Assurance
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground space-y-4">
              <p>
                Generic medicines have the same active ingredients, strength, performance, and quality as their branded counterparts.
              </p>
              <p>
                The cost-effectiveness score is calculated based on price per unit compared to the market average and lowest available price.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
