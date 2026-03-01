import {
  findOne,
  findOneAndUpdate,
} from "../../DB/model/database.repository.js";
import { User } from "../../DB/model/user.model.js";

export const profile = async (id) => {
  try {
    const user = await User.findById(id);

    if (!user) {
      throw new Error("User not found");
    }

    return user;
  } catch (error) {
    throw new Error(`Failed to fetch profile: ${error.message}`);
  }
};

export const uploadProfilePicture = async (userId, file) => {
  try {
    if (!file) {
      throw new Error("No file uploaded");
    }

    const user = await findOne({
      model: User,
      filter: { _id: userId },
    });

    if (!user) {
      throw new Error("User not found");
    }

    const filePath = `/uploads/profile-pictures/${file.filename}`;

    const updatedUser = await findOneAndUpdate({
      model: User,
      filter: { _id: userId },
      update: {
        profilePicture: filePath,
      },
    });

    return {
      message: "Profile picture uploaded successfully",
      filePath,
      user: {
        id: updatedUser._id,
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
        email: updatedUser.email,
        profilePicture: filePath,
      },
    };
  } catch (error) {
    throw new Error(`Profile picture upload failed: ${error.message}`);
  }
};

export const updateProfile = async (userId, updateData) => {
  try {
    const allowedUpdates = ["firstName", "lastName", "gender"];

    const sanitizedData = {};
    Object.keys(updateData).forEach((key) => {
      if (allowedUpdates.includes(key)) {
        sanitizedData[key] = updateData[key];
      }
    });

    const updatedUser = await findOneAndUpdate({
      model: User,
      filter: { _id: userId },
      update: sanitizedData,
    });

    if (!updatedUser) {
      throw new Error("User not found");
    }

    return {
      message: "Profile updated successfully",
      user: updatedUser,
    };
  } catch (error) {
    throw new Error(`Profile update failed: ${error.message}`);
  }
};
