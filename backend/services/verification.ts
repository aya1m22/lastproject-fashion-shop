import crypto from 'crypto';

// In-memory store for verification tokens
const loginTokens = new Map<string, { email: string; expires: number }>();
const orderTokens = new Map<string, { userId: number; orderData: any; expires: number }>();

export function createLoginToken(email: string) {
  const token = crypto.randomUUID();
  loginTokens.set(token, {
    email,
    expires: Date.now() + 10 * 60 * 1000, // 10 minutes
  });
  return token;
}

export function verifyLoginToken(token: string) {
  const data = loginTokens.get(token);
  if (!data || data.expires < Date.now()) {
    return null;
  }
  loginTokens.delete(token);
  return data.email;
}

export function createOrderToken(userId: number, orderData: any) {
  const token = crypto.randomUUID();
  orderTokens.set(token, {
    userId,
    orderData,
    expires: Date.now() + 30 * 60 * 1000, // 30 minutes
  });
  return token;
}

export function verifyOrderToken(token: string) {
  const data = orderTokens.get(token);
  if (!data || data.expires < Date.now()) {
    return null;
  }
  orderTokens.delete(token);
  return data;
}
