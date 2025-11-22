const nodemailer = require("nodemailer");

// Create transporter
const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST || "smtp.gmail.com",
  port: process.env.MAIL_PORT || 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
});

// Verify transporter configuration
transporter.verify(function (error, success) {
  if (error) {
    console.log("❌ Email transporter error:", error);
  } else {
    console.log("✅ Email server is ready to send messages");
  }
});

// Generate OTP
const generateOtp = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Send OTP Email
const sendOtpEmail = async (email, otp) => {
  try {
    const mailOptions = {
      from: `"Morning Mart" <${process.env.MAIL_USER}>`,
      to: email,
      subject: "Password Reset OTP - Morning Mart",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
          <div style="text-align: center; background: #ffd34e; padding: 15px; border-radius: 10px 10px 0 0;">
            <h1 style="color: #000; margin: 0;">Morning Mart</h1>
          </div>
          <div style="padding: 20px;">
            <h2 style="color: #333;">Password Reset Request</h2>
            <p>Hello,</p>
            <p>You requested to reset your password. Use the OTP below:</p>
            <div style="text-align: center; margin: 30px 0;">
              <div style="background: #f4f4f4; padding: 15px; border-radius: 8px; display: inline-block;">
                <h1 style="color: #ffd34e; font-size: 32px; letter-spacing: 8px; margin: 0; font-weight: bold;">
                  ${otp}
                </h1>
              </div>
            </div>
            <p>This OTP will expire in <strong>10 minutes</strong>.</p>
            <p>If you didn't request this, please ignore this email.</p>
            <br>
            <p>Best regards,<br>Morning Mart Team</p>
          </div>
          <div style="text-align: center; padding: 20px; background: #f9f9f9; border-radius: 0 0 10px 10px;">
            <p style="color: #666; font-size: 12px; margin: 0;">
              This is an automated message. Please do not reply to this email.
            </p>
          </div>
        </div>
      `,
    };

    const result = await transporter.sendMail(mailOptions);
    console.log("✅ OTP email sent to:", email);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error("❌ Error sending OTP email:", error);
    throw new Error("Failed to send OTP email");
  }
};

// Send Welcome Email
const sendWelcomeEmail = async (email, name) => {
  try {
    const mailOptions = {
      from: `"Morning Mart" <${process.env.MAIL_USER}>`,
      to: email,
      subject: "Welcome to Morning Mart!",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="text-align: center; background: #ffd34e; padding: 20px; border-radius: 10px;">
            <h1 style="color: #000; margin: 0;">🎉 Welcome to Morning Mart!</h1>
          </div>
          <div style="padding: 20px;">
            <h2>Hello ${name},</h2>
            <p>Thank you for joining Morning Mart! We're excited to have you as part of our community.</p>
            <p>Start exploring our wide range of products and enjoy seamless shopping experience.</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="https://morningmart.onrender.com" 
                 style="background: #ffd34e; color: #000; padding: 12px 30px; 
                        text-decoration: none; border-radius: 5px; font-weight: bold;">
                Start Shopping
              </a>
            </div>
          </div>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log("✅ Welcome email sent to:", email);
  } catch (error) {
    console.error("❌ Error sending welcome email:", error);
  }
};

module.exports = { sendOtpEmail, sendWelcomeEmail, transporter, generateOtp };
