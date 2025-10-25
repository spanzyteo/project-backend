import { Request, Response } from "express";
import prisma from "../prismaClient";
import { uploadToCloudinary, deleteFromCloudinary } from "../utils/upload";

// Create new announcement (Admin only)
export const createAnnouncement = async (req: Request, res: Response) => {
  try {
    const { title, message } = req.body;
    const createdById = req.user!.id;

    // Handle announcement image upload if provided
    let imageUrl;
    if (req.file) {
      const uploadResult = await uploadToCloudinary(
        req.file.buffer,
        "announcements"
      );
      imageUrl = uploadResult.url;
    }

    const announcement = await prisma.announcement.create({
      data: {
        title,
        message,
        imageUrl,
        createdById,
      },
      include: {
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });

    res.status(201).json({
      status: "success",
      message: "Announcement created successfully",
      data: { announcement },
    });
  } catch (error) {
    console.error("Create announcement error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to create announcement",
    });
  }
};

// Get all announcements
export const getAllAnnouncements = async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const total = await prisma.announcement.count();

    const announcements = await prisma.announcement.findMany({
      include: {
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            profileImage: true,
          },
        },
      },
      skip,
      take: Number(limit),
      orderBy: { createdAt: "desc" },
    });

    res.status(200).json({
      status: "success",
      data: {
        announcements,
        pagination: {
          total,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(total / Number(limit)),
        },
      },
    });
  } catch (error) {
    console.error("Get announcements error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch announcements",
    });
  }
};

// Get single announcement by ID
export const getAnnouncementById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const announcement = await prisma.announcement.findUnique({
      where: { id },
      include: {
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            profileImage: true,
          },
        },
      },
    });

    if (!announcement) {
      return res.status(404).json({
        status: "error",
        message: "Announcement not found",
      });
    }

    res.status(200).json({
      status: "success",
      data: { announcement },
    });
  } catch (error) {
    console.error("Get announcement error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch announcement",
    });
  }
};

// Update announcement (Admin only)
export const updateAnnouncement = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { title, message } = req.body;

    // Check if announcement exists
    const existingAnnouncement = await prisma.announcement.findUnique({
      where: { id },
      select: { imageUrl: true },
    });

    if (!existingAnnouncement) {
      return res.status(404).json({
        status: "error",
        message: "Announcement not found",
      });
    }

    // Handle new image upload if provided
    let imageUrl;
    if (req.file) {
      const uploadResult = await uploadToCloudinary(
        req.file.buffer,
        "announcements"
      );
      imageUrl = uploadResult.url;

      // Delete old image if exists
      if (existingAnnouncement.imageUrl) {
        const publicId = existingAnnouncement.imageUrl
          .split("/")
          .slice(-2)
          .join("/")
          .split(".")[0];
        await deleteFromCloudinary(`alumni-system/announcements/${publicId}`);
      }
    }

    const updatedAnnouncement = await prisma.announcement.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(message && { message }),
        ...(imageUrl && { imageUrl }),
      },
      include: {
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    res.status(200).json({
      status: "success",
      message: "Announcement updated successfully",
      data: { announcement: updatedAnnouncement },
    });
  } catch (error) {
    console.error("Update announcement error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to update announcement",
    });
  }
};

// Delete announcement (Admin only)
export const deleteAnnouncement = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Check if announcement exists
    const announcement = await prisma.announcement.findUnique({
      where: { id },
      select: { imageUrl: true },
    });

    if (!announcement) {
      return res.status(404).json({
        status: "error",
        message: "Announcement not found",
      });
    }

    // Delete image from Cloudinary if exists
    if (announcement.imageUrl) {
      const publicId = announcement.imageUrl
        .split("/")
        .slice(-2)
        .join("/")
        .split(".")[0];
      await deleteFromCloudinary(`alumni-system/announcements/${publicId}`);
    }

    await prisma.announcement.delete({
      where: { id },
    });

    res.status(200).json({
      status: "success",
      message: "Announcement deleted successfully",
    });
  } catch (error) {
    console.error("Delete announcement error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to delete announcement",
    });
  }
};
