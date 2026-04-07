import { Link } from "wouter";
import { Search, Pill, BarChart3, Menu, ArrowRightLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[100dvh] flex flex-col">
      <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="bg-primary text-primary-foreground p-1.5 rounded-lg group-hover:bg-primary/90 transition-colors">
              <Pill className="w-5 h-5" />
            </div>
            <span className="font-bold text-xl tracking-tight text-foreground">
              RxSavings <span className="text-primary font-extrabold">India</span>
            </span>
          </Link>
          
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/medicines" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
              Medicines
            </Link>
            <Link href="/categories" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
              Categories
            </Link>
            <Link href="/compare" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
              Compare
            </Link>
          </nav>
          
          <div className="flex items-center gap-4">
            <Link href="/medicines">
              <Button variant="ghost" size="icon" className="md:hidden">
                <Search className="w-5 h-5" />
              </Button>
            </Link>
            <Button variant="outline" className="hidden md:flex gap-2">
              <ArrowRightLeft className="w-4 h-4" />
              <span>Compare Brands</span>
            </Button>
            <Button variant="ghost" size="icon" className="md:hidden">
              <Menu className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>
      
      <main className="flex-1">
        {children}
      </main>
      
      <footer className="border-t py-12 bg-card mt-auto">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Pill className="w-5 h-5 text-primary" />
            <span className="font-bold text-lg tracking-tight">RxSavings India</span>
          </div>
          <p className="text-muted-foreground text-sm max-w-md mx-auto mb-6">
            Empowering Indian patients and pharmacists to find the most cost-effective medicine brands.
          </p>
          <div className="flex items-center justify-center gap-6 text-sm text-muted-foreground">
            <Link href="/medicines" className="hover:text-primary">All Medicines</Link>
            <Link href="/categories" className="hover:text-primary">Categories</Link>
            <Link href="/compare" className="hover:text-primary">Compare</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
