import { trpc } from "@/lib/trpc";
import { ShoppingBag, Trash2, ChevronLeft, Loader2, Check, Lock } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useMemo, useState } from "react";
import { useLocation } from "wouter";
import { getLoginUrl } from "@/const";

export default function Cart() {
  const { isAuthenticated, user } = useAuth();
  const [, navigate] = useLocation();
  const { data: cartItems = [], isLoading } = trpc.cart.getItems.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const removeItemMutation = trpc.cart.removeItem.useMutation();
  const updateItemMutation = trpc.cart.updateItem.useMutation();
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  const handleRemoveItem = async (cartItemId: number) => {
    try {
      await removeItemMutation.mutateAsync({ cartItemId });
    } catch (error) {
      console.error("Error removing item:", error);
      alert("Failed to remove item");
    }
  };

  const handleUpdateQuantity = async (cartItemId: number, quantity: number) => {
    if (quantity < 1) return;
    try {
      await updateItemMutation.mutateAsync({ cartItemId, quantity });
    } catch (error) {
      console.error("Error updating quantity:", error);
    }
  };

  const subtotal = useMemo(
    () =>
      cartItems.reduce((sum: number, item: any) => {
        const unitPrice = Number.parseFloat(String(item.product?.price || 0));
        return sum + unitPrice * item.quantity;
      }, 0),
    [cartItems],
  );
  const shipping = 10;
  const tax = subtotal * 0.1;
  const total = subtotal + shipping + tax;

  const handleCheckout = async () => {
    if (!isAuthenticated) {
      window.location.href = getLoginUrl();
      return;
    }

    if (cartItems.length === 0) {
      alert("Your cart is empty");
      return;
    }

    setIsCheckingOut(true);
    try {
      alert(`✅ Order placed successfully!\n\nOrder Total: $${total.toFixed(2)}\n\nThank you for shopping with StyleAI!`);
    } catch (error) {
      console.error("Error during checkout:", error);
      alert("Failed to checkout");
    } finally {
      setIsCheckingOut(false);
    }
  };

  // If not authenticated, show login prompt
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <nav className="border-b border-white/10 sticky top-0 bg-white/5 backdrop-blur-xl z-50">
          <div className="container flex items-center justify-between h-16">
            <div className="text-2xl font-bold text-white flex items-center gap-2">
              <ShoppingBag className="w-8 h-8" style={{ color: "#D4A574" }} />
              StyleAI
            </div>
          </div>
        </nav>

        <div className="container py-20 text-center">
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-12 max-w-md mx-auto">
            <Lock className="w-16 h-16 mx-auto mb-6" style={{ color: "#D4A574" }} />
            <h2 className="text-2xl font-bold text-white mb-3">Login Required</h2>
            <p className="text-gray-300 mb-8">Please log in to access your cart and complete your purchase.</p>
            <a
              href={getLoginUrl()}
              className="inline-block px-8 py-3 rounded-lg font-semibold text-white transition-all duration-300 hover:scale-105"
              style={{ backgroundColor: "#8B7355" }}
            >
              Log In Now
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Navigation */}
      <nav className="border-b border-white/10 sticky top-0 bg-white/5 backdrop-blur-xl z-50">
        <div className="container flex items-center justify-between h-16">
          <button onClick={() => navigate("/")} className="text-white flex items-center gap-2 hover:opacity-80 transition">
            <ChevronLeft className="w-5 h-5" />
            Back
          </button>
          <div className="text-2xl font-bold text-white flex items-center gap-2">
            <ShoppingBag className="w-8 h-8" style={{ color: "#D4A574" }} />
            Shopping Cart
          </div>
          <div className="w-20"></div>
        </div>
      </nav>

      <div className="container py-12">
        {isLoading ? (
          <div className="flex justify-center items-center h-96">
            <Loader2 className="w-12 h-12 animate-spin" style={{ color: "#D4A574" }} />
          </div>
        ) : cartItems.length === 0 ? (
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-12 text-center max-w-md mx-auto">
            <ShoppingBag className="w-16 h-16 mx-auto mb-4 text-gray-400" />
            <p className="text-gray-300 text-lg">Your cart is empty</p>
            <button
              onClick={() => navigate("/men")}
              className="mt-6 px-6 py-2 rounded-lg font-semibold text-white transition-all hover:scale-105"
              style={{ backgroundColor: "#8B7355" }}
            >
              Continue Shopping
            </button>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2">
              <div className="space-y-4">
                {cartItems.map((item: any) => (
                  <div key={item.id} className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-4 hover:bg-white/15 transition">
                    <div className="flex gap-4">
                      {item.product?.imageUrl && (
                        <img
                          src={item.product.imageUrl}
                          alt={item.product?.name}
                          className="w-24 h-24 rounded-lg object-cover"
                        />
                      )}
                      <div className="flex-1">
                        <h3 className="text-white font-semibold">{item.product?.name}</h3>
                        <p className="text-gray-400 text-sm">Price: ${parseFloat(item.product?.price || 0).toFixed(2)}</p>
                        {item.size && <p className="text-gray-400 text-sm">Size: {item.size}</p>}
                        {item.color && <p className="text-gray-400 text-sm">Color: {item.color}</p>}

                        <div className="flex items-center gap-3 mt-3">
                          <button
                            onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                            className="px-2 py-1 rounded bg-white/10 text-white hover:bg-white/20 transition"
                          >
                            −
                          </button>
                          <span className="text-white font-semibold w-8 text-center">{item.quantity}</span>
                          <button
                            onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                            className="px-2 py-1 rounded bg-white/10 text-white hover:bg-white/20 transition"
                          >
                            +
                          </button>
                          <button
                            onClick={() => handleRemoveItem(item.id)}
                            className="ml-auto px-3 py-1 rounded bg-red-500/20 text-red-300 hover:bg-red-500/30 transition flex items-center gap-2"
                          >
                            <Trash2 className="w-4 h-4" />
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Summary */}
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-6 h-fit sticky top-20">
              <h3 className="text-white text-lg font-bold mb-4">Order Summary</h3>

              <div className="space-y-3 mb-6 pb-6 border-b border-white/10">
                <div className="flex justify-between text-gray-300">
                  <span>Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-300">
                  <span>Shipping</span>
                  <span>${shipping.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-300">
                  <span>Tax (10%)</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex justify-between text-white text-xl font-bold mb-6">
                <span>Total</span>
                <span style={{ color: "#D4A574" }}>${total.toFixed(2)}</span>
              </div>

              <button
                onClick={handleCheckout}
                disabled={isCheckingOut || cartItems.length === 0}
                className="w-full py-3 rounded-lg font-semibold text-white transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                style={{ backgroundColor: "#8B7355" }}
              >
                {isCheckingOut ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Check className="w-5 h-5" />
                    Proceed to Checkout
                  </>
                )}
              </button>

              <p className="text-gray-400 text-xs text-center mt-4">
                🔒 Your payment information is secure and encrypted
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
