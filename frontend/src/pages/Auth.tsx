import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { ShoppingBag, Loader2 } from "lucide-react";

export default function Auth() {
  const [, setLocation] = useLocation();
  const { user, isAuthenticated, loading } = useAuth();

  useEffect(() => {
    if (!loading && isAuthenticated && user) {
      // Redirect to profile or home after successful login
      setLocation("/profile");
    }
  }, [isAuthenticated, loading, user, setLocation]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-red-500 mx-auto mb-4" />
          <p className="text-gray-600">Authenticating...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black to-gray-900 flex items-center justify-center">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-lg shadow-xl p-8">
          <div className="flex items-center justify-center gap-2 mb-8">
            <ShoppingBag className="w-8 h-8 text-red-500" />
            <h1 className="text-2xl font-bold text-black">StyleAI</h1>
          </div>

          <h2 className="text-3xl font-bold text-black text-center mb-2">Welcome</h2>
          <p className="text-gray-600 text-center mb-8">Sign in to access your account and shop with AI recommendations</p>

          <a
            href={getLoginUrl()}
            className="w-full bg-red-500 hover:bg-red-600 text-white font-semibold py-3 px-4 rounded-lg transition flex items-center justify-center gap-2 mb-4"
          >
            <ShoppingBag className="w-5 h-5" />
            Sign In with Manus
          </a>

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">or</span>
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-6 mb-6">
            <h3 className="font-semibold text-black mb-3">New to StyleAI?</h3>
            <p className="text-sm text-gray-600 mb-4">Create an account to start shopping and get personalized AI style recommendations.</p>
            <a
              href={getLoginUrl()}
              className="w-full border-2 border-red-500 text-red-500 hover:bg-red-50 font-semibold py-2 px-4 rounded-lg transition text-center"
            >
              Create Account
            </a>
          </div>

          <div className="text-center text-sm text-gray-600">
            <p>By signing in, you agree to our</p>
            <div className="flex justify-center gap-2 mt-2">
              <a href="#" className="text-red-500 hover:text-red-600">Terms of Service</a>
              <span>•</span>
              <a href="#" className="text-red-500 hover:text-red-600">Privacy Policy</a>
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center text-white">
            <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-xl font-bold">✓</span>
            </div>
            <h3 className="font-semibold mb-1">AI Stylist</h3>
            <p className="text-sm text-gray-400">Get personalized recommendations</p>
          </div>
          <div className="text-center text-white">
            <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-xl font-bold">✓</span>
            </div>
            <h3 className="font-semibold mb-1">Easy Checkout</h3>
            <p className="text-sm text-gray-400">Fast and secure payments</p>
          </div>
          <div className="text-center text-white">
            <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-xl font-bold">✓</span>
            </div>
            <h3 className="font-semibold mb-1">Track Orders</h3>
            <p className="text-sm text-gray-400">Monitor your purchases</p>
          </div>
        </div>
      </div>
    </div>
  );
}
