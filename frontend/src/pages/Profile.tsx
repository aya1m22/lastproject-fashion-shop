import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { ShoppingBag, LogOut, ChevronLeft, Loader2, User, Mail, Calendar, Download, Package, CheckCircle } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";

export default function Profile() {
  const { user, isAuthenticated, logout, loading } = useAuth();
  const { data: orders = [], isLoading: ordersLoading } = trpc.orders.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const { data: favorites = [], isLoading: favoritesLoading } = trpc.favorites.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const logoutMutation = trpc.auth.logout.useMutation();

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
      await logout();
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const handleDownloadInvoice = (orderId: number) => {
    alert(`📄 Invoice for Order #${orderId} downloaded successfully!`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: "#8B7355" }} />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-white">
        <nav className="border-b border-gray-200 sticky top-0 bg-white z-50">
          <div className="container flex items-center justify-between h-16">
            <Link href="/">
              <a className="text-2xl font-bold text-black flex items-center gap-2">
                <ShoppingBag className="w-8 h-8" style={{ color: "#8B7355" }} />
                StyleAI
              </a>
            </Link>
          </div>
        </nav>
        <div className="container py-12 text-center">
          <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-black mb-2">Sign In to Your Account</h2>
          <p className="text-gray-600 mb-6">View your orders, manage your profile, and track your purchases</p>
          <a href={getLoginUrl()} className="btn-primary inline-block" style={{ backgroundColor: "#8B7355" }}>
            Sign In
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="border-b border-gray-200 sticky top-0 bg-white z-50">
        <div className="container flex items-center justify-between h-16">
          <Link href="/">
            <a className="text-2xl font-bold text-black flex items-center gap-2">
              <ShoppingBag className="w-8 h-8" style={{ color: "#8B7355" }} />
              StyleAI
            </a>
          </Link>
          <div className="hidden md:flex items-center gap-8">
            <Link href="/men">
              <a className="text-gray-700 hover:text-black font-medium">Men</a>
            </Link>
            <Link href="/women">
              <a className="text-gray-700 hover:text-black font-medium">Women</a>
            </Link>
            <Link href="/ai-chat">
              <a className="text-gray-700 hover:text-black font-medium">Quick Help</a>
            </Link>
            <Link href="/cart">
              <a className="text-gray-700 hover:text-black font-medium">Cart</a>
            </Link>
          </div>
        </div>
      </nav>

      {/* Header */}
      <div className="bg-gradient-to-r from-gray-900 to-gray-800 py-12">
        <div className="container">
          <div className="flex items-center gap-4 mb-6">
            <Link href="/">
              <a className="flex items-center gap-2 text-gray-300 hover:text-white transition">
                <ChevronLeft className="w-4 h-4" />
                Back
              </a>
            </Link>
          </div>
          <h1 className="text-4xl font-bold text-white">My Account</h1>
        </div>
      </div>

      {/* Profile Content */}
      <div className="container py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white border border-gray-200 rounded-lg p-6 sticky top-20 shadow-sm">
              <div className="flex items-center gap-4 mb-6">
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center text-white font-bold text-xl"
                  style={{ backgroundColor: "#8B7355" }}
                >
                  {user?.name?.charAt(0).toUpperCase() || "U"}
                </div>
                <div>
                  <h2 className="font-bold text-black">{user?.name || "User"}</h2>
                  <p className="text-sm text-gray-600">{user?.email}</p>
                </div>
              </div>

              <div className="space-y-3 mb-6 pb-6 border-b border-gray-200">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Mail className="w-4 h-4" style={{ color: "#8B7355" }} />
                  <span>{user?.email}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Calendar className="w-4 h-4" style={{ color: "#8B7355" }} />
                  <span>Member since {new Date(user?.createdAt || Date.now()).getFullYear()}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Package className="w-4 h-4" style={{ color: "#8B7355" }} />
                  <span>{orders.length} order{orders.length !== 1 ? "s" : ""}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <span className="w-4 h-4 inline-block text-center" style={{ color: "#8B7355" }}>♥</span>
                  <span>{favorites.length} favorite{favorites.length !== 1 ? "s" : ""}</span>
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 font-medium py-2 border-2 rounded-lg transition-all duration-300 hover:shadow-md"
                style={{ borderColor: "#8B7355", color: "#8B7355" }}
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2">
            <div>
              <h2 className="text-2xl font-bold text-black mb-6">Order History</h2>

              {ordersLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin" style={{ color: "#8B7355" }} />
                </div>
              ) : orders.length === 0 ? (
                <div className="bg-gray-50 rounded-lg p-12 text-center animate-fade-in">
                  <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-black mb-2">No Orders Yet</h3>
                  <p className="text-gray-600 mb-6">You haven't placed any orders yet. Start shopping to see your orders here.</p>
                  <Link href="/women">
                    <a className="btn-primary inline-block" style={{ backgroundColor: "#8B7355" }}>
                      Start Shopping
                    </a>
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((order: any, idx: number) => (
                    <div
                      key={order.id}
                      className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-all duration-300 animate-fade-in"
                      style={{ animationDelay: `${idx * 50}ms` }}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="font-semibold text-black">Order #{order.id}</h3>
                          <p className="text-sm text-gray-600">
                            {new Date(order.createdAt).toLocaleDateString("en-US", {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            })}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-black">${order.totalPrice}</p>
                          <span
                            className={`text-xs font-semibold px-3 py-1 rounded-full inline-block mt-1 ${
                              order.status === "delivered"
                                ? "bg-green-100 text-green-700"
                                : order.status === "shipped"
                                ? "bg-blue-100 text-blue-700"
                                : order.status === "confirmed"
                                ? "bg-yellow-100 text-yellow-700"
                                : "bg-gray-100 text-gray-700"
                            }`}
                          >
                            {order.status === "delivered" && <CheckCircle className="w-3 h-3 inline mr-1" />}
                            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                          </span>
                        </div>
                      </div>

                      {order.shippingAddress && (
                        <div className="text-sm text-gray-600 mb-4 pb-4 border-t border-gray-200 pt-4">
                          <p className="font-medium text-black mb-1">Shipping Address</p>
                          <p>{order.shippingAddress}</p>
                        </div>
                      )}

                      <div className="flex gap-3">
                        <button className="flex items-center gap-2 text-sm font-medium transition-all duration-300 hover:gap-3" style={{ color: "#8B7355" }}>
                          View Details →
                        </button>
                        <button
                          onClick={() => handleDownloadInvoice(order.id)}
                          className="flex items-center gap-2 text-sm font-medium transition-all duration-300 hover:gap-3 ml-auto"
                          style={{ color: "#6B9BD1" }}
                        >
                          <Download className="w-4 h-4" />
                          Invoice
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-12 pt-12 border-t border-gray-200">
              <h2 className="text-2xl font-bold text-black mb-6">My Favorites</h2>
              {favoritesLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-8 h-8 animate-spin" style={{ color: "#8B7355" }} />
                </div>
              ) : favorites.length === 0 ? (
                <div className="bg-gray-50 rounded-lg p-8 text-center">
                  <p className="text-gray-600">No favorites yet. Tap the heart icon on any product.</p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  {favorites.map((favorite: any) => (
                    <Link key={favorite.id} href={`/product/${favorite.productId}`}>
                      <a className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition flex gap-4 items-center">
                        {favorite.product?.imageUrl ? (
                          <img
                            src={favorite.product.imageUrl}
                            alt={favorite.product?.name}
                            className="w-20 h-20 object-cover rounded-md"
                          />
                        ) : (
                          <div className="w-20 h-20 bg-gray-100 rounded-md" />
                        )}
                        <div className="flex-1">
                          <p className="text-xs uppercase tracking-wide text-gray-500">{favorite.product?.subcategory}</p>
                          <h3 className="font-semibold text-black line-clamp-1">{favorite.product?.name}</h3>
                          <p className="text-sm text-gray-600">${favorite.product?.price}</p>
                        </div>
                      </a>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Account Settings */}
            <div className="mt-12 pt-12 border-t border-gray-200">
              <h2 className="text-2xl font-bold text-black mb-6">Account Settings</h2>
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-4 border-b border-gray-200">
                    <div>
                      <h3 className="font-semibold text-black">Email Address</h3>
                      <p className="text-sm text-gray-600">{user?.email}</p>
                    </div>
                    <button className="font-medium text-sm transition-all duration-300 hover:gap-2" style={{ color: "#8B7355" }}>
                      Change
                    </button>
                  </div>

                  <div className="flex items-center justify-between pb-4 border-b border-gray-200">
                    <div>
                      <h3 className="font-semibold text-black">Password</h3>
                      <p className="text-sm text-gray-600">••••••••</p>
                    </div>
                    <button className="font-medium text-sm transition-all duration-300 hover:gap-2" style={{ color: "#8B7355" }}>
                      Change
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-black">Notifications</h3>
                      <p className="text-sm text-gray-600">Manage email preferences</p>
                    </div>
                    <button className="font-medium text-sm transition-all duration-300 hover:gap-2" style={{ color: "#8B7355" }}>
                      Manage
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
