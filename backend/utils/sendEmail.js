// utils/sendEmail.js

const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: process.env.MAIL_PORT,
  secure: false,
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
});

// -------------------------------------------------------------------
// 1️⃣ CLIENT EMAIL TEMPLATE (with redirect link to "My Orders")
// -------------------------------------------------------------------
const clientTemplate = (order) => {
  const myOrdersLink = `${process.env.FRONTEND_URL}/my-orders/${order.userId}`;

  return `
  <div style="font-family:Arial;background:#f7f7f7;padding:25px;color:#333;">
    <div style="max-width:650px;margin:auto;background:white;border-radius:10px;padding:30px;box-shadow:0 4px 15px rgba(0,0,0,0.1);">

      <h2 style="text-align:center;color:#222;">Thank You For Your Order! 🎉</h2>

      <p>Hello <b>${order.billing?.fullName || "Customer"}</b>,</p>

      <p>Your order has been successfully placed. Below is the summary:</p>

      <div style="background:#f2f2f2;padding:15px;border-radius:5px;margin:15px 0;">
        <p><b>Order ID:</b> ${order.orderId}</p>
        <p><b>Payment Method:</b> ${order.paymentMethod}</p>
        <p><b>Order Total:</b> LKR ${order.total}</p>
      </div>

      <h3 style="margin-top:25px;">Order Items</h3>

      <table style="width:100%;border-collapse:collapse;margin-top:10px;">
        <thead>
          <tr>
            <th style="border-bottom:2px solid #ddd;padding:8px;text-align:left;">Product</th>
            <th style="border-bottom:2px solid #ddd;padding:8px;">Qty</th>
            <th style="border-bottom:2px solid #ddd;padding:8px;">Price</th>
          </tr>
        </thead>
        <tbody>
          ${order.items
            .map(
              (item) => `
            <tr>
              <td style="padding:8px;">${item.name}</td>
              <td style="padding:8px;text-align:center;">${item.qty}</td>
              <td style="padding:8px;">LKR ${item.price}</td>
            </tr>`
            )
            .join("")}
        </tbody>
      </table>

      <a href="${myOrdersLink}" 
         style="margin-top:25px;display:inline-block;padding:12px 25px;background:#111;color:white;text-decoration:none;border-radius:5px;font-size:16px;">
         View My Order
      </a>

      <p style="margin-top:25px;font-size:14px;color:#777;text-align:center;">
        If you have any questions, feel free to contact our support team.
      </p>

    </div>
  </div>`;
};

// -------------------------------------------------------------------
// 2️⃣ ADMIN EMAIL TEMPLATE (simple + more info)
// -------------------------------------------------------------------
const adminTemplate = (order) => {
  return `
  <div style="font-family:Arial;background:#ffffff;padding:15px;color:#333;">
    <h2>New Order Received: ${order.orderId}</h2>

    <p><b>Name:</b> ${order.billing?.fullName}</p>
    <p><b>Email:</b> ${order.email}</p>
    <p><b>Payment Method:</b> ${order.paymentMethod}</p>
    <p><b>Total:</b> LKR ${order.total}</p>

    <h3 style="margin-top:25px;">Items</h3>
    <ul>
      ${order.items
        .map(
          (item) =>
            `<li>${item.name} (Qty: ${item.qty}) - LKR ${item.price}</li>`
        )
        .join("")}
    </ul>

    <h4>Shipping Address</h4>
    <p>
      ${order.shipping?.address}<br>
      ${order.shipping?.city}, ${order.shipping?.postalCode}
    </p>
  </div>
  `;
};

// -------------------------------------------------------------------
// SEND CLIENT MAIL
// -------------------------------------------------------------------
const sendClientMail = async (order) => {
  try {
    await transporter.sendMail({
      from: `"MM Store" <${process.env.MAIL_USER}>`,
      to: order.email,
      subject: `Your Order ${order.orderId} is Confirmed`,
      html: clientTemplate(order),
    });

    console.log("📧 Client Email Sent");
  } catch (err) {
    console.log("❌ Client Email Error:", err.message);
  }
};

// -------------------------------------------------------------------
// SEND ADMIN MAIL
// -------------------------------------------------------------------
const sendAdminMail = async (order) => {
  try {
    await transporter.sendMail({
      from: `"MM Store" <${process.env.MAIL_USER}>`,
      to: process.env.ADMIN_EMAIL,
      subject: `New Order Received - ${order.orderId}`,
      html: adminTemplate(order),
    });

    console.log("📧 Admin Email Sent");
  } catch (err) {
    console.log("❌ Admin Email Error:", err.message);
  }
};

// ---------------------------------------------------------------
// 3️⃣ CLIENT STATUS UPDATE EMAIL TEMPLATE
// ---------------------------------------------------------------
const statusUpdateTemplate = (order) => {
  return `
  <div style="font-family:Arial;background:#f7f7f7;padding:25px;color:#333;">
    <div style="max-width:650px;margin:auto;background:white;border-radius:10px;padding:30px;box-shadow:0 4px 15px rgba(0,0,0,0.1);">

      <h2 style="text-align:center;color:#222;">Your Order Status Has Been Updated</h2>

      <p>Hello <b>${order.billing?.fullName || "Customer"}</b>,</p>

      <p>Your order <b>${order.orderId}</b> has a new status update:</p>

      <div style="
        background:#e8f4ff;
        padding:15px;
        border-left:5px solid #0275d8;
        margin:20px 0;
        border-radius:5px;
      ">
        <p><b>Status:</b> ${order.shippingStatus}</p>
        ${order.trackingNumber ? `<p><b>Tracking Number:</b> ${order.trackingNumber}</p>` : ""}
        ${order.trackingLink ? `<p><b>Tracking Link:</b> <a href="${order.trackingLink}" target="_blank">Click Here</a></p>` : ""}
      </div>

      <p>We will keep you updated on every movement of your order.</p>

      <a href="${process.env.FRONTEND_URL}/my-orders/${order.userId}" 
         style="margin-top:25px;display:inline-block;padding:12px 25px;background:#111;color:white;text-decoration:none;border-radius:5px;font-size:16px;">
         View My Order
      </a>

      <p style="margin-top:25px;font-size:14px;color:#777;text-align:center;">
        Thank you for shopping with us!
      </p>

    </div>
  </div>`;
};

// ---------------------------------------------------------------
// 4️⃣ SEND STATUS UPDATE EMAIL (CLIENT ONLY)
// ---------------------------------------------------------------
const sendStatusUpdateEmail = async (order) => {
  try {
    await transporter.sendMail({
      from: `"MM Store" <${process.env.MAIL_USER}>`,
      to: order.email,
      subject: `Order Update - ${order.orderId}`,
      html: statusUpdateTemplate(order),
    });

    console.log("📩 Status Update Email Sent");
  } catch (err) {
    console.log("❌ Status Update Email Error:", err.message);
  }
};

module.exports = {
  sendClientMail,
  sendAdminMail,
  sendStatusUpdateEmail
};