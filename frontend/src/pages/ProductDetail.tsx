import { useMemo, useState, useEffect } from "react";
import { Link, useRoute } from "wouter";
import { trpc } from "@/lib/trpc";
import { ChevronRight, Heart, Loader2, ShoppingBag, Plus, Minus, Search, User } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";

import Navbar from "@/components/Navbar";

const DEFAULT_APPAREL_SIZES = ["XS", "S", "M", "L", "XL"];
const DEFAULT_COLORS = ["Black", "White", "Navy", "Gray", "Beige"];

export default function ProductDetail() {
  const [, params] = useRoute("/product/:id");
  const { isAuthenticated } = useAuth();
  const utils = trpc.useUtils();

  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [openSection, setOpenSection] = useState<string | null>("details");

  const productId = Number.parseInt((params?.id as string) || "0", 10);
  const { data: product, isLoading, refetch } = trpc.products.getById.useQuery({ id: productId });
  const { data: recommended = [] } = trpc.products.list.useQuery({ category: product?.category, limit: 4 });
  
  const addToCartMutation = trpc.cart.addItem.useMutation();
  const { data: favoriteState } = trpc.favorites.isFavorite.useQuery(
    { productId },
    { enabled: isAuthenticated && Number.isFinite(productId) && productId > 0 },
  );

  const toggleFavoriteMutation = trpc.favorites.toggle.useMutation({
    onSuccess: async () => {
      await utils.favorites.list.invalidate();
      await utils.favorites.isFavorite.invalidate({ productId });
    },
  });

  const sizes = useMemo(() => {
    if (!product) return [];
    const parsed = Array.isArray(product.sizes) ? product.sizes.map(String) : [];
    return parsed.length > 0 ? parsed : DEFAULT_APPAREL_SIZES;
  }, [product]);

  const colors = useMemo(() => {
    if (!product) return [];
    const parsed = Array.isArray(product.colors) ? product.colors.map(String) : [];
    return parsed.length > 0 ? parsed : DEFAULT_COLORS;
  }, [product]);

  const colorStock = useMemo(() => {
    if (!product || !product.colorStock || typeof product.colorStock !== "object" || Array.isArray(product.colorStock)) {
      const fallback: Record<string, number> = {};
      for (const color of colors) fallback[color] = Number(product?.stock || 0);
      return fallback;
    }
    return Object.entries(product.colorStock as Record<string, unknown>).reduce<Record<string, number>>((acc, [color, count]) => {
      acc[color] = Math.max(0, Number(count || 0));
      return acc;
    }, {});
  }, [product, colors]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      alert("Please log in to add items to cart.");
      return;
    }
    if (!selectedSize || !selectedColor) {
      alert("Please select a size and color.");
      return;
    }
    setIsAdding(true);
    try {
      await addToCartMutation.mutateAsync({
        productId,
        quantity,
        size: selectedSize,
        color: selectedColor,
      });
      alert("Added to bag!");
      await refetch();
      await utils.cart.getItems.invalidate();
    } catch (error: any) {
      alert(error?.message || "Failed to add to cart");
    } finally {
      setIsAdding(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-accent" />
      </div>
    );
  }

  if (!product) return null;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container pt-32 pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
          {/* Left Column: Stacked Image Gallery */}
          <div className="space-y-8">
            <div className="bg-gray-50 aspect-[3/4] overflow-hidden">
               <img src={product.imageUrl || ""} alt={product.name} className="w-full h-full object-cover" />
            </div>
            {/* Mocking additional images for editorial feel */}
            <div className="grid grid-cols-2 gap-8">
              <div className="bg-gray-50 aspect-[3/4] overflow-hidden opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
                <img src={product.imageUrl || ""} alt={product.name} className="w-full h-full object-cover" />
              </div>
              <div className="bg-gray-50 aspect-[3/4] overflow-hidden opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
                <img src={product.imageUrl || ""} alt={product.name} className="w-full h-full object-cover" />
              </div>
            </div>
          </div>

          {/* Right Column: Product Info */}
          <div className="lg:sticky lg:top-32 h-fit">
            <div className="mb-10">
              <p className="small-caps text-accent mb-4 capitalize">{product.category} &mdash; {product.subcategory}</p>
              <h1 className="font-serif text-4xl md:text-5xl mb-4 leading-tight">{product.name}</h1>
              <p className="font-sans font-light text-2xl text-foreground/80">${product.price}</p>
            </div>

            <div className="mb-12">
              <p className="font-sans font-light text-foreground/70 leading-relaxed max-w-lg">
                {product.description || "A masterclass in contemporary elegance, this piece features refined silhouettes and premium materials designed for the modern wardrobe."}
              </p>
            </div>

            {/* Color Selector */}
            <div className="mb-10">
              <p className="small-caps mb-4">Select Color</p>
              <div className="flex gap-4">
                {colors.map((color: any) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`w-8 h-8 rounded-full border border-foreground/10 p-0.5 transition-all duration-300 ${selectedColor === color ? "ring-1 ring-foreground ring-offset-2" : ""}`}
                    title={color}
                  >
                    <div 
                      className="w-full h-full rounded-full" 
                      style={{ 
                        backgroundColor: color.toLowerCase() === "white" ? "#fff" : 
                                         color.toLowerCase() === "black" ? "#000" : 
                                         color.toLowerCase() === "navy" ? "#000080" : 
                                         color.toLowerCase() === "gold" ? "#B89A6A" : "#ccc" 
                      }} 
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Size Selector */}
            <div className="mb-12">
              <div className="flex justify-between items-center mb-4">
                <p className="small-caps">Select Size</p>
                <button className="small-caps text-foreground/40 border-b border-transparent hover:border-foreground/20 transition-all">Size Guide</button>
              </div>
              <div className="flex flex-wrap gap-3">
                {sizes.map((size: any) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`w-14 h-14 border small-caps transition-all duration-300 ${
                      selectedSize === size ? "bg-foreground text-background border-foreground" : "border-foreground/10 hover:border-foreground/30"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-6">
              <button
                onClick={handleAddToCart}
                disabled={isAdding || product.stock === 0}
                className={`w-full py-5 text-sm tracking-[0.2em] relative overflow-hidden transition-all duration-300 ${
                  product.stock === 0 
                  ? "bg-red-500/10 text-red-500 border border-red-500/20 cursor-not-allowed uppercase" 
                  : "btn-ghost"
                }`}
              >
                {isAdding ? "Processing..." : product.stock === 0 ? "Out of Stock" : "Add to Bag"}
              </button>
              
              <button 
                onClick={() => toggleFavoriteMutation.mutate({ productId })}
                className="flex items-center justify-center gap-2 w-full text-foreground/60 hover:text-foreground transition-colors py-2"
              >
                <Heart className={`w-4 h-4 ${favoriteState?.isFavorite ? "fill-accent text-accent" : ""}`} />
                <span className="small-caps">Save to Wishlist</span>
              </button>
            </div>

            {/* Accordions */}
            <div className="mt-16 border-b border-foreground/10">
              {[
                { id: "details", label: "Product Details", content: "Expertly crafted from sustainable materials. Features a relaxed fit and architectural details." },
                { id: "materials", label: "Composition & Care", content: "100% Organic Silk. Dry clean only. Handled with care in our Italian atelier." },
                { id: "shipping", label: "Delivery & Returns", content: "Complimentary worldwide shipping. Standard delivery 3-5 business days." },
              ].map((section) => (
                <div key={section.id} className="border-t border-foreground/10">
                  <button 
                    onClick={() => setOpenSection(openSection === section.id ? null : section.id)}
                    className="accordion-trigger"
                  >
                    <span className="font-serif text-lg">{section.label}</span>
                    {openSection === section.id ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </button>
                  <div className={`overflow-hidden transition-all duration-500 ${openSection === section.id ? "max-h-40 py-4" : "max-h-0"}`}>
                    <p className="font-sans font-light text-foreground/60 text-sm leading-relaxed">
                      {section.content}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recommended Section */}
        <div className="mt-32">
          <div className="flex items-end justify-between mb-12">
            <h2 className="font-serif text-3xl">You May Also Like</h2>
            <Link href="/women" className="small-caps border-b border-foreground pb-1">View Collection</Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {recommended.map((item: any) => (
              <Link key={item.id} href={`/product/${item.id}`} className="product-card-luxury group">
                <div className="product-image-container">
                  <img src={item.imageUrl || ""} alt={item.name} />
                  <div className="add-to-cart-overlay">Quick View</div>
                </div>
                <div>
                  <h3 className="font-serif text-lg mb-1">{item.name}</h3>
                  <p className="font-sans font-light text-sm text-foreground/60">${item.price}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Mini Footer */}
      <footer className="bg-foreground text-background py-12 mt-24">
        <div className="container text-center">
           <h2 className="font-serif text-2xl tracking-widest uppercase mb-4">Aura</h2>
           <p className="small-caps text-[10px] text-background/40">&copy; 2026 Aura Collective.</p>
        </div>
      </footer>
    </div>
  );
}
