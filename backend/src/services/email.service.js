const { Resend } = require('resend');
const path = require('path');

// Initialize Resend with the API key from environment variables
const resend = new Resend(process.env.RESEND_API_KEY);

/**
 * Sends a verification email to a new user using the Resend API.
 * It uses the original HTML styling and content for consistency.
 * @param {string} userEmail - The email address of the user to send the email to.
 * @param {string} token - The raw verification token to be sent to the user.
 * @returns {Promise<void>}
 */
async function sendVerificationEmail(userEmail, token) {
  // The verification URL your user will click
  const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${token}`;

  try {
    await resend.emails.send({
      from: "onboarding@resend.dev",
      to: userEmail,
      subject: 'Welcome! Confirm your Centsimple account',
      html: `
        <div style="font-family: sans-serif; padding: 20px; text-align: center;">
        <img src="cid:logo-image" alt="Centsimple Logo" style="width: 72px; height: 72px; margin-bottom: 20px;" />  
        <h2 style="color: #333;">Welcome to Centsimple!</h2>
          <p style="color: #555; font-size: 16px;">
            Please click the button below to confirm your email address and activate your account.
          </p>
          <a href="${verificationUrl}" style="display: inline-block; padding: 12px 24px; margin: 20px 0; font-size: 16px; color: white; background-color: #6750a4; text-decoration: none; border-radius: 9999px;">
            Confirm Email Address
          </a>
          <p style="color: #888; font-size: 12px;">
            If you did not create an account, you can safely ignore this email.
          </p>
        </div>
      `,
      attachments: [
        {
          filename: 'logo.png',
          path: 'https://centsimple.app/apple-touch-icon.png',
          contentId: 'logo-image', // This ID must match the cid in the img src
        },
      ],
    });
    console.log(`Verification email sent to ${userEmail}`);
  } catch (error) {
    console.error('Error sending verification email:', error);
    throw error;
  }
}

module.exports = {
  sendVerificationEmail,
};
