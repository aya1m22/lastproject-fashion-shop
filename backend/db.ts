import { and, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  aiRecommendations,
  cartItems,
  favorites,
  orders,
  products,
  users,
} from "../drizzle/schema";
import { initialCatalog, type CatalogProduct } from "./catalog";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

type MemoryCartItem = {
  id: number;
  userId: number;
  productId: number;
  quantity: number;
  size?: string;
  color?: string;
  createdAt: Date;
  updatedAt: Date;
};

type MemoryFavorite = {
  id: number;
  userId: number;
  productId: number;
  createdAt: Date;
};

const memoryCatalog: CatalogProduct[] = initialCatalog.map((item) => ({
  ...item,
  colors: [...item.colors],
  sizes: [...item.sizes],
  styleTags: [...item.styleTags],
  skinToneMatch: [...item.skinToneMatch],
  bodyShapeMatch: [...item.bodyShapeMatch],
  colorStock: { ...item.colorStock },
}));

let memoryCartId = 1;
let memoryFavoriteId = 1;
const memoryCart: MemoryCartItem[] = [];
const memoryFavorites: MemoryFavorite[] = [];

const asStringArray = (value: unknown): string[] =>
  Array.isArray(value) ? value.map((item) => String(item)) : [];

const asNumber = (value: unknown): number => {
  if (typeof value === "number") return value;
  if (typeof value === "string") return Number.parseFloat(value);
  return 0;
};

const asColorStock = (value: unknown): Record<string, number> => {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const entries = Object.entries(value as Record<string, unknown>);
  return entries.reduce<Record<string, number>>((acc, [color, count]) => {
    acc[color] = Math.max(0, asNumber(count));
    return acc;
  }, {});
};

const normalizeProduct = (product: any) => {
  const colors = asStringArray(product.colors);
  const colorStock = asColorStock(product.colorStock);
  const hasColorStock = Object.keys(colorStock).length > 0;

  if (!hasColorStock && colors.length > 0) {
    const stockPerColor = Math.max(0, Math.floor(asNumber(product.stock) / colors.length));
    for (const color of colors) {
      colorStock[color] = stockPerColor;
    }
  }

  const stockFromColors = Object.values(colorStock).reduce((sum, val) => sum + val, 0);
  const normalizedStock = hasColorStock ? stockFromColors : asNumber(product.stock);

  return {
    ...product,
    price: String(product.price),
    stock: normalizedStock,
    subcategory: product.subcategory || "general",
    images: asStringArray(product.images),
    sizes: asStringArray(product.sizes),
    colors,
    colorStock,
    styleTags: asStringArray(product.styleTags),
    skinToneMatch: asStringArray(product.skinToneMatch),
    bodyShapeMatch: asStringArray(product.bodyShapeMatch),
  };
};

const cloneCatalogProduct = (product: CatalogProduct) => ({
  ...product,
  colors: [...product.colors],
  sizes: [...product.sizes],
  styleTags: [...product.styleTags],
  skinToneMatch: [...product.skinToneMatch],
  bodyShapeMatch: [...product.bodyShapeMatch],
  colorStock: { ...product.colorStock },
});

const getMemoryProduct = (id: number) => memoryCatalog.find((item) => item.id === id);

const filterMemoryProducts = (category?: string, subcategory?: string) =>
  memoryCatalog.filter((item) => {
    const categoryMatch = category ? item.category === category : true;
    const subcategoryMatch = subcategory ? item.subcategory === subcategory : true;
    return categoryMatch && subcategoryMatch;
  });

const validateStock = (
  currentColorStock: Record<string, number>,
  color: string,
  quantity: number,
): { ok: boolean; updated: Record<string, number>; updatedStock: number } => {
  const available = currentColorStock[color] ?? 0;
  if (available < quantity) {
    return {
      ok: false,
      updated: currentColorStock,
      updatedStock: Object.values(currentColorStock).reduce((sum: number, c: number) => sum + c, 0),
    };
  }

  const updated = {
    ...currentColorStock,
    [color]: available - quantity,
  };
  return {
    ok: true,
    updated,
    updatedStock: Object.values(updated).reduce((sum: number, c: number) => sum + c, 0),
  };
};

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Product queries
export async function getProducts(category?: string, limit = 20, offset = 0, subcategory?: string) {
  const db = await getDb();
  if (db) {
    let query: any = db.select().from(products);
    if (category && subcategory) {
      query = query.where(and(eq(products.category, category as any), eq(products.subcategory, subcategory)));
    } else if (category) {
      query = query.where(eq(products.category, category as any));
    } else if (subcategory) {
      query = query.where(eq(products.subcategory, subcategory));
    }

    const dbProducts = await query.limit(limit).offset(offset);
    if (dbProducts.length > 0) {
      return dbProducts.map(normalizeProduct);
    }
  }

  const filtered = filterMemoryProducts(category, subcategory);
  return filtered.slice(offset, offset + limit).map(cloneCatalogProduct);
}

export async function getProductById(id: number) {
  const db = await getDb();
  if (db) {
    const result = await db.select().from(products).where(eq(products.id, id)).limit(1);
    if (result.length > 0) return normalizeProduct(result[0]);
  }

  const memoryProduct = getMemoryProduct(id);
  return memoryProduct ? cloneCatalogProduct(memoryProduct) : undefined;
}

export async function searchProducts(_query: string, limit = 20) {
  return getProducts(undefined, limit, 0);
}

export async function updateProductInventory(
  productId: number,
  payload: { sizes?: string[]; colorStock?: Record<string, number>; price?: string; subcategory?: string },
) {
  const db = await getDb();
  const existing = await getProductById(productId);
  if (!existing) return null;

  const nextColorStock: Record<string, number> = payload.colorStock
    ? { ...payload.colorStock }
    : asColorStock(existing.colorStock);
  const nextStock: number = Object.values(nextColorStock).reduce(
    (sum: number, count: number) => sum + count,
    0,
  );
  const nextColors = Object.keys(nextColorStock);
  const nextSizes = payload.sizes ?? existing.sizes ?? [];

  if (db) {
    await db
      .update(products)
      .set({
        sizes: nextSizes as any,
        colors: nextColors as any,
        colorStock: nextColorStock as any,
        stock: nextStock,
        subcategory: payload.subcategory ?? String(existing.subcategory || "general"),
        price: payload.price ?? String(existing.price),
      })
      .where(eq(products.id, productId));
    return getProductById(productId);
  }

  const memoryProduct = getMemoryProduct(productId);
  if (!memoryProduct) return null;
  memoryProduct.sizes = [...nextSizes];
  memoryProduct.colorStock = { ...nextColorStock };
  memoryProduct.colors = [...nextColors];
  memoryProduct.stock = Number(nextStock);
  if (payload.subcategory) memoryProduct.subcategory = payload.subcategory;
  if (payload.price) memoryProduct.price = payload.price;
  return cloneCatalogProduct(memoryProduct);
}

export async function reserveProductColorStock(productId: number, color: string, quantity: number) {
  const db = await getDb();
  const product = await getProductById(productId);
  if (!product) {
    return { ok: false as const, error: "Product not found" };
  }

  const colorStock = asColorStock(product.colorStock);
  if (!colorStock[color]) {
    return { ok: false as const, error: `Color ${color} is unavailable` };
  }

  const validation = validateStock(colorStock, color, quantity);
  if (!validation.ok) {
    return { ok: false as const, error: `Only ${colorStock[color] ?? 0} ${color} items available` };
  }

  if (db) {
    await db
      .update(products)
      .set({
        colorStock: validation.updated as any,
        colors: Object.keys(validation.updated) as any,
        stock: validation.updatedStock,
      })
      .where(eq(products.id, productId));
  } else {
    const memoryProduct = getMemoryProduct(productId);
    if (memoryProduct) {
      memoryProduct.colorStock = validation.updated;
      memoryProduct.colors = Object.keys(validation.updated);
      memoryProduct.stock = validation.updatedStock;
    }
  }

  return { ok: true as const };
}

// Cart queries
export async function getCartItems(userId: number) {
  const db = await getDb();
  if (db) {
    const rows = await db.select().from(cartItems).where(eq(cartItems.userId, userId));
    const enriched = await Promise.all(
      rows.map(async (item: any) => {
        const product = await getProductById(item.productId);
        return { ...item, product };
      }),
    );
    return enriched;
  }

  return memoryCart
    .filter((item) => item.userId === userId)
    .map((item) => ({
      ...item,
      product: getMemoryProduct(item.productId) ? cloneCatalogProduct(getMemoryProduct(item.productId)!) : null,
    }));
}

export async function addToCart(userId: number, productId: number, quantity: number, size?: string, color?: string) {
  const db = await getDb();
  if (db) {
    await db.insert(cartItems).values({ userId, productId, quantity, size, color });
    return { success: true };
  }

  memoryCart.push({
    id: memoryCartId++,
    userId,
    productId,
    quantity,
    size,
    color,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  return { success: true };
}

export async function updateCartItem(id: number, quantity: number) {
  const db = await getDb();
  if (db) {
    await db.update(cartItems).set({ quantity }).where(eq(cartItems.id, id));
    return { success: true };
  }

  const cartItem = memoryCart.find((item) => item.id === id);
  if (!cartItem) return null;
  cartItem.quantity = quantity;
  cartItem.updatedAt = new Date();
  return { success: true };
}

export async function removeFromCart(id: number) {
  const db = await getDb();
  if (db) {
    await db.delete(cartItems).where(eq(cartItems.id, id));
    return { success: true };
  }

  const idx = memoryCart.findIndex((item) => item.id === id);
  if (idx >= 0) memoryCart.splice(idx, 1);
  return { success: true };
}

// Order queries
export async function createOrder(userId: number, totalPrice: string, shippingAddress?: string) {
  const db = await getDb();
  if (db) {
    return db.insert(orders).values({ userId, totalPrice, shippingAddress });
  }
  return { success: true };
}

export async function getUserOrders(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(orders).where(eq(orders.userId, userId));
}

// AI Recommendations queries
export async function saveAIRecommendation(userId: number, analysisData: any, recommendedProducts: any) {
  const db = await getDb();
  if (!db) return null;
  return db.insert(aiRecommendations).values({ userId, analysisData, recommendedProducts });
}

export async function getUserAIRecommendations(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(aiRecommendations).where(eq(aiRecommendations.userId, userId));
}

// Favorites queries
export async function getFavoritesByUser(userId: number) {
  const db = await getDb();
  if (db) {
    const rows = await db.select().from(favorites).where(eq(favorites.userId, userId));
    const enriched = await Promise.all(
      rows.map(async (row: any) => ({
        ...row,
        product: await getProductById(row.productId),
      })),
    );
    return enriched;
  }

  return memoryFavorites
    .filter((row) => row.userId === userId)
    .map((row) => ({
      ...row,
      product: getMemoryProduct(row.productId) ? cloneCatalogProduct(getMemoryProduct(row.productId)!) : null,
    }));
}

export async function isFavorite(userId: number, productId: number) {
  const db = await getDb();
  if (db) {
    const rows = await db
      .select()
      .from(favorites)
      .where(and(eq(favorites.userId, userId), eq(favorites.productId, productId)))
      .limit(1);
    return rows.length > 0;
  }

  return memoryFavorites.some((row) => row.userId === userId && row.productId === productId);
}

export async function addFavorite(userId: number, productId: number) {
  const already = await isFavorite(userId, productId);
  if (already) return { success: true };

  const db = await getDb();
  if (db) {
    await db.insert(favorites).values({ userId, productId });
    return { success: true };
  }

  memoryFavorites.push({
    id: memoryFavoriteId++,
    userId,
    productId,
    createdAt: new Date(),
  });
  return { success: true };
}

export async function removeFavorite(userId: number, productId: number) {
  const db = await getDb();
  if (db) {
    await db.delete(favorites).where(and(eq(favorites.userId, userId), eq(favorites.productId, productId)));
    return { success: true };
  }

  const idx = memoryFavorites.findIndex((row) => row.userId === userId && row.productId === productId);
  if (idx >= 0) memoryFavorites.splice(idx, 1);
  return { success: true };
}
