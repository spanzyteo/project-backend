import { Request, Response } from "express";
import prisma from "../prismaClient";
import { uploadToCloudinary, deleteFromCloudinary } from "../utils/upload";

// Get all alumni with filters
export const getAllAlumni = async (req: Request, res: Response) => {
  try {
    const {
      graduationYear,
      department,
      search,
      page = 1,
      limit = 20,
    } = req.query;

    const skip = (Number(page) - 1) * Number(limit);

    // Build filter object
    const where: any = { role: "ALUMNI" };

    if (graduationYear) {
      where.graduationYear = parseInt(graduationYear as string);
    }

    if (department) {
      where.department = department;
    }

    if (search) {
      where.OR = [
        { firstName: { contains: search as string, mode: "insensitive" } },
        { lastName: { contains: search as string, mode: "insensitive" } },
        { email: { contains: search as string, mode: "insensitive" } },
      ];
    }

    // Get total count
    const total = await prisma.user.count({ where });

    // Get alumni
    const alumni = await prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        profileImage: true,
        graduationYear: true,
        department: true,
        degreeProgram: true,
        currentJob: true,
        company: true,
        location: true,
        bio: true,
        linkedinUrl: true,
        createdAt: true,
      },
      skip,
      take: Number(limit),
      orderBy: { createdAt: "desc" },
    });

    res.status(200).json({
      status: "success",
      data: {
        alumni,
        pagination: {
          total,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(total / Number(limit)),
        },
      },
    });
  } catch (error) {
    console.error("Get alumni error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch alumni",
    });
  }
};

// Get single user by ID
export const getUserById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        profileImage: true,
        bio: true,
        phone: true,
        graduationYear: true,
        department: true,
        degreeProgram: true,
        studentId: true,
        currentJob: true,
        company: true,
        location: true,
        linkedinUrl: true,
        role: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({
        status: "error",
        message: "User not found",
      });
    }

    res.status(200).json({
      status: "success",
      data: { user },
    });
  } catch (error) {
    console.error("Get user error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch user",
    });
  }
};

// Update user profile
export const updateProfile = async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const {
      firstName,
      lastName,
      bio,
      phone,
      currentJob,
      company,
      location,
      linkedinUrl,
      degreeProgram,
    } = req.body;

    //Handle profile image upload if provided
    let profileImageUrl;
    if (req.file) {
      const uploadResult = await uploadToCloudinary(
        req.file.buffer,
        "profiles"
      );
      profileImageUrl = uploadResult.url;

      // Delete old profile image if exists
      const oldUser = await prisma.user.findUnique({
        where: { id: userId },
        select: { profileImage: true },
      });

      if (oldUser?.profileImage) {
        // Extract public_id from URL and delete
        const publicId = oldUser.profileImage
          .split("/")
          .slice(-2)
          .join("/")
          .split(".")[0];
        await deleteFromCloudinary(`alumni-system/profiles/${publicId}`);
      }
    }

    // Update user
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(firstName && { firstName }),
        ...(lastName && { lastName }),
        ...(bio && { bio }),
        ...(phone && { phone }),
        ...(currentJob && { currentJob }),
        ...(company && { company }),
        ...(location && { location }),
        ...(linkedinUrl && { linkedinUrl }),
        ...(degreeProgram && { degreeProgram }),
        ...(profileImageUrl && { profileImage: profileImageUrl }),
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        profileImage: true,
        bio: true,
        phone: true,
        graduationYear: true,
        department: true,
        degreeProgram: true,
        currentJob: true,
        company: true,
        location: true,
        linkedinUrl: true,
        role: true,
        updatedAt: true,
      },
    });

    res.status(200).json({
      status: "success",
      message: "Profile updated successfully",
      data: { user: updatedUser },
    });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to update profile",
    });
  }
};

// Delete user (Admin only)
export const deleteUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { id },
      select: { profileImage: true },
    });

    if (!user) {
      return res.status(404).json({
        status: "error",
        message: "User not found",
      });
    }

    // Delete profile image from Cloudinary if exists
    if (user.profileImage) {
      const publicId = user.profileImage
        .split("/")
        .slice(-2)
        .join("/")
        .split(".")[0];
      await deleteFromCloudinary(`alumni-system/profiles/${publicId}`);
    }

    // Delete user
    await prisma.user.delete({
      where: { id },
    });

    res.status(200).json({
      status: "success",
      message: "User deleted successfully",
    });
  } catch (error) {
    console.error("Delete user error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to delete user",
    });
  }
};

// Get statistics (Admin only)
export const getStatistics = async (req: Request, res: Response) => {
  try {
    const totalAlumni = await prisma.user.count({
      where: { role: 'ALUMNI' },
    });

    const totalAdmins = await prisma.user.count({
      where: { role: 'ADMIN' },
    });

    const alumniByDepartment = await prisma.user.groupBy({
      by: ['department'],
      where: { role: 'ALUMNI' },
      _count: true,
    });

    const alumniByYear = await prisma.user.groupBy({
      by: ['graduationYear'],
      where: { role: 'ALUMNI' },
      _count: true,
      orderBy: { graduationYear: 'desc' },
    });

    res.status(200).json({
      status: 'success',
      data: {
        totalAlumni,
        totalAdmins,
        alumniByDepartment,
        alumniByYear,
      },
    });
  } catch (error) {
    console.error('Get statistics error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch statistics',
    });
  }
};