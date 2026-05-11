import { useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { ChevronLeft, Loader2, CheckCircle } from "lucide-react";
import Navbar from "@/components/Navbar";

export default function Checkout() {
  const { isAuthenticated, user } = useAuth();
  const [, navigate] = useLocation();
  const [step, setStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const { data: cartItems = [], isLoading } = trpc.products.list.useQuery({ limit: 5 }); // Mocking cart for design

  const subtotal = cartItems.reduce((acc: number, item: any) => acc + Number(item.price), 0);
  const shipping = 0;
  const total = subtotal + shipping;

  const handlePlaceOrder = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setIsSuccess(true);
    }, 2000);
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center text-center p-6">
        <CheckCircle className="w-20 h-20 text-accent mb-8" strokeWidth={1} />
        <h1 className="font-serif text-4xl mb-4">Thank you for your order</h1>
        <p className="font-sans font-light text-foreground/60 mb-12">Your order #AURA-2948 has been placed and is being prepared.</p>
        <Link href="/" className="btn-ghost px-12">Back to Home</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      
      <div className="container pt-32 pb-24">
        {/* Progress Indicator */}
        <div className="max-w-[560px] mx-auto mb-20">
          <div className="flex justify-between items-center relative">
            <div className="absolute top-1/2 left-0 right-0 h-px bg-foreground/5 -z-10" />
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex flex-col items-center gap-2 bg-background px-4">
                <span className={`small-caps text-[10px] ${step === s ? "text-foreground" : "text-foreground/20"}`}>
                  {s}. {s === 1 ? "Contact" : s === 2 ? "Shipping" : "Payment"}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="max-w-[560px] mx-auto">
          {step === 1 && (
            <div className="fade-up">
              <h2 className="small-serif text-xl mb-10 text-center uppercase tracking-widest">Contact Information</h2>
              <div className="space-y-8">
                <input type="email" placeholder="Email Address" className="input-luxury" defaultValue={user?.email || ""} />
                <div className="flex items-center gap-4 py-4">
                  <input type="checkbox" id="marketing" className="w-4 h-4 accent-foreground" />
                  <label htmlFor="marketing" className="text-xs font-light text-foreground/60">Email me with news and offers</label>
                </div>
                <button onClick={() => setStep(2)} className="btn-ghost w-full py-5 mt-8">Continue to Shipping</button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="fade-up">
              <h2 className="small-serif text-xl mb-10 text-center uppercase tracking-widest">Shipping Address</h2>
              <div className="space-y-8">
                <div className="grid grid-cols-2 gap-8">
                  <input type="text" placeholder="First Name" className="input-luxury" />
                  <input type="text" placeholder="Last Name" className="input-luxury" />
                </div>
                <input type="text" placeholder="Address" className="input-luxury" />
                <input type="text" placeholder="Apartment, suite, etc. (optional)" className="input-luxury" />
                <div className="grid grid-cols-2 gap-8">
                  <input type="text" placeholder="City" className="input-luxury" />
                  <input type="text" placeholder="Postal Code" className="input-luxury" />
                </div>
                <button onClick={() => setStep(3)} className="btn-ghost w-full py-5 mt-8">Continue to Payment</button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="fade-up">
              <h2 className="small-serif text-xl mb-10 text-center uppercase tracking-widest">Payment Method</h2>
              <div className="space-y-8">
                <div className="p-8 border border-foreground/10 bg-foreground/[0.02] mb-8">
                  <p className="small-caps text-[10px] text-foreground/40 mb-4">Credit Card</p>
                  <div className="space-y-8">
                    <input type="text" placeholder="Card Number" className="input-luxury" />
                    <div className="grid grid-cols-2 gap-8">
                      <input type="text" placeholder="Expiration (MM/YY)" className="input-luxury" />
                      <input type="text" placeholder="CVV" className="input-luxury" />
                    </div>
                  </div>
                </div>
                
                {/* Order Summary Table */}
                <div className="py-8 border-t border-foreground/10">
                   <h3 className="small-caps text-[10px] text-foreground/40 mb-6 uppercase">Order Summary</h3>
                   <div className="space-y-4 mb-8">
                     {cartItems.map((item: any) => (
                       <div key={item.id} className="flex justify-between items-center">
                         <span className="font-sans font-light text-sm">{item.name}</span>
                         <span className="font-sans font-light text-sm">${item.price}</span>
                       </div>
                     ))}
                   </div>
                   <div className="border-t border-foreground/10 pt-4 space-y-2">
                     <div className="flex justify-between items-center text-xs text-foreground/40">
                       <span>Shipping</span>
                       <span>Free</span>
                     </div>
                     <div className="flex justify-between items-center font-serif text-xl pt-4">
                       <span>Total</span>
                       <span>${subtotal.toFixed(2)}</span>
                     </div>
                   </div>
                </div>

                <button 
                  onClick={handlePlaceOrder} 
                  disabled={isProcessing}
                  className="btn-filled w-full py-5 mt-8 bg-foreground text-background"
                >
                  {isProcessing ? <Loader2 className="w-5 h-5 animate-spin" /> : "Place Order"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
