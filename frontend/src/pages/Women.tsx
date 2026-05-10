import { type MouseEvent, useMemo, useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { AlertCircle, ChevronLeft, Filter, Heart, Loader2, ShoppingBag } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";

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
    <div className="min-h-screen bg-white">
      <nav className="border-b border-gray-200 sticky top-0 bg-white z-50">
        <div className="container flex items-center justify-between h-16">
          <Link href="/" className="text-2xl font-bold text-black flex items-center gap-2">
            <ShoppingBag className="w-8 h-8" style={{ color: "#8B7355" }} />
            StyleAI
          </Link>
          <div className="hidden md:flex items-center gap-8">
            <Link href="/men" className="text-gray-700 hover:text-black font-medium">Men</Link>
            <Link href="/women" className="text-black font-medium border-b-2" style={{ borderColor: "#8B7355" }}>Women</Link>
            <Link href="/ai-chat" className="text-gray-700 hover:text-black font-medium">Quick Help</Link>
            <Link href="/cart" className="text-gray-700 hover:text-black font-medium">Cart</Link>
          </div>
        </div>
      </nav>

      <div className="bg-gradient-to-r from-gray-900 to-gray-800 py-12">
        <div className="container">
          <div className="flex items-center gap-4 mb-6">
            <Link href="/" className="flex items-center gap-2 text-gray-300 hover:text-white transition">
              <ChevronLeft className="w-4 h-4" />
              Back
            </Link>
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">Women's Collection</h1>
          <p className="text-gray-300">Real Pinterest images with subcategories and live inventory</p>
        </div>
      </div>

      <div className="container py-12">
        <div className="flex flex-wrap gap-3 mb-8">
          {WOMEN_SUBCATEGORIES.map((item) => (
            <button
              key={item}
              onClick={() => setSubcategory(item)}
              className={`px-4 py-2 rounded-full border text-sm font-medium transition ${
                subcategory === item ? "bg-black text-white border-black" : "bg-white text-gray-700 border-gray-300 hover:border-gray-500"
              }`}
            >
              {item.charAt(0).toUpperCase() + item.slice(1)}
            </button>
          ))}
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          <div className="hidden lg:block">
            <div className="bg-gray-50 rounded-lg p-6 sticky top-20">
              <h3 className="font-bold text-black mb-4 flex items-center gap-2">
                <Filter className="w-5 h-5" style={{ color: "#8B7355" }} />
                Filters
              </h3>
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-black mb-3">Sort By</label>
                  <select
                    value={sortBy}
                    onChange={(event) => setSortBy(event.target.value as any)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none"
                  >
                    <option value="newest">Newest</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-black mb-3">Price Range</label>
                  <div className="space-y-3">
                    <div>
                      <label className="text-xs text-gray-600 block mb-1">Min: ${priceRange[0]}</label>
                      <input
                        type="range"
                        min="0"
                        max="500"
                        value={priceRange[0]}
                        onChange={(event) => setPriceRange([Number.parseInt(event.target.value, 10), priceRange[1]])}
                        className="w-full accent-amber-700"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-gray-600 block mb-1">Max: ${priceRange[1]}</label>
                      <input
                        type="range"
                        min="0"
                        max="500"
                        value={priceRange[1]}
                        onChange={(event) => setPriceRange([priceRange[0], Number.parseInt(event.target.value, 10)])}
                        className="w-full accent-amber-700"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-200">
                  <p className="text-sm text-gray-600">
                    Showing <strong className="text-black">{filteredProducts.length}</strong> products
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin" style={{ color: "#8B7355" }} />
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="bg-gray-50 rounded-lg p-12 text-center">
                <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-black mb-2">No products found</h3>
                <p className="text-gray-600">Try adjusting your filters</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((product: any, idx: number) => (
                  <Link
                    key={`${product.id}-${idx}`}
                    href={`/product/${product.id}`}
                    className="group card-hover animate-fade-in rounded-xl overflow-hidden block"
                    style={{ animationDelay: `${idx * 50}ms` }}
                  >
                    <div className="relative overflow-hidden rounded-xl mb-4 h-64 bg-gray-100">
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <button
                        onClick={(event) => handleToggleFavorite(product.id, event)}
                        className={`absolute top-3 left-3 p-2 rounded-full transition ${
                          favoriteIds.has(product.id) ? "bg-red-500 text-white" : "bg-white/90 text-gray-700 hover:bg-white"
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${favoriteIds.has(product.id) ? "fill-current" : ""}`} />
                      </button>
                      <div className="absolute top-3 right-3">
                        {product.stock > 0 ? (
                          <span className="badge-stock-high animate-scale-in">{product.stock} in stock</span>
                        ) : (
                          <span className="badge-stock-out animate-scale-in">Out of Stock</span>
                        )}
                      </div>
                    </div>

                    <div className="p-4">
                      <p className="text-xs uppercase tracking-wide text-gray-500 mb-1">{product.subcategory}</p>
                      <h3 className="font-semibold text-black group-hover:text-amber-700 transition mb-2 line-clamp-2">
                        {product.name}
                      </h3>
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">{product.description}</p>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-2xl font-bold text-black">${product.price}</p>
                          <p className="text-xs text-gray-500">{product.stock} available</p>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
