import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { ShoppingBag, Loader2, Mail, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";

export default function Auth() {
  const [, setLocation] = useLocation();
  const { user, isAuthenticated, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!loading && isAuthenticated && user) {
      setLocation("/profile");
    }
  }, [isAuthenticated, loading, user, setLocation]);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSending(true);
    try {
      const res = await fetch("/api/auth/request-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.ok) setSent(true);
    } catch (err) {
      console.error(err);
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-accent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Navbar />
      
      <main className="flex-1 flex items-center justify-center p-6 pt-32">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-12">
            <p className="small-caps text-accent mb-4">Aura Membership</p>
            <h1 className="font-serif text-4xl mb-4">The Concierge Entry</h1>
            <p className="font-sans font-light text-sm text-foreground/60">
              Sign in to access your curated wardrobe and AI styling services.
            </p>
          </div>

          {!sent ? (
            <div className="space-y-10">
              <form onSubmit={handleEmailLogin} className="space-y-6">
                <div>
                  <label className="small-caps text-[10px] mb-2 block opacity-40">Direct Email Entry</label>
                  <div className="relative">
                    <input
                      type="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="input-luxury pr-12"
                      required
                    />
                    <button 
                      type="submit" 
                      disabled={sending}
                      className="absolute right-0 top-1/2 -translate-y-1/2 text-accent p-2"
                    >
                      {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-5 h-5" />}
                    </button>
                  </div>
                  <p className="text-[10px] text-foreground/30 mt-2 italic">
                    We will send a secure magic link to your inbox.
                  </p>
                </div>
              </form>

              <div className="relative">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-foreground/5"></div></div>
                <div className="relative flex justify-center text-[10px] small-caps"><span className="px-4 bg-background text-foreground/30">Or select quick access</span></div>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <a
                  href={`${getLoginUrl()}?role=admin`}
                  className="btn-filled flex items-center justify-center gap-2 group"
                >
                  Enter as Admin
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </a>
                <a
                  href={`${getLoginUrl()}?role=user`}
                  className="btn-ghost flex items-center justify-center gap-2 group"
                >
                  Enter as Customer
                </a>
              </div>
            </div>
          ) : (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-12 border border-foreground/5 bg-foreground/[0.02]"
            >
              <Mail className="w-12 h-12 text-accent mx-auto mb-6" strokeWidth={1} />
              <h2 className="font-serif text-2xl mb-4">Check Your Inbox</h2>
              <p className="font-sans font-light text-sm text-foreground/60 px-8">
                A secure entry link has been sent to <span className="font-medium text-foreground">{email}</span>. 
                Please click the link to verify your identity.
              </p>
              <button 
                onClick={() => setSent(false)} 
                className="mt-8 small-caps border-b border-foreground/20 hover:border-foreground"
              >
                Back to sign in
              </button>
            </motion.div>
          )}

          <div className="mt-20 text-center text-[10px] small-caps text-foreground/30 space-y-4">
            <p>Timeless Craftsmanship &mdash; Intelligence in Design</p>
            <div className="flex justify-center gap-6">
              <a href="#" className="hover:text-accent transition-colors">Privacy</a>
              <a href="#" className="hover:text-accent transition-colors">Terms</a>
              <a href="#" className="hover:text-accent transition-colors">Concierge</a>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
