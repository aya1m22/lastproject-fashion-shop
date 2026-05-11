import { type MouseEvent, useMemo, useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { AlertCircle, ChevronLeft, Filter, Heart, Loader2 } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import Navbar from "@/components/Navbar";

const WOMEN_SUBCATEGORIES = ["all", "dresses", "shirts", "pants", "pajamas", "bags", "accessories", "shoes"] as const;

export default function Women() {
  const { isAuthenticated } = useAuth();
  const utils = trpc.useUtils();
  const [sortBy, setSortBy] = useState<"price-asc" | "price-desc" | "newest">("newest");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 500]);
  const [subcategory, setSubcategory] = useState<(typeof WOMEN_SUBCATEGORIES)[number]>("all");

  const { data: products = [], isLoading } = trpc.products.list.useQuery({
    category: "women",
    subcategory: subcategory === "all" ? undefined : subcategory,
    limit: 200,
  });

  const { data: favorites = [] } = trpc.favorites.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const toggleFavoriteMutation = trpc.favorites.toggle.useMutation({
    onSuccess: async () => {
      await utils.favorites.list.invalidate();
    },
  });

  const favoriteIds = useMemo(() => new Set(favorites.map((item: any) => item.productId)), [favorites]);

  const filteredProducts = useMemo(() => {
    const filtered = products.filter(
      (p: any) => Number.parseFloat(String(p.price)) >= priceRange[0] && Number.parseFloat(String(p.price)) <= priceRange[1],
    );
    if (sortBy === "price-asc") {
      filtered.sort((a: any, b: any) => Number.parseFloat(String(a.price)) - Number.parseFloat(String(b.price)));
    } else if (sortBy === "price-desc") {
      filtered.sort((a: any, b: any) => Number.parseFloat(String(b.price)) - Number.parseFloat(String(a.price)));
    }
    return filtered;
  }, [products, sortBy, priceRange]);

  const handleToggleFavorite = async (productId: number, event: MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    if (!isAuthenticated) {
      alert("Please log in to add items to favorites.");
      return;
    }
    await toggleFavoriteMutation.mutateAsync({ productId });
  };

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
          <h1 className="font-serif text-5xl md:text-6xl mb-4">Women's Collection</h1>
          <p className="small-caps text-accent">Timeless Elegance</p>
        </div>
      </header>

      <div className="container pb-24">
        {/* Subcategory Pills */}
        <div className="flex flex-wrap gap-4 mb-12">
          {WOMEN_SUBCATEGORIES.map((item) => (
            <button
              key={item}
              onClick={() => setSubcategory(item)}
              className={`small-caps px-6 py-2 border transition-all duration-300 ${
                subcategory === item ? "bg-foreground text-background border-foreground" : "border-foreground/10 hover:border-foreground/30 text-foreground/40"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="grid lg:grid-cols-4 gap-12">
          {/* Sidebar Filters */}
          <aside className="hidden lg:block space-y-12 h-fit sticky top-32">
            <div>
              <p className="small-caps mb-6">Sort By</p>
              <div className="flex flex-col gap-4">
                {[
                  { label: "Newest", value: "newest" },
                  { label: "Price Low to High", value: "price-asc" },
                  { label: "Price High to Low", value: "price-desc" },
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
                   <p className="text-[10px] small-caps text-foreground/40 mb-2">Max Price: ${priceRange[1]}</p>
                   <input
                     type="range"
                     min="0"
                     max="500"
                     value={priceRange[1]}
                     onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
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
                    <div className="product-image-container">
                      <img src={product.imageUrl} alt={product.name} />
                      <button
                        onClick={(event) => handleToggleFavorite(product.id, event)}
                        className="absolute top-4 right-4 text-foreground/20 hover:text-accent transition-colors"
                      >
                        <Heart className={`w-5 h-5 ${favoriteIds.has(product.id) ? "fill-accent text-accent" : ""}`} />
                      </button>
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
