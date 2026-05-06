import nodemailer from 'nodemailer';

let transporter;

// Initialize transporter if email credentials are provided
if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT || 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
}

/**
 * Send welcome email to newly registered user
 */
export const sendWelcomeEmail = async (user) => {
  if (!transporter) {
    console.log('Email service not configured. Skipping welcome email.');
    return;
  }

  try {
    await transporter.sendMail({
      from: `"ToolHub" <${process.env.SMTP_FROM || 'noreply@toolhub.com'}>`,
      to: user.email,
      subject: 'Welcome to ToolHub! 🎉',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">Welcome to ToolHub, ${user.name}! 🎉</h2>
          <p>Your account has been successfully created. You now have access to our suite of PDF, image, and student productivity tools.</p>

          <h3>Getting Started:</h3>
          <ul>
            <li><strong>Free Plan:</strong> 5 tool uses per day</li>
            <li><strong>Premium:</strong> Upgrade for unlimited usage, no watermarks, and file history</li>
            <li><strong>Dashboard:</strong> Track your processed files and manage your account</li>
          </ul>

          <p style="margin-top: 20px;">
            <a href="${process.env.CLIENT_URL || 'http://localhost:5173'}/dashboard" style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px;">
              Go to Dashboard
            </a>
          </p>

          <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
          <p style="color: #666; font-size: 14px;">
            Need help? Contact our support team at support@toolhub.com
          </p>
        </div>
      `
    });
    console.log(`Welcome email sent to ${user.email}`);
  } catch (error) {
    console.error('Failed to send welcome email:', error);
  }
};

/**
 * Send payment confirmation email
 */
export const sendPaymentConfirmationEmail = async (user, payment, plan) => {
  if (!transporter) {
    console.log('Email service not configured. Skipping payment confirmation email.');
    return;
  }

  try {
    const planName = plan === 'MONTHLY' ? 'Monthly' : 'Yearly';
    const amount = plan === 'MONTHLY' ? '₹99' : '₹499';

    await transporter.sendMail({
      from: `"ToolHub" <${process.env.SMTP_FROM || 'noreply@toolhub.com'}>`,
      to: user.email,
      subject: `Payment Confirmed - ToolHub ${planName} Subscription`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">Payment Confirmed! ✅</h2>
          <p>Hi ${user.name},</p>
          <p>Your payment for the <strong>${planName}</strong> plan has been successfully processed.</p>

          <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="margin-top: 0;">Subscription Details</h3>
            <p><strong>Plan:</strong> ${planName} Premium</p>
            <p><strong>Amount Paid:</strong> ${amount}</p>
            <p><strong>Payment ID:</strong> ${payment.razorpayPaymentId}</p>
            <p><strong>Date:</strong> ${new Date().toLocaleDateString('en-IN')}</p>
          </div>

          <h3>What's Next?</h3>
          <ul>
            <li>✅ Unlimited tool usage</li>
            <li>✅ No watermarks on outputs</li>
            <li>✅ 100MB max file size</li>
            <li>✅ File history saved in your dashboard</li>
            <li>✅ Ad-free experience</li>
          </ul>

          <p style="margin-top: 20px;">
            <a href="${process.env.CLIENT_URL || 'http://localhost:5173'}/dashboard" style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px;">
              View Dashboard
            </a>
          </p>

          <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
          <p style="color: #666; font-size: 14px;">
            Questions? Contact support@toolhub.com
          </p>
        </div>
      `
    });
    console.log(`Payment confirmation email sent to ${user.email}`);
  } catch (error) {
    console.error('Failed to send payment confirmation email:', error);
  }
};

/**
 * Send subscription cancellation email
 */
export const sendCancellationEmail = async (user, subscription) => {
  if (!transporter) {
    console.log('Email service not configured. Skipping cancellation email.');
    return;
  }

  try {
    await transporter.sendMail({
      from: `"ToolHub" <${process.env.SMTP_FROM || 'noreply@toolhub.com'}>`,
      to: user.email,
      subject: 'Subscription Cancelled - ToolHub',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">Subscription Cancelled</h2>
          <p>Hi ${user.name},</p>
          <p>Your premium subscription has been cancelled. You will retain premium benefits until <strong>${new Date(subscription.currentPeriodEnd).toLocaleDateString('en-IN')}</strong>.</p>

          <h3>What Changes:</h3>
          <ul>
            <li>✅ Premium features remain active until ${new Date(subscription.currentPeriodEnd).toLocaleDateString('en-IN')}</li>
            <li>❌ After that date, you'll return to Free plan</li>
            <li>💾 Your file history will be preserved (Premium users only)</li>
          </ul>

          <p style="margin-top: 20px;">
            <a href="${process.env.CLIENT_URL || 'http://localhost:5173'}/pricing" style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px;">
              Re-subscribe
            </a>
          </p>

          <p style="margin-top: 20px;">We're sorry to see you go. Let us know why at feedback@toolhub.com</p>
        </div>
      `
    });
    console.log(`Cancellation email sent to ${user.email}`);
  } catch (error) {
    console.error('Failed to send cancellation email:', error);
  }
};
