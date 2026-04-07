import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Search, Filter, SlidersHorizontal, ArrowLeft } from "lucide-react";
import { useListMedicines, useListCategories } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export default function Medicines() {
  const [location, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const initialQuery = searchParams.get("q") || "";
  const initialCategory = searchParams.get("category") || "all";

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  
  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (searchQuery) params.set("q", searchQuery);
    if (category && category !== "all") params.set("category", category);
    
    const newUrl = `/medicines${params.toString() ? `?${params.toString()}` : ""}`;
    if (location !== newUrl) {
      setLocation(newUrl, { replace: true });
    }
  }, [searchQuery, category, setLocation, location]);

  const { data, isLoading } = useListMedicines({
    q: searchQuery || undefined,
    category: category !== "all" ? category : undefined,
    limit: 50
  });

  const { data: categoriesData } = useListCategories();

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <div className="flex items-center gap-2 text-muted-foreground mb-2 text-sm">
            <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-foreground font-medium">Medicines</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Find Medicines</h1>
        </div>
        <p className="text-muted-foreground">
          {isLoading ? "Searching..." : `${data?.total || 0} medicines found`}
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search medicines, compositions..."
            className="pl-10 h-12 text-base border-primary/20 focus-visible:border-primary"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <div className="hidden md:block w-64">
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="h-12 border-primary/20">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categoriesData?.categories.map((c) => (
                <SelectItem key={c.name} value={c.name}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" className="md:hidden h-12 border-primary/20">
              <Filter className="w-4 h-4 mr-2" /> Filters
            </Button>
          </SheetTrigger>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Filters</SheetTitle>
              <SheetDescription>
                Refine your medicine search
              </SheetDescription>
            </SheetHeader>
            <div className="py-6 space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium">Category</label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categoriesData?.categories.map((c) => (
                      <SelectItem key={c.name} value={c.name}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 9 }).map((_, i) => (
            <Skeleton key={i} className="h-48 w-full rounded-xl" />
          ))}
        </div>
      ) : data?.medicines.length === 0 ? (
        <div className="text-center py-20 px-4 bg-muted/30 rounded-2xl border border-dashed border-border">
          <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h3 className="text-xl font-bold mb-2">No medicines found</h3>
          <p className="text-muted-foreground max-w-md mx-auto mb-6">
            We couldn't find any medicines matching your criteria. Try adjusting your search or filters.
          </p>
          <Button onClick={() => { setSearchQuery(""); setCategory("all"); }}>
            Clear Filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data?.medicines.map((medicine) => (
            <Link key={medicine.id} href={`/medicines/${medicine.id}`}>
              <Card className="hover:border-primary/40 hover:shadow-md transition-all cursor-pointer h-full flex flex-col group">
                <CardContent className="p-6 flex-1 flex flex-col">
                  <div className="mb-4">
                    <Badge variant="outline" className="mb-3 text-xs bg-primary/5 text-primary border-primary/20">
                      {medicine.category}
                    </Badge>
                    <h3 className="font-bold text-xl text-foreground mb-1 group-hover:text-primary transition-colors line-clamp-1" title={medicine.name}>
                      {medicine.name}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-2" title={medicine.composition}>
                      {medicine.composition}
                    </p>
                  </div>
                  
                  <div className="mt-auto pt-4 border-t border-border grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Brands Available</p>
                      <p className="font-semibold text-foreground">{medicine.brandCount}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground mb-1">Price Range</p>
                      <p className="font-semibold text-foreground truncate">
                        ₹{medicine.lowestPrice.toFixed(2)} - ₹{medicine.highestPrice.toFixed(2)}
                      </p>
                    </div>
                  </div>
                  
                  {medicine.maxSavingsPercent > 0 && (
                    <div className="mt-4 bg-accent/10 rounded-lg p-3 flex items-center justify-between border border-accent/20">
                      <span className="text-xs font-medium text-accent-foreground">Potential Savings</span>
                      <Badge className="bg-accent text-accent-foreground hover:bg-accent border-0 font-bold">
                        Up to {medicine.maxSavingsPercent}%
                      </Badge>
                    </div>
                  )}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

// Simple internal icon component since it's not exported from lucide directly here in this file
function ChevronRight(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="m9 18 6-6-6-6"/>
    </svg>
  );
}
