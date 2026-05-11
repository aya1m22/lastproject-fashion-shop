import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Loader2, Mail, ArrowRight, ShieldCheck } from "lucide-react";
import Navbar from "@/components/Navbar";
import { motion } from "framer-motion";

export default function Checkout() {
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [needsConfirmation, setNeedsConfirmation] = useState(false);

  // Fetch actual cart items
  const { data: cartItems = [] } = trpc.cart.getItems.useQuery();
  const createOrderMutation = trpc.orders.create.useMutation();

  const subtotal = cartItems.reduce((acc: number, item: any) => 
    acc + (Number(item.product?.price || 0) * (item.quantity || 0)), 0);
  const total = subtotal;

  const handlePlaceOrder = async () => {
    setIsProcessing(true);
    try {
      const items = cartItems.map(item => ({
        productId: item.productId,
        quantity: item.quantity
      }));
      
      const result = await createOrderMutation.mutateAsync({
        items,
        totalPrice: total
      });

      if (result.needsConfirmation) {
        setNeedsConfirmation(true);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to process order. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  if (needsConfirmation) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
        <Navbar />
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full text-center py-16 px-10 border border-foreground/5 bg-foreground/[0.01]"
        >
          <Mail className="w-16 h-16 text-accent mx-auto mb-8" strokeWidth={1} />
          <h1 className="font-serif text-3xl mb-6">Authorize Your Purchase</h1>
          <p className="font-sans font-light text-foreground/60 mb-10 leading-relaxed">
            For your security, a confirmation link has been sent to <span className="text-foreground font-medium">{user?.email}</span>. 
            Please <span className="text-foreground font-medium underline">click the link in your email</span> to authorize this purchase.
          </p>
          <div className="flex items-center justify-center gap-3 py-4 border-y border-foreground/5 mb-10">
            <ShieldCheck className="w-4 h-4 text-accent" />
            <span className="small-caps text-[10px] text-accent">Secure Transaction Verified</span>
          </div>
          <Link href="/" className="btn-ghost w-full">Continue Shopping</Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      
      <div className="container pt-32 pb-24 max-w-[1200px]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-20">
          
          {/* Form Side */}
          <div className="lg:col-span-7 reveal">
            <div className="flex justify-between items-center mb-16">
              <h1 className="font-serif text-3xl">Checkout</h1>
              <div className="flex gap-4">
                {[1, 2, 3].map((s) => (
                  <div key={s} className={`h-1 w-8 transition-colors ${step >= s ? "bg-accent" : "bg-foreground/5"}`} />
                ))}
              </div>
            </div>

            {step === 1 && (
              <div className="space-y-12">
                <div>
                  <label className="small-caps text-[10px] opacity-40 mb-2 block">Shipping Recipient</label>
                  <div className="grid grid-cols-2 gap-8">
                    <input type="text" placeholder="First Name" className="input-luxury" />
                    <input type="text" placeholder="Last Name" className="input-luxury" />
                  </div>
                </div>
                <div>
                  <label className="small-caps text-[10px] opacity-40 mb-2 block">Delivery Location</label>
                  <input type="text" placeholder="Complete Address" className="input-luxury" />
                </div>
                <div className="grid grid-cols-2 gap-8">
                  <input type="text" placeholder="City" className="input-luxury" />
                  <input type="text" placeholder="Postal Code" className="input-luxury" />
                </div>
                <button onClick={() => setStep(2)} className="btn-filled w-full flex items-center justify-center gap-2">
                  Proceed to Payment <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-12 reveal">
                <div className="p-10 border border-foreground/10 bg-foreground/[0.01]">
                  <p className="small-caps text-[10px] text-foreground/40 mb-8 uppercase">Credit Card Information</p>
                  <div className="space-y-10">
                    <input type="text" placeholder="Card Number" className="input-luxury" />
                    <div className="grid grid-cols-2 gap-8">
                      <input type="text" placeholder="Expiration (MM/YY)" className="input-luxury" />
                      <input type="text" placeholder="CVV" className="input-luxury" />
                    </div>
                  </div>
                </div>
                <div className="flex gap-4">
                  <button onClick={() => setStep(1)} className="btn-ghost flex-1">Back</button>
                  <button onClick={handlePlaceOrder} disabled={isProcessing} className="btn-filled flex-1 flex items-center justify-center gap-2">
                    {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : "Complete Purchase"}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary Side */}
          <div className="lg:col-span-5 reveal delay-100">
            <div className="bg-foreground/[0.02] p-10 sticky top-32">
              <h3 className="small-caps text-[10px] text-foreground/40 mb-8 uppercase">Order Selection</h3>
              <div className="space-y-6 mb-10 max-h-[300px] overflow-y-auto no-scrollbar">
                {cartItems.map((item: any) => (
                  <div key={item.id} className="flex gap-4">
                    <div className="w-16 aspect-[3/4] bg-white">
                      <img src={item.product?.imageUrl} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 flex flex-col justify-between py-1">
                      <span className="font-serif text-sm">{item.product?.name}</span>
                      <span className="text-[10px] small-caps text-foreground/40">Qty {item.quantity} &bull; {item.size}</span>
                      <span className="font-sans text-xs">${item.product?.price}</span>
                    </div>
                  </div>
                ))}
                {cartItems.length === 0 && <p className="text-xs text-foreground/40 italic">Your bag is empty</p>}
              </div>
              
              <div className="border-t border-foreground/5 pt-8 space-y-3">
                <div className="flex justify-between text-xs text-foreground/40">
                  <span>Shipping</span>
                  <span>Complimentary</span>
                </div>
                <div className="flex justify-between font-serif text-2xl pt-4">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
                <p className="text-[10px] text-foreground/30 pt-4 leading-relaxed">
                  Taxes are calculated based on your destination. By clicking complete, you agree to our concierge terms of service.
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
