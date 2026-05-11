import { Link } from "wouter";
import { Search, ShoppingBag, User, ArrowRight } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";
import Navbar from "@/components/Navbar";

export default function Home() {
  const { isAuthenticated } = useAuth();
  const { data: newArrivals = [] } = trpc.products.list.useQuery({ limit: 8 });

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar transparent />

      {/* Hero Section */}
      <section className="relative h-screen w-full overflow-hidden">
        <img 
          src="/assets/hero.png" 
          alt="Luxury Fashion Hero" 
          className="absolute inset-0 w-full h-full object-cover brightness-90 reveal-scale"
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
          <h1 className="heading-display text-white mb-6 reveal">The New Era of Style</h1>
          <p className="small-caps text-white/80 tracking-[0.4em] reveal [animation-delay:400ms]">
            Curated by AI. Tailored for You.
          </p>
          <div className="mt-12 reveal [animation-delay:800ms]">
            <Link href="/women" className="btn-ghost border-white text-white hover:bg-white hover:text-black">
              Explore Collection
            </Link>
          </div>
        </div>
      </section>

      {/* Editorial Strip */}
      <section className="py-20 border-b border-foreground/5 reveal">
        <div className="container flex flex-col md:flex-row items-center justify-between gap-8">
          <h2 className="font-serif text-5xl md:text-7xl lg:text-8xl tracking-tight opacity-10 select-none uppercase">
            Spring Summer 2026
          </h2>
          <Link href="/women" className="flex items-center gap-4 group">
            <span className="small-caps border-b border-foreground pb-1">Shop the collection</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-2" />
          </Link>
        </div>
      </section>

      {/* Asymmetric Category Grid */}
      <section className="py-24">
        <div className="container">
          <div className="asymmetric-grid">
            <div className="asymmetric-item-large group relative aspect-[16/10] overflow-hidden bg-gray-100 reveal">
              <img src="/assets/women.png" alt="Women's Collection" className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" />
              <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                <Link href="/women" className="font-serif text-4xl text-white tracking-widest group-hover:scale-110 transition-transform">
                  Women
                </Link>
              </div>
            </div>
            <div className="asymmetric-item-small flex flex-col gap-8 reveal [animation-delay:200ms]">
              <div className="group relative flex-1 overflow-hidden bg-gray-100">
                <img src="/assets/men.png" alt="Men's Collection" className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" />
                <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                  <Link href="/men" className="font-serif text-2xl text-white tracking-widest group-hover:scale-110 transition-transform">
                    Men
                  </Link>
                </div>
              </div>
              <div className="group relative h-1/3 overflow-hidden bg-gray-100">
                <div className="absolute inset-0 flex flex-col items-center justify-center p-8 bg-accent/5">
                   <p className="small-caps mb-4 text-accent">Personal Stylist</p>
                   <h3 className="font-serif text-2xl text-center mb-6">Discover your perfect fit with AI</h3>
                   <Link href="/ai-chat" className="small-caps border-b border-foreground">Try it now</Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* New Arrivals Horizontal Scroll */}
      <section className="py-24 bg-foreground/2 reveal">
        <div className="container mb-12 flex justify-between items-end">
          <div>
            <p className="small-caps text-accent mb-4">Latest Additions</p>
            <h2 className="heading-section">New Arrivals</h2>
          </div>
          <Link href="/women" className="small-caps border-b border-foreground pb-1 mb-2">View All</Link>
        </div>
        
        <div className="container overflow-x-auto no-scrollbar pb-12">
          <div className="flex gap-8 w-max">
            {newArrivals.map((product: any) => (
              <Link key={product.id} href={`/product/${product.id}`} className="w-[300px] product-card-luxury group hover-lift">
                <div className="product-image-container">
                  <img src={product.imageUrl || ""} alt={product.name} />
                  <div className="add-to-cart-overlay">
                    Quick View
                  </div>
                </div>
                <div>
                  <h3 className="font-serif text-lg mb-1">{product.name}</h3>
                  <p className="font-sans font-light text-sm text-foreground/60">${product.price}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-foreground text-background py-24">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-16 mb-24">
            <div className="md:col-span-1">
              <h2 className="font-serif text-4xl tracking-widest uppercase mb-8">Aura</h2>
              <p className="font-sans font-light text-background/60 text-sm leading-relaxed">
                Defining the future of fashion through artificial intelligence and timeless craftsmanship.
              </p>
            </div>
            
            <div>
              <p className="small-caps mb-8 text-background/40">Shop</p>
              <ul className="space-y-4">
                <li><Link href="/men" className="small-caps hover:text-accent">Men</Link></li>
                <li><Link href="/women" className="small-caps hover:text-accent">Women</Link></li>
                <li><Link href="/accessories" className="small-caps hover:text-accent">Accessories</Link></li>
              </ul>
            </div>

            <div>
              <p className="small-caps mb-8 text-background/40">Support</p>
              <ul className="space-y-4">
                <li><Link href="/profile" className="small-caps hover:text-accent">Account</Link></li>
                <li><Link href="/cart" className="small-caps hover:text-accent">Orders</Link></li>
                <li><button className="small-caps hover:text-accent">Contact</button></li>
              </ul>
            </div>

            <div>
              <p className="small-caps mb-8 text-background/40">Newsletter</p>
              <div className="relative">
                <input 
                  type="email" 
                  placeholder="Join the mailing list" 
                  className="bg-transparent border-b border-background/20 py-3 w-full focus:outline-none focus:border-accent transition-colors font-sans font-light text-sm"
                />
                <button className="absolute right-0 top-1/2 -translate-y-1/2 text-accent">
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col md:flex-row justify-between items-center pt-8 border-t border-background/5">
            <p className="small-caps text-[10px] text-background/40">&copy; 2026 Aura Collective. All Rights Reserved.</p>
            <div className="flex gap-8 mt-4 md:mt-0">
               <button className="small-caps text-[10px] text-background/40">Privacy</button>
               <button className="small-caps text-[10px] text-background/40">Terms</button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
