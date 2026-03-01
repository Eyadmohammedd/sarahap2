import {
  generateHash,
  compareHash,
} from "../../common/utils/Security/hash.security.js";

import { generateEncryption } from "../../common/utils/Security/encryption.security.js";

import {
  generateAccessToken,
  generateRefreshToken,
} from "../../common/utils/Security/token.security.js";

import {
  sendOtpEmail,
  sendWelcomeEmail,
  generateOTP,
} from "./email.service.js";

import {
  findOne,
  create,
  findOneAndUpdate,
} from "../../DB/model/database.repository.js";

import { User } from "../../DB/model/user.model.js";
import { OTP_TTL, MAX_OTP_ATTEMPTS } from "../../../config/config.service.js";

export const signup = async (inputs) => {
  const { firstName, lastName, email, password, phone } = inputs;

  const existingUser = await findOne({
    model: User,
    filter: { email },
  });

  if (existingUser) {
    throw new Error("Email already exists");
  }

  try {
    const hashedPassword = await generateHash(password);
    const encryptedPhone = await generateEncryption(phone);
    const otp = generateOTP();
    const hashedOtp = await generateHash(otp.toString());
    const otpExpires = new Date(Date.now() + OTP_TTL);

    const user = await create({
      model: User,
      data: {
        firstName,
        lastName,
        email,
        password: hashedPassword,
        phone: JSON.stringify(encryptedPhone),
        otp: hashedOtp,
        otpExpires,
        isVerified: false,
        otpAttempts: 0,
      },
    });

    // Send OTP email
    await sendOtpEmail(email, otp);

    return {
      message: "Signup successful! Check your email for the OTP code.",
      email,
    };
  } catch (error) {
    throw new Error(`Signup failed: ${error.message}`);
  }
};

export const resendOtp = async (email) => {
  try {
    const user = await findOne({
      model: User,
      filter: { email },
    });

    if (!user) {
      throw new Error("User not found");
    }

    if (user.isVerified) {
      throw new Error("Account already verified");
    }

    const otp = generateOTP();
    const hashedOtp = await generateHash(otp.toString());
    const otpExpires = new Date(Date.now() + OTP_TTL);

    await findOneAndUpdate({
      model: User,
      filter: { email },
      update: {
        otp: hashedOtp,
        otpExpires,
        otpAttempts: 0,
      },
    });

    await sendOtpEmail(email, otp);

    return { message: "OTP resent successfully" };
  } catch (error) {
    throw new Error(`Resend OTP failed: ${error.message}`);
  }
};

export const verifyOtp = async ({ email, otp }) => {
  try {
    const user = await findOne({
      model: User,
      filter: { email },
    });

    if (!user) {
      throw new Error("User not found");
    }

    if (user.isVerified) {
      throw new Error("Account already verified");
    }

    if (user.otpAttempts >= MAX_OTP_ATTEMPTS) {
      throw new Error(
        `Maximum OTP attempts exceeded. Please request a new OTP.`,
      );
    }

    if (new Date() > user.otpExpires) {
      throw new Error("OTP expired. Please request a new OTP.");
    }

    const isOtpValid = await compareHash(otp, user.otp);

    if (!isOtpValid) {
      await findOneAndUpdate({
        model: User,
        filter: { email },
        update: {
          otpAttempts: user.otpAttempts + 1,
        },
      });

      throw new Error(
        `Invalid OTP. Attempts remaining: ${MAX_OTP_ATTEMPTS - user.otpAttempts - 1}`,
      );
    }

    // Update user as verified
    await findOneAndUpdate({
      model: User,
      filter: { email },
      update: {
        isVerified: true,
        otp: null,
        otpExpires: null,
        otpAttempts: 0,
      },
    });

    await sendWelcomeEmail(email, user.firstName);

    return {
      message: "Email verified successfully! You can now log in.",
      email,
    };
  } catch (error) {
    throw new Error(`OTP verification failed: ${error.message}`);
  }
};

export const login = async ({ email, password }) => {
  try {
    const user = await findOne({
      model: User,
      filter: { email },
    });

    if (!user) {
      throw new Error("Email not found");
    }

    if (!user.isVerified) {
      throw new Error("Please verify your email first");
    }

    const isPasswordValid = await compareHash(password, user.password);

    if (!isPasswordValid) {
      throw new Error("Incorrect password");
    }

    const accessToken = generateAccessToken({
      id: user._id,
      email: user.email,
    });

    const refreshToken = generateRefreshToken({
      id: user._id,
    });

    return {
      message: "Login successful",
      accessToken,
      refreshToken,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
      },
    };
  } catch (error) {
    throw new Error(`Login failed: ${error.message}`);
  }
};
