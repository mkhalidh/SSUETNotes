const axios = require("axios");

async function sendWhatsAppOTP(phone, otp) {
  const url = `https://graph.facebook.com/v17.0/${process.env.PHONE_NUMBER_ID}/messages`;
  const payload = {
    messaging_product: "whatsapp",
    to: phone.startsWith('+') ? phone : `+${phone}`,
    type: "template",
    template: {
      name: "otp_verification", // Template name in Meta dashboard
      language: { code: "en" },
      components: [{ type: "body", parameters: [{ type: "text", text: otp }] }]
    }
  };

  try {
    console.log(`Otp for ${phone} ${otp}`)
    console.log("WHATSAPP_TOKEN in runtime:", process.env.WHATSAPP_TOKEN?.slice(0, 25));

    const response = await axios.post(url, payload, {
      headers: {
        Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
        "Content-Type": "application/json"
      }
    });
    return response.data;
  } catch (error) {
    console.error("WhatsApp API Error:", error.response?.data || error.message);
    throw new Error("Failed to send WhatsApp OTP");
  }
}

module.exports = sendWhatsAppOTP;
