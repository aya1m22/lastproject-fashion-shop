import { sendInvoiceEmail, sendPurchaseConfirmationEmail } from "./services/email";
import { createOrderToken } from "./services/verification";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { getDb } from "./db";
import { eq } from "drizzle-orm";
import { products, reviews, orders } from "../drizzle/schema";
import {
  addFavorite,
  addToCart,
  getCartItems,
  getFavoritesByUser,
  getProductById,
  getProducts,
  getUserAIRecommendations,
  isFavorite,
  removeFavorite,
  reserveProductColorStock,
  saveAIRecommendation,
  updateCartItem,
  updateProductInventory,
  removeFromCart,
} from "./db";
import { invokeLLM } from "./_core/llm";

const ensureAdmin = (role?: string | null) => {
  if (role !== "admin") throw new Error(NOT_ADMIN_ERR_MSG);
};

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  products: router({
    list: publicProcedure
      .input(
        z.object({
          category: z.string().optional(),
          subcategory: z.string().optional(),
          limit: z.number().default(60),
          offset: z.number().default(0),
        }),
      )
      .query(async ({ input }) => {
        return getProducts(input.category, input.limit, input.offset, input.subcategory);
      }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => getProductById(input.id)),

    updateInventory: protectedProcedure
      .input(
        z.object({
          productId: z.number(),
          sizes: z.array(z.string()).optional(),
          colorStock: z.record(z.string(), z.number().min(0)).optional(),
          price: z.string().optional(),
          subcategory: z.string().optional(),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        ensureAdmin(ctx.user.role);
        const updated = await updateProductInventory(input.productId, {
          sizes: input.sizes,
          colorStock: input.colorStock,
          price: input.price,
          subcategory: input.subcategory,
        });
        return { success: !!updated, product: updated };
      }),
  }),

  cart: router({
    addItem: protectedProcedure
      .input(
        z.object({
          productId: z.number(),
          quantity: z.number().min(1).default(1),
          size: z.string().optional(),
          color: z.string().optional(),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        const product = await getProductById(input.productId);
        if (!product) throw new Error("Product not found");
        if (!input.color) throw new Error("Please select a color");
        if (!input.size) throw new Error("Please select a size");

        const reserve = await reserveProductColorStock(input.productId, input.color, input.quantity);
        if (!reserve.ok) {
          throw new Error(reserve.error);
        }

        await addToCart(ctx.user.id, input.productId, input.quantity, input.size, input.color);
        return { success: true };
      }),

    add: protectedProcedure
      .input(
        z.object({
          productId: z.number(),
          quantity: z.number().min(1).default(1),
          size: z.string().optional(),
          color: z.string().optional(),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        const reserve = input.color
          ? await reserveProductColorStock(input.productId, input.color, input.quantity)
          : { ok: true as const };
        if (!reserve.ok) throw new Error(reserve.error);
        await addToCart(ctx.user.id, input.productId, input.quantity, input.size, input.color);
        return { success: true };
      }),

    getCart: protectedProcedure.query(async ({ ctx }) => getCartItems(ctx.user.id)),
    getItems: protectedProcedure.query(async ({ ctx }) => getCartItems(ctx.user.id)),

    updateItem: protectedProcedure
      .input(z.object({ cartItemId: z.number(), quantity: z.number().min(1) }))
      .mutation(async ({ input }) => {
        await updateCartItem(input.cartItemId, input.quantity);
        return { success: true };
      }),

    remove: protectedProcedure
      .input(z.object({ cartId: z.number() }))
      .mutation(async ({ input }) => {
        await removeFromCart(input.cartId);
        return { success: true };
      }),

    removeItem: protectedProcedure
      .input(z.object({ cartItemId: z.number() }))
      .mutation(async ({ input }) => {
        await removeFromCart(input.cartItemId);
        return { success: true };
      }),
  }),

  orders: router({
    create: protectedProcedure
      .input(
        z.object({
          items: z.array(z.object({ productId: z.number(), quantity: z.number() })),
          totalPrice: z.number(),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        const token = createOrderToken(ctx.user.id, input);
        const confirmUrl = `${ctx.req.protocol}://${ctx.req.get("host")}/api/auth/confirm-purchase?token=${token}`;
        
        await sendPurchaseConfirmationEmail(ctx.user.email || "customer@example.com", confirmUrl, {
          total: input.totalPrice
        });

        return { success: true, needsConfirmation: true };
      }),

    getOrders: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) return [];
      
      if (ctx.user.role === "admin") {
        return db.select().from(orders);
      }
      return db.select().from(orders).where(eq(orders.userId, ctx.user.id));
    }),

    list: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) return [];

      if (ctx.user.role === "admin") {
        return db.select().from(orders);
      }
      return db.select().from(orders).where(eq(orders.userId, ctx.user.id));
    }),
  }),

  favorites: router({
    list: protectedProcedure.query(async ({ ctx }) => getFavoritesByUser(ctx.user.id)),

    isFavorite: protectedProcedure
      .input(z.object({ productId: z.number() }))
      .query(async ({ ctx, input }) => ({ isFavorite: await isFavorite(ctx.user.id, input.productId) })),

    toggle: protectedProcedure
      .input(z.object({ productId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const currentlyFavorite = await isFavorite(ctx.user.id, input.productId);
        if (currentlyFavorite) {
          await removeFavorite(ctx.user.id, input.productId);
          return { success: true, isFavorite: false };
        }
        await addFavorite(ctx.user.id, input.productId);
        return { success: true, isFavorite: true };
      }),
  }),

  aiStylist: router({
    analyzePhoto: protectedProcedure
      .input(
        z.object({
          imageUrl: z.string(),
          gender: z.string(),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        try {
          const menColorOnlyMode = input.gender === "men";

          const systemPrompt = menColorOnlyMode
            ? "You are a men's color stylist AI. Analyze ONLY skin tone visibility and color recommendations. Ignore body shape and style preference. If skin tone is not visible, set isValid=false. If visible, return JSON with: isValid, message, skinTone, accessoryMetal (Gold/Silver), colorRecommendations (array of color strings), watchColorRecommendations (array), ringColorRecommendations (array), bodyShape='not_required', stylePreference='color_only'."
            : "You are a professional fashion stylist AI. Analyze skin tone visibility first. If visible, identify skinTone, accessoryMetal, bodyShape, stylePreference, and colorRecommendations.";

          const userPrompt = menColorOnlyMode
            ? "Analyze this skin photo and return only color recommendations for men's clothing, watches, and rings."
            : "Analyze this photo and provide style recommendations.";

          const response = await invokeLLM({
            messages: [
              {
                role: "system",
                content: systemPrompt,
              },
              {
                role: "user",
                content: [
                  { type: "text", text: userPrompt },
                  {
                    type: "image_url",
                    image_url: { url: input.imageUrl },
                  },
                ],
              },
            ],
            response_format: {
              type: "json_schema",
              json_schema: {
                name: "style_analysis",
                strict: true,
                schema: {
                  type: "object",
                  properties: {
                    isValid: { type: "boolean" },
                    message: { type: "string" },
                    skinTone: { type: "string" },
                    accessoryMetal: { type: "string" },
                    bodyShape: { type: "string" },
                    stylePreference: { type: "string" },
                    colorRecommendations: { type: "array", items: { type: "string" } },
                    watchColorRecommendations: { type: "array", items: { type: "string" } },
                    ringColorRecommendations: { type: "array", items: { type: "string" } },
                  },
                  required: [
                    "isValid",
                    "message",
                    "skinTone",
                    "accessoryMetal",
                    "bodyShape",
                    "stylePreference",
                    "colorRecommendations",
                    "watchColorRecommendations",
                    "ringColorRecommendations",
                  ],
                },
              },
            },
          });

          const analysisText =
            typeof response.choices[0]?.message.content === "string"
              ? response.choices[0]?.message.content
              : JSON.stringify(response.choices[0]?.message.content);
          const analysisData = JSON.parse(analysisText || "{}");

          if (!analysisData.isValid) {
            return {
              success: false,
              error: analysisData.message || "Please upload a clear photo with visible skin tone.",
              analysis: analysisData,
              recommendations: [],
            };
          }

          const allProducts: any[] = await getProducts(input.gender, 200, 0);
          const recommendedColors: string[] = analysisData.colorRecommendations || ["Navy", "White", "Black"];

          const topItems = allProducts.filter((p) => p.subcategory === "shirts");
          const bottomItems = allProducts.filter((p) => p.subcategory === "pants");
          const shoeItems = allProducts.filter((p) => p.subcategory === "shoes");
          const accessoryItems = allProducts.filter((p) => p.subcategory === "accessories");

          const colorMatches = (item: any, palette: string[]) =>
            (item.colors || []).some((c: string) => palette.includes(c));

          const filteredTops = topItems.filter((item) => colorMatches(item, recommendedColors));
          const filteredBottoms = bottomItems.filter((item) => colorMatches(item, recommendedColors));
          const filteredShoes = shoeItems.filter((item) => colorMatches(item, recommendedColors));

          const watchPalette = analysisData.watchColorRecommendations || [
            analysisData.accessoryMetal === "Gold" ? "Gold" : "Silver",
            "Black",
            "White",
          ];
          const ringPalette = analysisData.ringColorRecommendations || watchPalette;

          const watchItems = accessoryItems.filter(
            (item) => item.name?.toLowerCase().includes("watch") && colorMatches(item, watchPalette),
          );
          const ringItems = accessoryItems.filter(
            (item) => item.name?.toLowerCase().includes("ring") && colorMatches(item, ringPalette),
          );

          const bundles: any[] = [];
          const tops = filteredTops.length > 0 ? filteredTops : topItems;
          const bottoms = filteredBottoms.length > 0 ? filteredBottoms : bottomItems;
          const shoes = filteredShoes.length > 0 ? filteredShoes : shoeItems;

          for (let i = 0; i < 3 && tops.length > 0 && bottoms.length > 0; i++) {
            const top = tops[i % tops.length];
            const bottom = bottoms[i % bottoms.length];
            const shoe = shoes.length > 0 ? shoes[i % shoes.length] : null;
            const watch = watchItems.length > 0 ? watchItems[i % watchItems.length] : null;
            const ring = ringItems.length > 0 ? ringItems[i % ringItems.length] : null;

            const items = [top, bottom, shoe, watch, ring].filter(Boolean);
            const totalPrice = items.reduce((sum: number, item: any) => sum + Number.parseFloat(String(item.price)), 0);

            bundles.push({
              outfitId: i + 1,
              items,
              colors: recommendedColors,
              watchColors: watchPalette,
              ringColors: ringPalette,
              totalPrice: Number(totalPrice.toFixed(2)),
              description: menColorOnlyMode
                ? `Color-based men's outfit tuned for ${analysisData.skinTone} skin tone`
                : `Complete ${analysisData.stylePreference} outfit`,
              skinTone: analysisData.skinTone,
              accessoryMetal: analysisData.accessoryMetal,
              bodyShape: analysisData.bodyShape,
            });
          }

          await saveAIRecommendation(ctx.user.id, analysisData, bundles);
          return {
            success: true,
            analysis: analysisData,
            recommendations: bundles,
          };
        } catch (error) {
          console.error("AI analysis error:", error);
          throw error;
        }
      }),

    getRecommendations: protectedProcedure.query(async ({ ctx }) => getUserAIRecommendations(ctx.user.id)),
  }),

  reviews: router({
    add: protectedProcedure
      .input(
        z.object({
          productId: z.number(),
          rating: z.number().min(1).max(5),
          comment: z.string(),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        await db.insert(reviews).values({
          productId: input.productId,
          userId: ctx.user.id,
          rating: input.rating,
          comment: input.comment,
        });

        return { success: true };
      }),

    getByProduct: publicProcedure
      .input(z.object({ productId: z.number() }))
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) return [];
        return db.select().from(reviews).where(eq(reviews.productId, input.productId));
      }),
  }),
});

export type AppRouter = typeof appRouter;
