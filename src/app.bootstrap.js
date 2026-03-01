import { NODE_ENV, port } from "../config/config.service.js";
import { authRouter, userRouter } from "./modules/index.js";
import { connectDB } from "./DB/connection.db.js";
import { uploadErrorHandler } from "./common/utils/multer.config.js";

import express from "express";

async function bootstrap() {
  const app = express();

  app.use(
    express.urlencoded({
      extended: true,
      skip: (req) => req.is("multipart/form-data"),
    }),
  );
  app.use("/uploads", express.static("uploads"));
  app.use((req, res, next) => {
    const isMultipart = req.is("multipart/form-data");
    console.log(
      "DEBUG: Request received. Content-Type:",
      req.headers["content-type"],
      "Is multipart?",
      isMultipart,
    );
    if (isMultipart) {
      console.log("DEBUG: Skipping JSON parsing for multipart request");
      return next();
    }
    express.json()(req, res, next);
  });

  try {
    await connectDB();
    console.log("✓ Database connected successfully");
  } catch (error) {
    console.error("✗ Database connection failed:", error.message);
    process.exit(1);
  }

  app.get("/", (req, res) => {
    res.json({
      statusCode: 200,
      message: "Server is running",
      environment: NODE_ENV,
      timestamp: new Date().toISOString(),
    });
  });

  app.get("/api/health", (req, res) => {
    res.json({
      statusCode: 200,
      message: "API is healthy",
      timestamp: new Date().toISOString(),
    });
  });

  app.use("/auth", authRouter);
  app.use("/user", userRouter);

  app.use((req, res) => {
    res.status(404).json({
      statusCode: 404,
      message: "Route not found",
      path: req.originalUrl,
    });
  });

  app.use(uploadErrorHandler);

  app.use((error, req, res, next) => {
    const statusCode = error.statusCode || error.status || 500;
    const message = error.message || "An unexpected error occurred";

    console.error(`[ERROR] ${statusCode}: ${message}`);

    res.status(statusCode).json({
      statusCode,
      message,
      ...(NODE_ENV === "development" && {
        error: error.message,
        stack: error.stack,
      }),
      timestamp: new Date().toISOString(),
    });
  });

  app.listen(port, () => {
    console.log(`Application started on port ${port} (env: ${NODE_ENV})`);
  });
}

export default bootstrap;
