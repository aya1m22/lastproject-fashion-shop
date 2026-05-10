import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { useState } from "react";
import { ShoppingBag, Filter, Loader2, Heart } from "lucide-react";

export default function Babies() {
  const { isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const [sortBy, setSortBy] = useState<"price-low" | "price-high" | "newest">("newest");
  const [maxPrice, setMaxPrice] = useState(100);

  const { data: products = [], isLoading } = trpc.products.list.useQuery(
    { category: "babies" },
    { enabled: true }
  );

  const addToCartMutation = trpc.cart.add.useMutation();

  const handleAddToCart = async (productId: number) => {
    if (!isAuthenticated) {
      alert("Please log in to add items to cart");
      return;
    }

    try {
      await addToCartMutation.mutateAsync({
        productId,
        quantity: 1,
      });
      alert("✅ Added to cart!");
    } catch (error) {
      console.error("Error adding to cart:", error);
      alert("Failed to add to cart");
    }
  };

  let filteredProducts = products
    .filter((p: any) => parseFloat(p.price) <= maxPrice)
    .sort((a: any, b: any) => {
      if (sortBy === "price-low") return parseFloat(a.price) - parseFloat(b.price);
      if (sortBy === "price-high") return parseFloat(b.price) - parseFloat(a.price);
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Navigation */}
      <nav className="border-b border-white/10 sticky top-0 bg-white/5 backdrop-blur-xl z-50">
        <div className="container flex items-center justify-between h-16">
          <button onClick={() => navigate("/")} className="text-white font-bold text-xl flex items-center gap-2 hover:opacity-80">
            <ShoppingBag className="w-6 h-6" style={{ color: "#D4A574" }} />
            StyleAI
          </button>
          <div className="flex gap-6">
            <button onClick={() => navigate("/men")} className="text-gray-300 hover:text-white transition">Men</button>
            <button onClick={() => navigate("/women")} className="text-gray-300 hover:text-white transition">Women</button>
            <button onClick={() => navigate("/babies")} className="text-white font-semibold">Babies</button>
            <button onClick={() => navigate("/quick-help")} className="text-gray-300 hover:text-white transition">⚡ Quick Help</button>
            <button onClick={() => navigate("/cart")} className="text-gray-300 hover:text-white transition">Cart</button>
          </div>
        </div>
      </nav>

      <div className="container py-12">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-white mb-2">Baby Collection</h1>
          <p className="text-gray-400">Adorable and comfortable clothing for your little ones</p>
        </div>

        {/* Filters */}
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-6 items-start md:items-center">
            <div className="flex items-center gap-2">
              <Filter className="w-5 h-5 text-gray-400" />
              <span className="text-gray-300">Filters</span>
            </div>

            <div>
              <label className="text-gray-300 text-sm block mb-2">Sort By</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white"
              >
                <option value="newest">Newest</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </div>

            <div>
              <label className="text-gray-300 text-sm block mb-2">Max Price: ${maxPrice}</label>
              <input
                type="range"
                min="0"
                max="100"
                value={maxPrice}
                onChange={(e) => setMaxPrice(parseInt(e.target.value))}
                className="w-48"
              />
            </div>
          </div>
        </div>

        {/* Products Grid */}
        {isLoading ? (
          <div className="flex justify-center items-center h-96">
            <Loader2 className="w-12 h-12 animate-spin" style={{ color: "#D4A574" }} />
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-400 text-lg">No products found</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredProducts.map((product: any, idx: number) => (
              <div
                key={`${product.id}-${idx}`}
                className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl overflow-hidden hover:bg-white/15 transition group cursor-pointer"
                onClick={() => navigate(`/product/${product.id}`)}
              >
                {/* Image */}
                <div className="relative overflow-hidden bg-white/5 h-64">
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <ShoppingBag className="w-12 h-12 text-gray-600" />
                    </div>
                  )}

                  {/* Stock Badge */}
                  <div className="absolute top-3 right-3">
                    {product.stock > 10 ? (
                      <span className="bg-green-500/80 backdrop-blur-sm text-white px-3 py-1 rounded-full text-xs font-semibold">
                        In Stock
                      </span>
                    ) : product.stock > 0 ? (
                      <span className="bg-yellow-500/80 backdrop-blur-sm text-white px-3 py-1 rounded-full text-xs font-semibold">
                        Low Stock ({product.stock})
                      </span>
                    ) : (
                      <span className="bg-red-500/80 backdrop-blur-sm text-white px-3 py-1 rounded-full text-xs font-semibold">
                        Out of Stock
                      </span>
                    )}
                  </div>
                </div>

                {/* Info */}
                <div className="p-4">
                  <h3 className="text-white font-semibold mb-2 line-clamp-2">{product.name}</h3>
                  <p className="text-gray-400 text-sm mb-4 line-clamp-2">{product.description}</p>

                  <div className="flex items-center justify-between">
                    <span className="text-xl font-bold" style={{ color: "#D4A574" }}>
                      ${parseFloat(product.price).toFixed(2)}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAddToCart(product.id);
                      }}
                      disabled={product.stock === 0}
                      className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ShoppingBag className="w-5 h-5 text-white" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
