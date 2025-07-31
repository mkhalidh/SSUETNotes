const nodemailer = require("nodemailer");
const User = require("../models/User");
const Payment = require("../models/Payment");

// Configure nodemailer
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || "smtp.mailtrap.io",
  port: process.env.EMAIL_PORT || 2525,
  auth: {
    user: process.env.EMAIL_USER || "your_mailtrap_user",
    pass: process.env.EMAIL_PASS || "your_mailtrap_password",
  },
});

// Send email notification
const sendEmail = async (options) => {
  const mailOptions = {
    from: process.env.EMAIL_FROM || "noreply@studynotes.com",
    to: options.email,
    subject: options.subject,
    html: options.html,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Email sent to ${options.email}`);
    return true;
  } catch (error) {
    console.error("Email sending failed:", error);
    return false;
  }
};

// Send subscription expiry reminder
const sendExpiryReminder = async (user, daysLeft) => {
  try {
    const subject = `Your subscription expires in ${daysLeft} days`;
    const html = `
      <h3>Subscription Expiry Reminder</h3>
      <p>Dear ${user.name},</p>
      <p>Your premium subscription will expire in <strong>${daysLeft} days</strong>.</p>
      <p>To continue enjoying our premium features, please renew your subscription before it expires.</p>
      <p>Your current plan: <strong>${user.subscriptionType}</strong></p>
      <p>Expiry date: <strong>${new Date(
        user.subscriptionExpiry
      ).toDateString()}</strong></p>
      <p>
        <a href="https://your-website.com/subscription/renew" style="padding: 10px 15px; background-color: #4CAF50; color: white; text-decoration: none; border-radius: 5px;">Renew Now</a>
      </p>
      <p>Thank you for being a valued member!</p>
    `;

    await sendEmail({
      email: user.email,
      subject,
      html,
    });

    // Record notification sent
    user.lastNotified = new Date();
    user.notificationCount += 1;
    await user.save();

    return true;
  } catch (error) {
    console.error("Error sending expiry reminder:", error);
    return false;
  }
};

// Send subscription expired notification
const sendExpiryNotification = async (user) => {
  try {
    const subject = "Your subscription has expired";
    const html = `
      <h3>Subscription Expired</h3>
      <p>Dear ${user.name},</p>
      <p>Your premium subscription has expired. You no longer have access to premium features.</p>
      <p>To restore access to all our premium content, please renew your subscription.</p>
      <p>
        <a href="https://your-website.com/subscription/renew" style="padding: 10px 15px; background-color: #4CAF50; color: white; text-decoration: none; border-radius: 5px;">Renew Now</a>
      </p>
      <p>Thank you for being a valued member!</p>
    `;

    await sendEmail({
      email: user.email,
      subject,
      html,
    });

    return true;
  } catch (error) {
    console.error("Error sending expiry notification:", error);
    return false;
  }
};

// Send trial expiry reminder
const sendTrialExpiryReminder = async (user, daysLeft) => {
  try {
    const subject = `Your free trial expires in ${daysLeft} days`;
    const html = `
      <h3>Trial Expiry Reminder</h3>
      <p>Dear ${user.name},</p>
      <p>Your free trial will expire in <strong>${daysLeft} days</strong>.</p>
      <p>To continue enjoying our premium features, please upgrade to a paid plan before your trial expires.</p>
      <p>
        <a href="https://your-website.com/subscription/upgrade" style="padding: 10px 15px; background-color: #4CAF50; color: white; text-decoration: none; border-radius: 5px;">Upgrade Now</a>
      </p>
      <p>Thank you for trying our service!</p>
    `;

    await sendEmail({
      email: user.email,
      subject,
      html,
    });

    // Record notification sent
    user.lastNotified = new Date();
    user.notificationCount += 1;
    await user.save();

    return true;
  } catch (error) {
    console.error("Error sending trial expiry reminder:", error);
    return false;
  }
};

// Check for users with expiring subscriptions and send reminders
const checkExpiringSubscriptions = async () => {
  try {
    const today = new Date();

    // Find users with subscriptions expiring in the next 10 days
    // who haven't been notified in the last 3 days
    const expiringUsers = await User.find({
      subscription: { $ne: "free" },
      subscriptionExpiry: {
        $gte: today,
        $lte: new Date(today.getTime() + 10 * 24 * 60 * 60 * 1000), // 10 days
      },
      $or: [
        { lastNotified: null },
        {
          lastNotified: {
            $lte: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000),
          },
        }, // 3 days
      ],
    });

    console.log(
      `Found ${expiringUsers.length} users with expiring subscriptions`
    );

    for (const user of expiringUsers) {
      const daysLeft = Math.ceil(
        (new Date(user.subscriptionExpiry) - today) / (1000 * 60 * 60 * 24)
      );
      await sendExpiryReminder(user, daysLeft);
    }

    // Find users with trials expiring in the next 3 days
    // who haven't been notified in the last day
    const expiringTrials = await User.find({
      isTrial: true,
      trialEnds: {
        $gte: today,
        $lte: new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000), // 3 days
      },
      $or: [
        { lastNotified: null },
        {
          lastNotified: {
            $lte: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000),
          },
        }, // 1 day
      ],
    });

    console.log(`Found ${expiringTrials.length} users with expiring trials`);

    for (const user of expiringTrials) {
      const daysLeft = Math.ceil(
        (new Date(user.trialEnds) - today) / (1000 * 60 * 60 * 24)
      );
      await sendTrialExpiryReminder(user, daysLeft);
    }

    // Find users with expired subscriptions in the last day
    const expiredUsers = await User.find({
      subscription: { $ne: "free" },
      subscriptionExpiry: {
        $lt: today,
        $gte: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
      },
    });

    console.log(
      `Found ${expiredUsers.length} users with recently expired subscriptions`
    );

    for (const user of expiredUsers) {
      // Update user subscription status
      user.subscription = "free";
      await user.save();

      // Send notification
      await sendExpiryNotification(user);
    }

    return true;
  } catch (error) {
    console.error("Error checking expiring subscriptions:", error);
    return false;
  }
};

module.exports = {
  sendEmail,
  sendExpiryReminder,
  sendExpiryNotification,
  sendTrialExpiryReminder,
  checkExpiringSubscriptions,
};
