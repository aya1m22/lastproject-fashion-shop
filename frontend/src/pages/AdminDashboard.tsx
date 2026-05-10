import { useMemo, useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Edit2, Loader2, Package, Plus, ShoppingBag, TrendingUp, Users, X } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";

type AdminTab = "overview" | "orders" | "products" | "users";

const SHOE_SIZES = ["6", "7", "8", "9", "10", "11", "12"];

const parseColorStock = (value: string): Record<string, number> => {
  const entries = value
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

  const result: Record<string, number> = {};
  for (const entry of entries) {
    const [rawColor, rawCount] = entry.split(":").map((item) => item?.trim());
    if (!rawColor || rawCount === undefined) continue;
    const parsed = Number.parseInt(rawCount, 10);
    if (!Number.isFinite(parsed) || parsed < 0) continue;
    result[rawColor] = parsed;
  }
  return result;
};

const formatColorStock = (colorStock: any) => {
  if (!colorStock || typeof colorStock !== "object" || Array.isArray(colorStock)) return "";
  return Object.entries(colorStock)
    .map(([color, count]) => `${color}:${count}`)
    .join(", ");
};

export default function AdminDashboard() {
  const { user, isAuthenticated } = useAuth();
  const utils = trpc.useUtils();
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [sizesInput, setSizesInput] = useState("");
  const [colorStockInput, setColorStockInput] = useState("");
  const [priceInput, setPriceInput] = useState("");

  const { data: orders = [], isLoading: ordersLoading } = trpc.orders.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const { data: products = [], isLoading: productsLoading } = trpc.products.list.useQuery(
    { limit: 300 },
    { enabled: isAuthenticated },
  );

  const updateInventoryMutation = trpc.products.updateInventory.useMutation({
    onSuccess: async () => {
      await utils.products.list.invalidate();
      setEditingProduct(null);
    },
  });

  const isAdmin = user?.role === "admin";

  const totalRevenue = useMemo(
    () => orders.reduce((sum: number, order: any) => sum + Number.parseFloat(String(order.totalPrice || 0)), 0),
    [orders],
  );
  const totalOrders = orders.length;
  const totalProducts = products.length;

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-600 mb-4">Please log in to access the admin dashboard</p>
          <Link href="/" className="btn-primary" style={{ backgroundColor: "#8B7355" }}>
            Go Home
          </Link>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-600 mb-4">You do not have permission to access this page.</p>
          <Link href="/" className="btn-primary" style={{ backgroundColor: "#8B7355" }}>
            Go Home
          </Link>
        </div>
      </div>
    );
  }

  const startEdit = (product: any) => {
    setEditingProduct(product);
    setSizesInput(Array.isArray(product.sizes) ? product.sizes.join(", ") : "");
    setColorStockInput(formatColorStock(product.colorStock));
    setPriceInput(String(product.price ?? ""));
  };

  const saveEdit = async () => {
    if (!editingProduct) return;
    const parsedColorStock = parseColorStock(colorStockInput);
    const isShoes = editingProduct.subcategory === "shoes";
    let nextSizes = sizesInput
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    if (isShoes) {
      nextSizes = nextSizes.filter((size) => SHOE_SIZES.includes(size));
      if (nextSizes.length === 0) nextSizes = [...SHOE_SIZES];
    }

    await updateInventoryMutation.mutateAsync({
      productId: editingProduct.id,
      sizes: nextSizes,
      colorStock: parsedColorStock,
      price: priceInput,
      subcategory: editingProduct.subcategory,
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="border-b border-gray-200 sticky top-0 bg-white z-50 shadow-sm">
        <div className="container flex items-center justify-between h-16">
          <Link href="/" className="text-2xl font-bold text-black flex items-center gap-2">
            <ShoppingBag className="w-8 h-8" style={{ color: "#8B7355" }} />
            StyleAI Admin
          </Link>
          <Link href="/" className="text-gray-700 hover:text-black font-medium">Back to Store</Link>
        </div>
      </nav>

      <div className="bg-gradient-to-r from-gray-900 to-gray-800 py-12">
        <div className="container">
          <h1 className="text-4xl font-bold text-white mb-2">Admin Dashboard</h1>
          <p className="text-gray-300">Manage products, inventory quantities, and sizes</p>
        </div>
      </div>

      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <div className="bg-white rounded-lg p-6 border border-gray-200">
            <p className="text-gray-600 text-sm font-medium mb-1">Total Revenue</p>
            <p className="text-3xl font-bold text-black">${totalRevenue.toFixed(2)}</p>
          </div>
          <div className="bg-white rounded-lg p-6 border border-gray-200">
            <p className="text-gray-600 text-sm font-medium mb-1">Total Orders</p>
            <p className="text-3xl font-bold text-black">{totalOrders}</p>
          </div>
          <div className="bg-white rounded-lg p-6 border border-gray-200">
            <p className="text-gray-600 text-sm font-medium mb-1">Total Products</p>
            <p className="text-3xl font-bold text-black">{totalProducts}</p>
          </div>
          <div className="bg-white rounded-lg p-6 border border-gray-200">
            <p className="text-gray-600 text-sm font-medium mb-1">Avg Order Value</p>
            <p className="text-3xl font-bold text-black">${totalOrders > 0 ? (totalRevenue / totalOrders).toFixed(2) : "0.00"}</p>
          </div>
        </div>

        <div className="flex gap-4 mb-8 border-b border-gray-200">
          {(["overview", "orders", "products", "users"] as AdminTab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 font-medium transition border-b-2 ${
                activeTab === tab ? "border-black text-black" : "border-transparent text-gray-600 hover:text-black"
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          {activeTab === "overview" && (
            <div>
              <h2 className="text-2xl font-bold text-black mb-6">Overview</h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="p-6 rounded-lg" style={{ backgroundColor: "#F5F3F0" }}>
                  <h3 className="font-semibold text-black mb-4">Inventory Health</h3>
                  <ul className="space-y-2 text-gray-700 text-sm">
                    <li>Products with stock under 5: {products.filter((product: any) => Number(product.stock || 0) < 5).length}</li>
                    <li>Men products: {products.filter((product: any) => product.category === "men").length}</li>
                    <li>Women products: {products.filter((product: any) => product.category === "women").length}</li>
                    <li>Accessory products: {products.filter((product: any) => product.subcategory === "accessories").length}</li>
                  </ul>
                </div>
                <div className="p-6 rounded-lg" style={{ backgroundColor: "#F5F3F0" }}>
                  <h3 className="font-semibold text-black mb-4">Guidance</h3>
                  <ul className="space-y-2 text-sm text-gray-700">
                    <li>Use `Color:Quantity` format (example: Black:3, White:2).</li>
                    <li>Shoes accept only logical sizes 6-12.</li>
                    <li>When a color reaches zero, product color button turns red on product page.</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {activeTab === "orders" && (
            <div>
              <h2 className="text-2xl font-bold text-black mb-6">Recent Orders</h2>
              {ordersLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin" style={{ color: "#8B7355" }} />
                </div>
              ) : orders.length === 0 ? (
                <p className="text-gray-600">No orders yet.</p>
              ) : (
                <div className="space-y-4">
                  {orders.map((order: any) => (
                    <div key={order.id} className="border border-gray-200 rounded-lg p-4">
                      <p className="font-semibold text-black">Order #{order.id}</p>
                      <p className="text-sm text-gray-600">Total: ${order.totalPrice}</p>
                      <p className="text-sm text-gray-600">Status: {order.status}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "products" && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-black">Product Inventory</h2>
                <button className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-white" style={{ backgroundColor: "#8B7355" }}>
                  <Plus className="w-4 h-4" />
                  Add Product
                </button>
              </div>

              {productsLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin" style={{ color: "#8B7355" }} />
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {products.map((product: any) => (
                    <div key={product.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="w-full h-40 bg-gray-100 rounded-lg mb-4 overflow-hidden">
                        <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                      </div>
                      <p className="text-xs uppercase tracking-wide text-gray-500">{product.category} / {product.subcategory}</p>
                      <h3 className="font-semibold text-black mb-2 line-clamp-2">{product.name}</h3>
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <p className="text-sm text-gray-600">Price</p>
                          <p className="font-bold text-black">${product.price}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-600">Stock</p>
                          <p className="font-bold text-black">{product.stock}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => startEdit(product)}
                        className="w-full flex items-center justify-center gap-2 py-2 rounded-lg font-medium"
                        style={{ backgroundColor: "#F5F3F0", color: "#8B7355" }}
                      >
                        <Edit2 className="w-4 h-4" />
                        Edit Inventory
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "users" && (
            <div className="text-center py-12">
              <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-black mb-2">User Management</h2>
              <p className="text-gray-600">User analytics and permission tools can be added next.</p>
            </div>
          )}
        </div>
      </div>

      {editingProduct && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-xl w-full max-w-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-black">Edit Inventory</h3>
              <button onClick={() => setEditingProduct(null)} className="p-2 rounded-lg hover:bg-gray-100">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-gray-600 mb-4">{editingProduct.name}</p>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-black mb-2">Price</label>
                <input
                  value={priceInput}
                  onChange={(event) => setPriceInput(event.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Sizes {editingProduct.subcategory === "shoes" ? "(shoe sizes only: 6-12)" : "(comma separated)"}
                </label>
                <input
                  value={sizesInput}
                  onChange={(event) => setSizesInput(event.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder={editingProduct.subcategory === "shoes" ? "6, 7, 8, 9, 10, 11, 12" : "S, M, L, XL"}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-black mb-2">Color Stock (`Color:Quantity`)</label>
                <textarea
                  value={colorStockInput}
                  onChange={(event) => setColorStockInput(event.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg min-h-24"
                  placeholder="Black:3, White:2, Navy:5"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setEditingProduct(null)}
                className="flex-1 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={saveEdit}
                disabled={updateInventoryMutation.isPending}
                className="flex-1 py-2 rounded-lg text-white disabled:opacity-60"
                style={{ backgroundColor: "#8B7355" }}
              >
                {updateInventoryMutation.isPending ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
