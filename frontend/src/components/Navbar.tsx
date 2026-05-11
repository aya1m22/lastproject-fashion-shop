import { Link } from "wouter";
import { Search, ShoppingBag, User, X } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { useState, useEffect } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "./ui/sheet";
import { trpc } from "@/lib/trpc";

export default function Navbar({ transparent = false }: { transparent?: boolean }) {
  const { isAuthenticated } = useAuth();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const { data: cartItems = [], refetch: refetchCart } = trpc.cart.getItems.useQuery(undefined, {
    enabled: isAuthenticated
  });

  const removeItemMutation = trpc.cart.removeItem.useMutation({
    onSuccess: () => refetchCart()
  });

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const subtotal = cartItems.reduce((acc, item) => acc + (Number(item.product?.price || 0) * (item.quantity || 0)), 0);

  return (
    <>
      <nav className={`nav-luxury ${isScrolled || !transparent ? "scrolled" : ""}`}>
        <div className="container flex items-center justify-between">
          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-10">
            <Link href="/men" className="small-caps hover:text-accent transition-colors">Men</Link>
            <Link href="/women" className="small-caps hover:text-accent transition-colors">Women</Link>
            <Link href="/accessories" className="small-caps hover:text-accent transition-colors">Accessories</Link>
            <Link href="/ai-chat" className="small-caps hover:text-accent transition-colors text-accent">AI Stylist</Link>
          </div>
          
          <Link href="/" className="font-serif text-3xl tracking-widest uppercase">
            Aura
          </Link>
          
          <div className="flex items-center gap-6">
            <button className="hover:text-accent transition-colors"><Search className="w-5 h-5" /></button>
            
            {isAuthenticated ? (
              <Link href="/profile" className="hover:text-accent transition-colors">
                <User className="w-5 h-5" />
              </Link>
            ) : (
              <a href={getLoginUrl()} className="hover:text-accent transition-colors">
                <User className="w-5 h-5" />
              </a>
            )}

            {/* Cart Drawer */}
            <Sheet>
              <SheetTrigger asChild>
                <button className="hover:text-accent transition-colors relative">
                  <ShoppingBag className="w-5 h-5" />
                  {cartItems.length > 0 && (
                    <span className="absolute -top-1 -right-1 bg-accent text-background text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-medium">
                      {cartItems.length}
                    </span>
                  )}
                </button>
              </SheetTrigger>
              <SheetContent side="right" className="w-full sm:max-w-md bg-background border-l border-foreground/5 p-0 flex flex-col">
                <div className="p-8 border-b border-foreground/5 flex justify-between items-center">
                  <h2 className="font-serif text-2xl uppercase tracking-widest">Your Bag</h2>
                </div>
                
                <div className="flex-1 overflow-y-auto no-scrollbar p-8">
                  {cartItems.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
                      <ShoppingBag className="w-12 h-12 mb-4" strokeWidth={1} />
                      <p className="small-caps">Your bag is empty</p>
                    </div>
                  ) : (
                    <div className="space-y-8">
                      {cartItems.map((item) => (
                        <div key={item.id} className="flex gap-6">
                          <div className="w-24 aspect-[3/4] bg-gray-50 overflow-hidden">
                            <img src={item.product?.imageUrl || ""} alt={item.product?.name} className="w-full h-full object-cover" />
                          </div>
                          <div className="flex-1">
                            <div className="flex justify-between items-start mb-1">
                              <h3 className="font-serif text-lg">{item.product?.name}</h3>
                              <button 
                                onClick={() => removeItemMutation.mutate({ cartItemId: item.id })}
                                className="text-foreground/30 hover:text-foreground transition-colors"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                            <p className="small-caps text-[10px] text-foreground/40 mb-4">
                              {item.color} / {item.size} / Qty {item.quantity}
                            </p>
                            <p className="font-sans font-medium text-sm">${item.product?.price}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {cartItems.length > 0 && (
                  <div className="p-8 bg-foreground/2 border-t border-foreground/5">
                    <div className="flex justify-between items-end mb-8">
                      <p className="small-caps text-foreground/40">Subtotal</p>
                      <p className="font-serif text-2xl">${subtotal.toFixed(2)}</p>
                    </div>
                    <Link href="/checkout" className="btn-ghost w-full py-5 text-sm tracking-[0.2em] bg-foreground text-background">
                      Proceed to Checkout
                    </Link>
                    <p className="text-center mt-6 small-caps text-[10px] text-foreground/40">
                      Secure Checkout &mdash; Taxes and shipping calculated later
                    </p>
                  </div>
                )}
              </SheetContent>
            </Sheet>

            {/* Mobile Menu Trigger */}
            <button 
              className="md:hidden hover:text-accent transition-colors"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <div className="w-6 h-px bg-current mb-1.5" />
              <div className="w-6 h-px bg-current" />
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-[100] bg-background flex flex-col p-8">
           <div className="flex justify-end mb-16">
             <button onClick={() => setIsMobileMenuOpen(false)}>
               <X className="w-8 h-8" strokeWidth={1} />
             </button>
           </div>
           <div className="flex flex-col gap-12 text-center">
             <Link href="/men" className="font-serif text-4xl" onClick={() => setIsMobileMenuOpen(false)}>Men</Link>
             <Link href="/women" className="font-serif text-4xl" onClick={() => setIsMobileMenuOpen(false)}>Women</Link>
             <Link href="/accessories" className="font-serif text-4xl" onClick={() => setIsMobileMenuOpen(false)}>Accessories</Link>
             <Link href="/ai-chat" className="font-serif text-4xl text-accent" onClick={() => setIsMobileMenuOpen(false)}>AI Stylist</Link>
           </div>
           <div className="mt-auto flex justify-center gap-10">
              <Link href="/profile" className="small-caps" onClick={() => setIsMobileMenuOpen(false)}>Account</Link>
              <Link href="/cart" className="small-caps" onClick={() => setIsMobileMenuOpen(false)}>Bag</Link>
           </div>
        </div>
      )}
    </>
  );
}
