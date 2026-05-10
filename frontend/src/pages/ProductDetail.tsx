import { useMemo, useState } from "react";
import { Link, useRoute } from "wouter";
import { trpc } from "@/lib/trpc";
import { ChevronLeft, Heart, Loader2, Share2, ShoppingBag } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";

const DEFAULT_APPAREL_SIZES = ["XS", "S", "M", "L", "XL", "XXL"];
const DEFAULT_SHOE_SIZES = ["6", "7", "8", "9", "10", "11", "12"];
const DEFAULT_COLORS = ["Black", "White", "Navy", "Gray", "Beige", "Brown"];

export default function ProductDetail() {
  const [, params] = useRoute("/product/:id");
  const { isAuthenticated } = useAuth();
  const utils = trpc.useUtils();

  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);

  const productId = Number.parseInt((params?.id as string) || "0", 10);
  const { data: product, isLoading, refetch } = trpc.products.getById.useQuery({ id: productId });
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

  const isShoeProduct = useMemo(() => {
    if (!product) return false;
    const name = product.name?.toLowerCase() || "";
    return product.subcategory === "shoes" || name.includes("shoe") || name.includes("sneaker") || name.includes("boot");
  }, [product]);

  const sizes = useMemo(() => {
    if (!product) return [];
    const parsed = Array.isArray(product.sizes) ? product.sizes.map(String) : [];
    if (parsed.length > 0) return parsed;
    return isShoeProduct ? DEFAULT_SHOE_SIZES : DEFAULT_APPAREL_SIZES;
  }, [product, isShoeProduct]);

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

  const canBuySelectedColor = selectedColor ? (colorStock[selectedColor] ?? 0) >= quantity : false;
  const isOutOfStock = Number(product?.stock || 0) <= 0;

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      alert("Please log in to add items to cart.");
      return;
    }
    if (!selectedSize || !selectedColor) {
      alert("Please select a size and color.");
      return;
    }
    if (!canBuySelectedColor) {
      alert("Selected color is out of stock.");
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
      alert("Added to cart!");
      await refetch();
      await utils.cart.getItems.invalidate();
      setQuantity(1);
      if ((colorStock[selectedColor] ?? 0) - quantity <= 0) {
        setSelectedColor("");
      }
    } catch (error: any) {
      alert(error?.message || "Failed to add to cart");
    } finally {
      setIsAdding(false);
    }
  };

  const handleToggleFavorite = async () => {
    if (!isAuthenticated) {
      alert("Please log in to use favorites.");
      return;
    }
    await toggleFavoriteMutation.mutateAsync({ productId });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-red-500" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-white">
        <nav className="border-b border-gray-200 sticky top-0 bg-white z-50">
          <div className="container flex items-center justify-between h-16">
            <Link href="/" className="text-2xl font-bold text-black flex items-center gap-2">
              <ShoppingBag className="w-8 h-8 text-red-500" />
              StyleAI
            </Link>
          </div>
        </nav>
        <div className="container py-12 text-center">
          <p className="text-gray-600">Product not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <nav className="border-b border-gray-200 sticky top-0 bg-white z-50">
        <div className="container flex items-center justify-between h-16">
          <Link href="/" className="text-2xl font-bold text-black flex items-center gap-2">
            <ShoppingBag className="w-8 h-8 text-red-500" />
            StyleAI
          </Link>
          <div className="flex items-center gap-8">
            <Link href="/men" className="text-gray-700 hover:text-black font-medium">Men</Link>
            <Link href="/women" className="text-gray-700 hover:text-black font-medium">Women</Link>
            <Link href="/cart" className="text-gray-700 hover:text-black font-medium">Cart</Link>
          </div>
        </div>
      </nav>

      <div className="border-b border-gray-200">
        <div className="container py-4 text-sm">
          <Link href="/" className="text-gray-600 hover:text-black">Home</Link>
          <span className="text-gray-400 mx-2">/</span>
          <Link href={product.category === "men" ? "/men" : "/women"} className="text-gray-600 hover:text-black capitalize">
            {product.category}
          </Link>
          <span className="text-gray-400 mx-2">/</span>
          <span className="text-black font-medium">{product.name}</span>
        </div>
      </div>

      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div>
            <div className="w-full bg-gray-100 rounded-lg overflow-hidden mb-4">
              <img src={product.imageUrl || ""} alt={product.name} className="w-full h-96 object-cover" />
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <ChevronLeft className="w-4 h-4" />
              Pinterest photo source
            </div>
          </div>

          <div>
            <p className="text-xs uppercase tracking-wide text-gray-500 mb-2">{product.subcategory}</p>
            <h1 className="text-4xl font-bold text-black mb-2">{product.name}</h1>
            <p className="text-gray-600 mb-6">{product.description}</p>

            <div className="mb-8">
              <span className="text-4xl font-bold text-black">${product.price}</span>
            </div>

            <div className="mb-8">
              <h3 className="font-semibold text-black mb-3">Color</h3>
              <div className="flex gap-3 flex-wrap">
                {colors.map((color: string) => {
                  const count = colorStock[color] ?? 0;
                  const unavailable = count <= 0;
                  return (
                    <button
                      key={color}
                      onClick={() => !unavailable && setSelectedColor(color)}
                      disabled={unavailable}
                      className={`px-4 py-2 rounded-lg border-2 transition ${
                        unavailable
                          ? "border-red-500 text-red-600 bg-red-50 cursor-not-allowed"
                          : selectedColor === color
                          ? "border-red-500 bg-red-50"
                          : "border-gray-300 hover:border-gray-400"
                      }`}
                    >
                      {color} {unavailable ? "(Out)" : `(${count})`}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mb-8">
              <h3 className="font-semibold text-black mb-3">Size</h3>
              <div className="flex gap-3 flex-wrap">
                {sizes.map((size: string) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`px-4 py-2 rounded-lg border-2 transition ${
                      selectedSize === size ? "border-red-500 bg-red-50" : "border-gray-300 hover:border-gray-400"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-8">
              <h3 className="font-semibold text-black mb-3">Quantity</h3>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-10 h-10 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  -
                </button>
                <span className="text-lg font-semibold text-black w-8 text-center">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-10 h-10 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  +
                </button>
              </div>
            </div>

            <div className="flex gap-4 mb-8">
              <button
                onClick={handleAddToCart}
                disabled={isAdding || isOutOfStock || !selectedColor || !selectedSize || !canBuySelectedColor}
                className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isAdding ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Adding...
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-5 h-5" />
                    Add to Cart
                  </>
                )}
              </button>
              <button
                onClick={handleToggleFavorite}
                className={`w-12 h-12 border rounded-lg hover:bg-gray-50 flex items-center justify-center ${
                  favoriteState?.isFavorite ? "border-red-500 text-red-500" : "border-gray-300 text-gray-600"
                }`}
              >
                <Heart className={`w-5 h-5 ${favoriteState?.isFavorite ? "fill-current" : ""}`} />
              </button>
              <button className="w-12 h-12 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center justify-center">
                <Share2 className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">
                <span className="font-semibold text-black">{product.stock}</span> total items in stock
              </p>
              {selectedColor && (
                <p className="text-sm text-gray-600 mt-1">
                  <span className="font-semibold text-black">{colorStock[selectedColor] ?? 0}</span> {selectedColor} items left
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
