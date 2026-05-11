import { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";
import type { Express, Request, Response } from "express";
import * as db from "../db";
import { getSessionCookieOptions } from "./cookies";
import { sdk } from "./sdk";
import { sendLoginVerificationEmail, sendPurchaseConfirmationEmail, sendInvoiceEmail } from "../services/email";
import { createLoginToken, verifyLoginToken, createOrderToken, verifyOrderToken } from "../services/verification";
import { getProductById } from "../db";
import { eq } from "drizzle-orm";
import { orders } from "../../drizzle/schema";

function getQueryParam(req: Request, key: string): string | undefined {
  const value = req.query[key];
  return typeof value === "string" ? value : undefined;
}

export function registerOAuthRoutes(app: Express) {
  app.get("/api/oauth/mock-login", async (req: Request, res: Response) => {
    try {
      console.log("[OAuth] Mock login started");
      const isAdmin = req.query.role === "admin";
      const mockOpenId = isAdmin ? "mock-admin-123" : "mock-user-456";
      const mockName = isAdmin ? "Admin User" : "Normal User";
      const mockEmail = isAdmin ? "admin@aura.com" : "user@example.com";
      
      try {
        await db.upsertUser({
          openId: mockOpenId,
          name: mockName,
          email: mockEmail,
          loginMethod: "mock",
          lastSignedIn: new Date(),
          role: isAdmin ? "admin" : "user",
        });
        console.log(`[OAuth] Mock ${isAdmin ? "admin" : "user"} upserted`);
      } catch (dbError) {
        console.warn("[OAuth] Mock user upsert failed:", dbError);
      }

      const sessionToken = await sdk.createSessionToken(mockOpenId, {
        name: mockName,
        expiresInMs: ONE_YEAR_MS,
      });

      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: ONE_YEAR_MS });
      res.redirect(302, "/");
    } catch (error) {
      console.error("[OAuth] Mock login FATAL error:", error);
      res.status(500).json({ error: "Mock login failed" });
    }
  });

  app.get("/api/oauth/callback", async (req: Request, res: Response) => {
    const code = getQueryParam(req, "code");
    const state = getQueryParam(req, "state");

    if (!code || !state) {
      res.status(400).json({ error: "code and state are required" });
      return;
    }

    try {
      const tokenResponse = await sdk.exchangeCodeForToken(code, state);
      const userInfo = await sdk.getUserInfo(tokenResponse.accessToken);

      if (!userInfo.openId) {
        res.status(400).json({ error: "openId missing from user info" });
        return;
      }

      await db.upsertUser({
        openId: userInfo.openId,
        name: userInfo.name || null,
        email: userInfo.email ?? null,
        loginMethod: userInfo.loginMethod ?? userInfo.platform ?? null,
        lastSignedIn: new Date(),
      });

      const sessionToken = await sdk.createSessionToken(userInfo.openId, {
        name: userInfo.name || "",
        expiresInMs: ONE_YEAR_MS,
      });

      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: ONE_YEAR_MS });

      res.redirect(302, "/");
    } catch (error) {
      console.error("[OAuth] Callback failed", error);
      res.status(500).json({ error: "OAuth callback failed" });
    }
  });

  // --- EMAIL LOGIN FLOW ---
  
  app.post("/api/auth/request-login", async (req: Request, res: Response) => {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: "Email is required" });

    const token = createLoginToken(email);
    const loginUrl = `${req.protocol}://${req.get("host")}/api/auth/verify-login?token=${token}`;
    
    await sendLoginVerificationEmail(email, loginUrl);
    res.json({ success: true, message: "Verification email sent. Please check your inbox." });
  });

  app.get("/api/auth/verify-login", async (req: Request, res: Response) => {
    const token = getQueryParam(req, "token");
    if (!token) return res.status(400).json({ error: "Token is required" });

    const email = verifyLoginToken(token);
    if (!email) return res.status(400).json({ error: "Invalid or expired token" });

    const mockOpenId = `email-${email}`;
    const mockName = email.split("@")[0];

    try {
      await db.upsertUser({
        openId: mockOpenId,
        name: mockName,
        email: email,
        loginMethod: "email",
        lastSignedIn: new Date(),
        role: "user",
      });
    } catch (dbError) {
      console.warn("[Auth] User upsert failed:", dbError);
    }

    const sessionToken = await sdk.createSessionToken(mockOpenId, {
      name: mockName,
      expiresInMs: ONE_YEAR_MS,
    });

    const cookieOptions = getSessionCookieOptions(req);
    res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: ONE_YEAR_MS });
    res.redirect(302, "/profile");
  });

  // --- PURCHASE CONFIRMATION FLOW ---

  app.get("/api/auth/confirm-purchase", async (req: Request, res: Response) => {
    const token = getQueryParam(req, "token");
    if (!token) return res.status(400).json({ error: "Token is required" });

    const data = verifyOrderToken(token);
    if (!data) return res.status(400).json({ error: "Invalid or expired confirmation link" });

    const { userId, orderData } = data;
    const dbInst = await db.getDb();
    
    try {
      let orderId = Math.floor(Math.random() * 10000);
      if (dbInst) {
        const result = await dbInst.insert(orders).values({
          userId: userId,
          totalPrice: String(orderData.totalPrice),
          status: "confirmed",
        });
        orderId = (result as any)?.insertId ?? orderId;
      }

      // Send final invoice
      const itemDetails = await Promise.all(
        orderData.items.map(async (i: any) => {
          const p = await getProductById(i.productId);
          return { name: p?.name || "Product", quantity: i.quantity, price: p?.price || "0" };
        })
      );

      const user = await db.getUserById(userId);
      await sendInvoiceEmail(user?.email || "customer@example.com", {
        id: orderId,
        total: orderData.totalPrice,
        items: itemDetails
      });

      res.send(`
        <html>
          <body style="font-family: serif; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; background: #FAF8F5;">
            <h1 style="color: #1A1A1A;">Order Confirmed</h1>
            <p style="color: #1A1A1A; opacity: 0.7;">Thank you! Your purchase has been authorized successfully.</p>
            <a href="/" style="margin-top: 20px; color: #B89A6A; text-decoration: none; border-bottom: 1px solid #B89A6A;">Return to Shop</a>
          </body>
        </html>
      `);
    } catch (error) {
      console.error("[Auth] Order confirmation failed:", error);
      res.status(500).send("Order confirmation failed.");
    }
  });
}
