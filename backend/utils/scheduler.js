const {
  checkExpiringSubscriptions: checkExpSubscriptionsFromService,
} = require("./notificationService");
const Subscription = require("../models/Subscription");
const User = require("../models/User");
const sendEmail = require("./sendEmail");
const sendWhatsApp = require("./sendWhatsApp");
const schedule = require("node-schedule");
const ContentSchedule = require("../models/ContentSchedule");
const { sendWhatsAppNotification } = require("./sendWhatsApp");

/**
 * Run scheduled tasks
 */
const runScheduledTasks = () => {
  console.log("Starting scheduled tasks...");

  // Check for expiring subscriptions daily at 8 AM
  schedule.scheduleJob("0 8 * * *", async () => {
    await checkExpiringSubscriptions();
  });

  // Check for renewals daily at 1 AM
  schedule.scheduleJob("0 1 * * *", async () => {
    await processSubscriptionRenewals();
  });

  // Check for content to publish every hour
  schedule.scheduleJob("0 * * * *", async () => {
    await processContentPublishing();
  });

  // Check for content to expire every hour
  schedule.scheduleJob("30 * * * *", async () => {
    await processContentExpiration();
  });
};

/**
 * Check for subscriptions about to expire and notify users
 */
const checkExpiringSubscriptions = async () => {
  try {
    console.log("Checking for expiring subscriptions...");
    const subscriptions = await Subscription.find({
      status: "active",
      autoRenew: false,
    }).populate("user", "email name whatsapp notificationPreferences");

    for (const subscription of subscriptions) {
      if (subscription.shouldSendRenewalNotification()) {
        const user = subscription.user;
        console.log(`Sending renewal notification to ${user.name}`);

        // Send email notification
        if (user.notificationPreferences.email) {
          await sendEmail({
            email: user.email,
            subject: "Your subscription is expiring soon",
            message: `Hello ${user.name}, your subscription will expire in ${subscription.daysRemaining} days. Please renew to maintain access to premium content.`,
          });
        }

        // Send WhatsApp notification
        if (user.notificationPreferences.whatsapp && user.whatsapp) {
          await sendWhatsAppNotification(
            user.whatsapp,
            `Your subscription will expire in ${subscription.daysRemaining} days. Please renew to maintain access to premium content.`
          );
        }

        // Update notification count and last notified
        subscription.notificationsSent += 1;
        subscription.lastNotified = new Date();
        await subscription.save();
      }
    }
  } catch (error) {
    console.error("Error checking expiring subscriptions:", error);
  }
};

/**
 * Process subscription renewals
 */
const processSubscriptionRenewals = async () => {
  try {
    console.log("Processing subscription renewals...");
    const subscriptions = await Subscription.find({
      status: "active",
      autoRenew: true,
      endDate: { $lte: new Date(Date.now() + 24 * 60 * 60 * 1000) }, // Due in next 24 hours
    }).populate("user", "email name payment");

    for (const subscription of subscriptions) {
      // In a real implementation, this would connect to a payment gateway
      console.log(`Processing renewal for ${subscription.user.name}`);

      // Simulate successful renewal
      const renewalSuccess = Math.random() > 0.1; // 90% success rate for simulation

      if (renewalSuccess) {
        // Extend subscription
        const extensionDays = subscription.planType === "monthly" ? 30 : 365;
        subscription.startDate = subscription.endDate;
        subscription.endDate = new Date(
          subscription.endDate.getTime() + extensionDays * 24 * 60 * 60 * 1000
        );
        subscription.status = "active";
        await subscription.save();

        // Notify user of successful renewal
        await sendEmail({
          email: subscription.user.email,
          subject: "Subscription Renewed Successfully",
          message: `Hello ${
            subscription.user.name
          }, your subscription has been renewed successfully until ${subscription.endDate.toDateString()}.`,
        });
      } else {
        // Handle failed renewal
        subscription.status = "payment_failed";
        await subscription.save();

        // Notify user of failed renewal
        await sendEmail({
          email: subscription.user.email,
          subject: "Subscription Renewal Failed",
          message: `Hello ${subscription.user.name}, we were unable to renew your subscription. Please update your payment method to continue enjoying premium access.`,
        });
      }
    }
  } catch (error) {
    console.error("Error processing renewals:", error);
  }
};

/**
 * Process content publishing
 */
const processContentPublishing = async () => {
  try {
    console.log("Processing scheduled content publishing...");
    const schedulesToPublish = await ContentSchedule.findDueSchedules();

    for (const schedule of schedulesToPublish) {
      try {
        console.log(`Publishing content: ${schedule.contentId}`);
        await schedule.publish();
      } catch (error) {
        console.error(`Error publishing content ${schedule.contentId}:`, error);
      }
    }
  } catch (error) {
    console.error("Error processing content publishing:", error);
  }
};

/**
 * Process content expiration
 */
const processContentExpiration = async () => {
  try {
    console.log("Processing content expiration...");
    const schedulesToExpire = await ContentSchedule.findExpirableSchedules();

    for (const schedule of schedulesToExpire) {
      try {
        console.log(`Expiring content: ${schedule.contentId}`);
        await schedule.expire();
      } catch (error) {
        console.error(`Error expiring content ${schedule.contentId}:`, error);
      }
    }
  } catch (error) {
    console.error("Error processing content expiration:", error);
  }
};

module.exports = runScheduledTasks;
