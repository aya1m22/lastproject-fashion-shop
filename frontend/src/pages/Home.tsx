import { Link } from "wouter";
import { ShoppingBag, Sparkles, Zap, Heart, TrendingUp, ChevronRight } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";

export default function Home() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="border-b border-gray-200 sticky top-0 bg-white z-50">
        <div className="container flex items-center justify-between h-16">
          <Link href="/" className="text-2xl font-bold text-black flex items-center gap-2">
            <ShoppingBag className="w-8 h-8" style={{ color: "#8B7355" }} />
            StyleAI
          </Link>
          <div className="hidden md:flex items-center gap-8">
            <Link href="/men" className="text-gray-700 hover:text-black font-medium transition">
              Men
            </Link>
            <Link href="/women" className="text-gray-700 hover:text-black font-medium transition">
              Women
            </Link>
            <Link href="/ai-chat" className="text-gray-700 hover:text-black font-medium transition flex items-center gap-1">
              <Sparkles className="w-4 h-4" />
              Quick Help
            </Link>
            <Link href="/cart" className="text-gray-700 hover:text-black font-medium transition">
              Cart
            </Link>
            {isAuthenticated ? (
              <Link href="/profile" className="text-gray-700 hover:text-black font-medium transition">
                Profile
              </Link>
            ) : (
              <a href={getLoginUrl()} className="btn-primary" style={{ backgroundColor: "#8B7355" }}>
                Sign In
              </a>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900" />
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-amber-400 rounded-full mix-blend-multiply filter blur-3xl" />
          <div className="absolute top-40 right-10 w-72 h-72 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl" />
        </div>

        <div className="relative container py-24 md:py-32">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="animate-fade-in">
              <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight">
                Fashion Meets <span style={{ color: "#D4A574" }}>AI</span>
              </h1>
              <p className="text-xl text-gray-300 mb-8 leading-relaxed">
                Discover your perfect style with our AI-powered fashion assistant. Get personalized outfit recommendations based on your unique style, body type, and budget.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/ai-chat" className="btn-primary px-8 py-4 text-lg font-semibold flex items-center justify-center gap-2 hover:shadow-xl transition-all duration-300 hover:-translate-y-1" style={{ backgroundColor: "#8B7355" }}>
                  <Zap className="w-5 h-5" />
                  Try Quick Help
                </Link>
                <Link href="/women" className="btn-secondary px-8 py-4 text-lg font-semibold flex items-center justify-center gap-2 border-2 hover:bg-gray-50 transition-all duration-300">
                  Shop Now
                  <ChevronRight className="w-5 h-5" />
                </Link>
              </div>

              <div className="flex gap-8 mt-12">
                <div>
                  <div className="text-3xl font-bold text-white">10K+</div>
                  <p className="text-gray-400">Happy Customers</p>
                </div>
                <div>
                  <div className="text-3xl font-bold text-white">500+</div>
                  <p className="text-gray-400">Fashion Items</p>
                </div>
                <div>
                  <div className="text-3xl font-bold text-white">98%</div>
                  <p className="text-gray-400">Satisfaction Rate</p>
                </div>
              </div>
            </div>

            <div className="hidden md:block animate-slide-in-right">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-amber-400 to-blue-400 rounded-2xl blur-2xl opacity-20" />
                <div
                  className="relative bg-gradient-to-br from-amber-50 to-blue-50 rounded-2xl p-8 border border-gray-200"
                  style={{ backgroundColor: "#F5F3F0" }}
                >
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center">
                        <Sparkles className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="font-semibold text-black">AI Analysis</p>
                        <p className="text-sm text-gray-600">Instant style detection</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
                        <TrendingUp className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="font-semibold text-black">Smart Matching</p>
                        <p className="text-sm text-gray-600">Perfect outfit combinations</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center">
                        <Heart className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="font-semibold text-black">Personalized</p>
                        <p className="text-sm text-gray-600">Just for your style</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-black mb-4">Why Choose StyleAI?</h2>
            <p className="text-xl text-gray-600">Everything you need to look amazing</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Sparkles,
                title: "AI-Powered Recommendations",
                description: "Get personalized outfit suggestions based on your unique style and preferences",
              },
              {
                icon: TrendingUp,
                title: "Budget-Friendly Bundles",
                description: "Create complete outfits within your budget with our smart bundling system",
              },
              {
                icon: Heart,
                title: "Style Confidence",
                description: "Feel confident knowing your outfits are curated just for you",
              },
            ].map((feature, i) => (
              <div
                key={i}
                className="bg-white p-8 rounded-xl border border-gray-200 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 animate-fade-in"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <feature.icon className="w-12 h-12 mb-4" style={{ color: "#8B7355" }} />
                <h3 className="text-xl font-bold text-black mb-3">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Collections */}
      <section className="py-20">
        <div className="container">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-4xl font-bold text-black mb-2">Featured Collections</h2>
              <p className="text-gray-600">Explore our latest and most popular items</p>
            </div>
            <Link href="/women">
              <a className="flex items-center gap-2 text-black font-semibold hover:gap-3 transition-all">
                View All <ChevronRight className="w-5 h-5" />
              </a>
            </Link>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Men's Collection */}
            <Link href="/men">
              <a className="group relative overflow-hidden rounded-2xl h-80 bg-gradient-to-br from-gray-900 to-gray-800 hover:shadow-2xl transition-all duration-300">
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/50 transition-all duration-300" />
                <div className="absolute inset-0 flex flex-col justify-end p-8">
                  <h3 className="text-4xl font-bold text-white mb-2">Men's Collection</h3>
                  <p className="text-gray-200 mb-4">Discover timeless styles for every occasion</p>
                  <div className="flex items-center gap-2 text-white font-semibold group-hover:gap-3 transition-all">
                    Shop Now <ChevronRight className="w-5 h-5" />
                  </div>
                </div>
              </a>
            </Link>

            {/* Women's Collection */}
            <Link href="/women">
              <a className="group relative overflow-hidden rounded-2xl h-80 bg-gradient-to-br from-amber-900 to-amber-800 hover:shadow-2xl transition-all duration-300">
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/50 transition-all duration-300" />
                <div className="absolute inset-0 flex flex-col justify-end p-8">
                  <h3 className="text-4xl font-bold text-white mb-2">Women's Collection</h3>
                  <p className="text-gray-200 mb-4">Express your unique style with our curated selection</p>
                  <div className="flex items-center gap-2 text-white font-semibold group-hover:gap-3 transition-all">
                    Shop Now <ChevronRight className="w-5 h-5" />
                  </div>
                </div>
              </a>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-gray-900 to-gray-800">
        <div className="container text-center">
          <h2 className="text-4xl font-bold text-white mb-6">Ready to Find Your Perfect Style?</h2>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Let our AI assistant help you discover outfits that match your unique style, body type, and budget.
          </p>
          <Link href="/ai-chat">
            <a className="btn-primary px-8 py-4 text-lg font-semibold inline-flex items-center gap-2 hover:shadow-xl transition-all duration-300 hover:-translate-y-1" style={{ backgroundColor: "#D4A574" }}>
              <Sparkles className="w-5 h-5" />
              Start Your Style Journey
            </a>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black text-white py-12">
        <div className="container">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <ShoppingBag className="w-6 h-6" style={{ color: "#D4A574" }} />
                <span className="font-bold text-lg">StyleAI</span>
              </div>
              <p className="text-gray-400">Your AI-powered fashion companion</p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Shop</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="/men"><a className="hover:text-white transition">Men</a></Link></li>
                <li><Link href="/women"><a className="hover:text-white transition">Women</a></Link></li>
                <li><Link href="/ai-chat"><a className="hover:text-white transition">AI Stylist</a></Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition">About</a></li>
                <li><a href="#" className="hover:text-white transition">Contact</a></li>
                <li><a href="#" className="hover:text-white transition">Blog</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition">Privacy</a></li>
                <li><a href="#" className="hover:text-white transition">Terms</a></li>
                <li><a href="#" className="hover:text-white transition">Cookies</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-gray-400">
            <p>&copy; 2026 StyleAI. All rights reserved. | Powered by AI Fashion Technology</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
