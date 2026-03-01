import jwt from "jsonwebtoken";
import {
  JWT_ACCESS_SECRET,
  JWT_REFRESH_SECRET,
  JWT_ACCESS_EXPIRE,
  JWT_REFRESH_EXPIRE,
  JWT_OTP_SECRET,
} from "../../../../config/config.service.js";

export const generateAccessToken = (payload) => {
  if (!JWT_ACCESS_SECRET) {
    throw new Error(
      "JWT_ACCESS_SECRET not configured. Set it in environment variables.",
    );
  }

  return jwt.sign(payload, JWT_ACCESS_SECRET, {
    expiresIn: JWT_ACCESS_EXPIRE,
  });
};

export const generateRefreshToken = (payload) => {
  if (!JWT_REFRESH_SECRET) {
    throw new Error(
      "JWT_REFRESH_SECRET not configured. Set it in environment variables.",
    );
  }

  return jwt.sign(payload, JWT_REFRESH_SECRET, {
    expiresIn: JWT_REFRESH_EXPIRE,
  });
};

export const generateOtpToken = (payload) => {
  if (!JWT_OTP_SECRET) {
    throw new Error(
      "JWT_OTP_SECRET not configured. Set it in environment variables.",
    );
  }

  return jwt.sign(payload, JWT_OTP_SECRET, {
    expiresIn: "5m",
  });
};

export const verifyAccessToken = (token) => {
  if (!JWT_ACCESS_SECRET) {
    throw new Error(
      "JWT_ACCESS_SECRET not configured. Set it in environment variables.",
    );
  }

  return jwt.verify(token, JWT_ACCESS_SECRET);
};

export const verifyRefreshToken = (token) => {
  if (!JWT_REFRESH_SECRET) {
    throw new Error(
      "JWT_REFRESH_SECRET not configured. Set it in environment variables.",
    );
  }

  return jwt.verify(token, JWT_REFRESH_SECRET);
};

export const verifyOtpToken = (token) => {
  if (!JWT_OTP_SECRET) {
    throw new Error(
      "JWT_OTP_SECRET not configured. Set it in environment variables.",
    );
  }

  return jwt.verify(token, JWT_OTP_SECRET);
};
