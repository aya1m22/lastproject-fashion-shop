export async function sendInvoiceEmail(email: string, orderDetails: { id: number; total: number; items: any[] }) {
  const itemsList = orderDetails.items.map(item => `- ${item.name} (x${item.quantity}) - $${item.price}`).join('\n');
  
  const emailContent = `
To: ${email}
Subject: Your Aura Luxury Order Invoice #${orderDetails.id}

Thank you for choosing Aura. Your order has been placed successfully.

Order Summary:
---------------------------
Order ID: ${orderDetails.id}
Total Amount: $${orderDetails.total}

Items:
${itemsList}

---------------------------
We are preparing your package with care. You will receive a tracking number shortly.

Best regards,
The Aura Concierge Team
  `;

  // For a graduation project, we simulate the email by logging it to the console
  // and potentially saving it to a mock "sent_emails" file or log.
  console.log("==========================================");
  console.log("SENDING EMAIL NOTIFICATION...");
  console.log(emailContent);
  console.log("==========================================");
  
  return { success: true };
}

export async function sendLoginVerificationEmail(email: string, loginUrl: string) {
  const emailContent = `
To: ${email}
Subject: Verify your Aura Luxury Login

You requested a login link for Aura. Please click the link below to securely sign in to your account:

${loginUrl}

This link will expire in 10 minutes. If you did not request this, please ignore this email.

Best regards,
The Aura Concierge Team
  `;

  console.log("==========================================");
  console.log("SENDING LOGIN VERIFICATION EMAIL...");
  console.log(emailContent);
  console.log("==========================================");
  
  return { success: true };
}

export async function sendPurchaseConfirmationEmail(email: string, confirmUrl: string, orderDetails: { total: number }) {
  const emailContent = `
To: ${email}
Subject: Confirm your Aura Purchase - $${orderDetails.total}

We received a purchase request from your account. To ensure the security of your transaction, please click the link below to authorize this purchase:

${confirmUrl}

Once confirmed, we will begin preparing your luxury selection.

Best regards,
The Aura Concierge Team
  `;

  console.log("==========================================");
  console.log("SENDING PURCHASE CONFIRMATION EMAIL...");
  console.log(emailContent);
  console.log("==========================================");
  
  return { success: true };
}
