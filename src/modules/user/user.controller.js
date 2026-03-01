import { Router } from "express";
import * as userService from "./user.service.js";
import { uploadProfilePicture } from "../../common/utils/multer.config.js";

const router = Router();

router.get("/:id", async (req, res, next) => {
  try {
    const user = await userService.profile(req.params.id);
    res.status(200).json({
      statusCode: 200,
      message: "Profile fetched successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
});

router.post(
  "/:id/upload-picture",
  uploadProfilePicture,
  async (req, res, next) => {
    try {
      console.log("DEBUG: Upload endpoint reached. req.file:", req.file);
      console.log("DEBUG: Request headers:", req.headers);
      console.log("DEBUG: Request body:", req.body);
      const result = await userService.uploadProfilePicture(
        req.params.id,
        req.file,
      );
      res.status(200).json({
        statusCode: 200,
        message: result.message,
        data: {
          filePath: result.filePath,
          user: result.user,
        },
      });
    } catch (error) {
      next(error);
    }
  },
);

export default router;
