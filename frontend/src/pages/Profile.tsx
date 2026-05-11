import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { LogOut, ChevronLeft, Loader2, User, Mail, Calendar, Package, Heart } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import Navbar from "@/components/Navbar";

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

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-accent" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container pt-40 text-center">
          <User className="w-16 h-16 text-foreground/10 mx-auto mb-8" strokeWidth={1} />
          <h2 className="font-serif text-3xl mb-4">Account Access</h2>
          <p className="font-sans font-light text-foreground/60 mb-12 max-w-sm mx-auto">
            Please sign in to view your order history and manage your personal details.
          </p>
          <a href={getLoginUrl()} className="btn-ghost inline-block px-12">
            Sign In
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <header className="pt-32 pb-12 border-b border-foreground/5 mb-12">
        <div className="container">
          <div className="flex items-center gap-4 mb-6">
            <Link href="/" className="flex items-center gap-2 small-caps text-foreground/40 hover:text-foreground transition">
              <ChevronLeft className="w-4 h-4" />
              Home
            </Link>
          </div>
          <h1 className="font-serif text-5xl md:text-6xl mb-4">My Account</h1>
          <p className="small-caps text-accent">Personal Profile & Orders</p>
        </div>
      </header>

      <div className="container pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
          {/* Sidebar */}
          <aside className="lg:col-span-1 space-y-12">
            <div className="p-10 bg-foreground/[0.02] border border-foreground/5">
              <div className="flex items-center gap-6 mb-10">
                <div className="w-20 h-20 bg-accent text-background rounded-full flex items-center justify-center font-serif text-3xl">
                  {user?.name?.charAt(0).toUpperCase() || "U"}
                </div>
                <div>
                  <h2 className="font-serif text-2xl">{user?.name || "Member"}</h2>
                  <p className="small-caps text-[10px] text-foreground/40 mt-1">Aura Collective</p>
                </div>
              </div>

              <div className="space-y-6 pb-10 border-b border-foreground/5">
                <div className="flex items-center gap-4 text-sm font-light text-foreground/60">
                  <Mail className="w-4 h-4" />
                  <span>{user?.email}</span>
                </div>
                <div className="flex items-center gap-4 text-sm font-light text-foreground/60">
                  <Calendar className="w-4 h-4" />
                  <span>Joined {new Date(user?.createdAt || Date.now()).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
                </div>
              </div>

              <div className="pt-10">
                <button
                  onClick={handleLogout}
                  className="small-caps text-foreground/40 hover:text-foreground flex items-center gap-2 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="lg:col-span-2 space-y-24">
            {/* Orders */}
            <section>
              <h2 className="font-serif text-3xl mb-12">Recent Orders</h2>
              {ordersLoading ? (
                <div className="py-12"><Loader2 className="w-6 h-6 animate-spin text-accent" /></div>
              ) : orders.length === 0 ? (
                <div className="py-12 border-t border-foreground/5 opacity-40">
                  <p className="small-caps">No orders yet</p>
                </div>
              ) : (
                <div className="space-y-8">
                  {orders.map((order: any) => (
                    <div key={order.id} className="py-8 border-t border-foreground/5 flex flex-col md:flex-row justify-between gap-6">
                      <div>
                        <p className="small-caps text-[10px] text-foreground/40 mb-2">Order #{order.id}</p>
                        <p className="font-sans font-light text-sm mb-4">
                          {new Date(order.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
                        </p>
                        <span className="small-caps text-[10px] bg-foreground/5 px-3 py-1">{order.status}</span>
                      </div>
                      <div className="md:text-right">
                        <p className="font-serif text-2xl mb-4">${order.totalPrice}</p>
                        <Link href={`/invoice/${order.id}`} className="small-caps border-b border-foreground/20 hover:border-foreground transition-all pb-1">View Details</Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Favorites */}
            <section>
              <h2 className="font-serif text-3xl mb-12">Wishlist</h2>
              {favoritesLoading ? (
                <div className="py-12"><Loader2 className="w-6 h-6 animate-spin text-accent" /></div>
              ) : favorites.length === 0 ? (
                <div className="py-12 border-t border-foreground/5 opacity-40">
                  <p className="small-caps">Your wishlist is empty</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-x-8 gap-y-12">
                  {favorites.map((favorite: any) => (
                    <Link key={favorite.id} href={`/product/${favorite.productId}`} className="product-card-luxury group">
                      <div className="product-image-container aspect-[4/5]">
                        <img src={favorite.product?.imageUrl} alt={favorite.product?.name} />
                        <div className="add-to-cart-overlay">View Product</div>
                      </div>
                      <div>
                        <h3 className="font-serif text-lg mb-1">{favorite.product?.name}</h3>
                        <p className="font-sans font-light text-sm text-foreground/60">${favorite.product?.price}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </main>
        </div>
      </div>
    </div>
  );
}
