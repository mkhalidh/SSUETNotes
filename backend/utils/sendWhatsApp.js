const axios = require("axios");

/**
 * Send WhatsApp message using an external API
 * @param {Object} options
 * @param {String} options.to - Recipient phone number with country code (e.g., +1234567890)
 * @param {String} options.body - Message content
 * @param {String} options.mediaUrl - Optional URL to media (image, pdf, etc.)
 */
const sendWhatsApp = async (options) => {
  const { to, body, mediaUrl } = options;

  // Validate inputs
  if (!to || !body) {
    throw new Error("WhatsApp recipient and message body are required");
  }

  // Format phone number if needed (remove spaces, ensure has + prefix)
  const formattedNumber = to.startsWith("+") ? to : `+${to.replace(/\s/g, "")}`;

  try {
    // Replace with your actual WhatsApp API provider's endpoint and authentication
    const response = await axios.post(
      process.env.WHATSAPP_API_URL,
      {
        to: formattedNumber,
        type: mediaUrl ? "media" : "text",
        ...(mediaUrl ? { media: { url: mediaUrl } } : { text: { body } }),
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.WHATSAPP_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    // Log success and return response data
    console.log(`WhatsApp message sent to ${formattedNumber}`);
    return response.data;
  } catch (error) {
    // Log error details for debugging
    console.error(
      "WhatsApp API Error:",
      error.response ? error.response.data : error.message
    );

    // Throw a simplified error for the application to handle
    throw new Error(`Failed to send WhatsApp message: ${error.message}`);
  }
};

/**
 * Simplified function to send WhatsApp notification
 * @param {String} to - Recipient phone number
 * @param {String} message - Message content
 * @returns {Promise<Object>} API response
 */
const sendWhatsAppNotification = async (to, message) => {
  return sendWhatsApp({
    to,
    body: message,
  });
};

module.exports = sendWhatsApp;
module.exports.sendWhatsAppNotification = sendWhatsAppNotification;
