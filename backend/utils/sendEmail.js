const nodemailer = require("nodemailer");

/**
 * Send an email using nodemailer
 * @param {Object} options - Email options
 * @param {String} options.email - Recipient email
 * @param {String} options.subject - Email subject
 * @param {String} options.otp - The 6-digit OTP
 * @returns {Promise<Boolean>} Success status
 */
const sendEmail = async (options) => {
  // Always show OTP as boxed digits if present
  let otpHtml = '';
  if (options.otp) {
    otpHtml = `<div style="display: flex; justify-content: center; gap: 18px; margin: 32px 0 24px 0;">
      ${options.otp.split('').map(d => `<div style='font-size: 2.2rem; font-weight: bold; width: 44px; height: 56px; background: #f5f5f5; border-radius: 8px; display: flex; align-items: center; justify-content: center; border: 1.5px solid #e0e0e0;'>${d}</div>`).join('')}
    </div>`;
  } else if (options.message) {
    otpHtml = `<div style='font-size: 1.2rem; font-weight: bold; margin: 32px 0 24px 0;'>${options.message}</div>`;
  } else {
    otpHtml = `<div style='font-size: 1.2rem; font-weight: bold; margin: 32px 0 24px 0;'>No code provided</div>`;
  }

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Email Verification Code</title>
    </head>
    <body style="background: #f3f4f6; margin: 0; padding: 0; font-family: Arial, sans-serif;">
      <div style="min-height: 100vh; display: flex; align-items: center; justify-content: center;">
        <div style="background: #fff; border-radius: 18px; box-shadow: 0 4px 24px rgba(0,0,0,0.08); max-width: 420px; width: 100%; padding: 40px 32px 32px 32px; text-align: center;">
          <img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA..." alt="Logo" style="max-width: 120px; margin-bottom: 18px;" />
          <div style="font-size: 1.7rem; font-weight: bold; margin-bottom: 10px; color: #222;">Let’s sign you up</div>
          <div style="font-size: 1rem; color: #555; margin-bottom: 6px;">Use this code to sign up to Transmit Security.</div>
          <div style="font-size: 1rem; color: #888; margin-bottom: 18px;">This code will expire in 10 minutes.</div>
          ${otpHtml}
          <div style="font-size: 0.98rem; color: #555; margin-bottom: 10px;">This code will securely sign you up using</div>
          <a href="mailto:${options.email}" style="color: #4a90e2; text-decoration: none; font-weight: bold; font-size: 1rem;">${options.email}</a>
          <div style="font-size: 0.85rem; color: #aaa; margin-top: 32px;">If you didn’t request this email, you can safely ignore it.</div>
        </div>
      </div>
    </body>
    </html>
  `;

  // Create transporter
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || "smtp.gmail.io",
    port: process.env.EMAIL_PORT || 587,
    auth: {
      user: process.env.EMAIL_USER || "ssuetnote@gmail.com",
      pass: process.env.EMAIL_PASS || "bascyrrdxysvxpws",
    },
  });

  // Mail options
  const mailOptions = {
    from: process.env.EMAIL_FROM || "ssuetnote@gmail.com",
    to: options.email,
    subject: options.subject || "Your OTP Code",
    text: options.otp ? `Your OTP is ${options.otp}` : (options.message || ''),
    html: htmlContent,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`✅ Email sent to ${options.email}`);
    return true;
  } catch (error) {
    console.error("❌ Email sending failed:", error);
    return false;
  }
};

module.exports = sendEmail;
