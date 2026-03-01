import nodemailer from "nodemailer";
import {
  EMAIL_SERVICE,
  EMAIL_USER,
  EMAIL_PASS,
  EMAIL_FROM,
} from "../../../config/config.service.js";

const transporter = nodemailer.createTransport({
  service: EMAIL_SERVICE,
  auth: {
    user: EMAIL_USER,
    pass: EMAIL_PASS,
  },
});

export const sendEmail = async (to, subject, html) => {
  try {
    if (!EMAIL_USER || !EMAIL_PASS) {
      throw new Error(
        "Email credentials not configured. Check EMAIL_USER and EMAIL_PASS in environment.",
      );
    }

    const mailOptions = {
      from: EMAIL_FROM,
      to,
      subject,
      html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`Email sent: ${info.response}`);
    return info;
  } catch (error) {
    console.error("Email sending error:", error.message);
    throw new Error(`Failed to send email: ${error.message}`);
  }
};

export const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000);
};

export const sendOtpEmail = async (email, otp) => {
  const htmlTemplate = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Email Verification</h2>
      <p>Hi there,</p>
      <p>Thank you for registering. Here's your verification code:</p>
      <div style="background-color: #f0f0f0; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0;">
        <p style="font-size: 32px; font-weight: bold; letter-spacing: 5px; margin: 0; color: #007bff;">
          ${otp}
        </p>
      </div>
      <p><strong>This code expires in 5 minutes.</strong></p>
      <p>If you didn't request this, please ignore this email.</p>
      <p>Best regards,<br>The Team</p>
    </div>
  `;

  await sendEmail(email, "Verify Your Email - OTP Code", htmlTemplate);
};

export const sendWelcomeEmail = async (email, name) => {
  const htmlTemplate = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Welcome, ${name}!</h2>
      <p>Your account has been successfully verified.</p>
      <p>You can now log in and start using our services.</p>
      <a href="https://yourapp.com/login" style="display: inline-block; background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Log In</a>
      <p>If you have any questions, feel free to contact us.</p>
      <p>Best regards,<br>The Team</p>
    </div>
  `;

  await sendEmail(email, "Welcome to Our App", htmlTemplate);
};
