import { Link } from "wouter";
import { Activity, Pill, ChevronRight, Search } from "lucide-react";
import { useListCategories } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { useState } from "react";

export default function Categories() {
  const { data, isLoading } = useListCategories();
  const [search, setSearch] = useState("");

  const filteredCategories = data?.categories.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="flex items-center gap-2 text-muted-foreground mb-6 text-sm">
        <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-foreground font-medium">Categories</span>
      </div>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-foreground mb-2">Therapeutic Categories</h1>
          <p className="text-lg text-muted-foreground">
            Browse medicines by their primary therapeutic use or health condition.
          </p>
        </div>
        
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input 
            placeholder="Search categories..." 
            className="pl-10 border-primary/20 focus-visible:border-primary"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-xl" />
          ))}
        </div>
      ) : filteredCategories?.length === 0 ? (
        <div className="text-center py-20 bg-muted/30 rounded-2xl border border-dashed">
          <p className="text-muted-foreground text-lg">No categories found matching "{search}"</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredCategories?.map((category) => (
            <Link key={category.name} href={`/medicines?category=${encodeURIComponent(category.name)}`}>
              <Card className="hover:border-primary/40 hover:shadow-md transition-all cursor-pointer h-full border-border bg-card group overflow-hidden">
                <CardContent className="p-5 flex flex-col h-full relative">
                  <div className="absolute right-0 bottom-0 opacity-5 p-4 transform translate-x-2 translate-y-2 group-hover:scale-110 transition-transform duration-300">
                    <Activity className="w-16 h-16 text-primary" />
                  </div>
                  <div className="mb-2 flex items-center justify-between">
                    <div className="bg-primary/10 p-2 rounded-lg">
                      <Pill className="w-5 h-5 text-primary" />
                    </div>
                  </div>
                  <h3 className="font-bold text-lg text-foreground mb-1 mt-2 line-clamp-2 leading-tight group-hover:text-primary transition-colors">
                    {category.name}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-auto font-medium">
                    {category.count} medicines
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
