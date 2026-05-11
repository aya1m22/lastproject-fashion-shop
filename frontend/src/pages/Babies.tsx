import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation, Link } from "wouter";
import { useState } from "react";
import { ShoppingBag, Filter, Loader2, Heart, ChevronLeft, AlertCircle } from "lucide-react";
import Navbar from "@/components/Navbar";

export default function Babies() {
  const { isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const [sortBy, setSortBy] = useState<"price-low" | "price-high" | "newest">("newest");
  const [maxPrice, setMaxPrice] = useState(100);

  const { data: products = [], isLoading } = trpc.products.list.useQuery(
    { category: "babies" },
    { enabled: true }
  );

  let filteredProducts = products
    .filter((p: any) => parseFloat(p.price) <= maxPrice)
    .sort((a: any, b: any) => {
      if (sortBy === "price-low") return parseFloat(a.price) - parseFloat(b.price);
      if (sortBy === "price-high") return parseFloat(b.price) - parseFloat(a.price);
      return new Date(b.createdAt || Date.now()).getTime() - new Date(a.createdAt || Date.now()).getTime();
    });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <header className="pt-32 pb-12 border-b border-foreground/5 mb-12">
        <div className="container">
          <div className="flex items-center gap-4 mb-6">
            <Link href="/" className="flex items-center gap-2 small-caps text-foreground/40 hover:text-foreground transition">
              <ChevronLeft className="w-4 h-4" />
              Home
            </Link>
          </div>
          <h1 className="font-serif text-5xl md:text-6xl mb-4">Baby Collection</h1>
          <p className="small-caps text-accent">Pure & Gentle</p>
        </div>
      </header>

      <div className="container pb-24">
        <div className="grid lg:grid-cols-4 gap-12">
          {/* Sidebar Filters */}
          <aside className="hidden lg:block space-y-12 h-fit sticky top-32">
            <div>
              <p className="small-caps mb-6">Sort By</p>
              <div className="flex flex-col gap-4">
                {[
                  { label: "Newest", value: "newest" },
                  { label: "Price Low to High", value: "price-low" },
                  { label: "Price High to Low", value: "price-high" },
                ].map((opt) => (
                   <button 
                     key={opt.value}
                     onClick={() => setSortBy(opt.value as any)}
                     className={`text-left font-sans font-light text-sm transition-colors ${sortBy === opt.value ? "text-foreground" : "text-foreground/40 hover:text-foreground"}`}
                   >
                     {opt.label}
                   </button>
                ))}
              </div>
            </div>

            <div>
               <p className="small-caps mb-6">Price Range</p>
               <div className="space-y-6">
                 <div>
                   <p className="text-[10px] small-caps text-foreground/40 mb-2">Max Price: ${maxPrice}</p>
                   <input
                     type="range"
                     min="0"
                     max="200"
                     value={maxPrice}
                     onChange={(e) => setMaxPrice(parseInt(e.target.value))}
                     className="w-full accent-foreground"
                   />
                 </div>
               </div>
            </div>

            <div className="pt-8 border-t border-foreground/5">
               <p className="small-caps text-[10px] text-foreground/40">
                 Showing {filteredProducts.length} results
               </p>
            </div>
          </aside>

          {/* Product Grid */}
          <main className="lg:col-span-3">
            {isLoading ? (
              <div className="flex items-center justify-center py-24">
                <Loader2 className="w-8 h-8 animate-spin text-accent" />
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="py-24 text-center border border-dashed border-foreground/10">
                <AlertCircle className="w-12 h-12 text-foreground/10 mx-auto mb-4" />
                <h3 className="font-serif text-2xl mb-2">No items found</h3>
                <p className="small-caps text-foreground/40">Try adjusting your filters</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16">
                {filteredProducts.map((product: any) => (
                  <Link key={product.id} href={`/product/${product.id}`} className="product-card-luxury group">
                    <div className="product-image-container aspect-[4/5]">
                      <img src={product.imageUrl} alt={product.name} />
                      <div className="add-to-cart-overlay">Quick View</div>
                    </div>
                    <div>
                      <p className="small-caps text-[10px] text-foreground/40 mb-1">{product.subcategory}</p>
                      <h3 className="font-serif text-lg mb-1">{product.name}</h3>
                      <p className="font-sans font-light text-sm text-foreground/60">${product.price}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
