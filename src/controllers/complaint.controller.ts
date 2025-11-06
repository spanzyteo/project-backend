import { Request, Response } from "express";
import prisma from "../prismaClient";

// Create new complaint (Alumni/Admin)
export const createComplaint = async (req: Request, res: Response) => {
  try {
    const { subject, message } = req.body;
    const createdById = req.user!.id;

    const complaint = await prisma.complaint.create({
      data: {
        subject,
        message,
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
      message: "Complaint submitted successfully",
      data: { complaint },
    });
  } catch (error) {
    console.error("Create complaint error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to submit complaint",
    });
  }
};

// Get all complaints (Admin only)
export const getAllComplaints = async (req: Request, res: Response) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {};
    if (status) {
      where.status = status;
    }

    const total = await prisma.complaint.count({ where });

    const complaints = await prisma.complaint.findMany({
      where,
      include: {
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        replies: {
          include: {
            repliedBy: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
              },
            },
          },
          orderBy: { createdAt: "asc" },
        },
      },
      skip,
      take: Number(limit),
      orderBy: { createdAt: "desc" },
    });

    res.status(200).json({
      status: "success",
      data: {
        complaints,
        pagination: {
          total,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(total / Number(limit)),
        },
      },
    });
  } catch (error) {
    console.error("Get complaints error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch complaints",
    });
  }
};

// Get user's own complaints
export const getMyComplaints = async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const { page = 1, limit = 10 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where = { createdById: userId };
    const total = await prisma.complaint.count({ where });

    const complaints = await prisma.complaint.findMany({
      where,
      include: {
        replies: {
          include: {
            repliedBy: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
              },
            },
          },
          orderBy: { createdAt: "asc" },
        },
      },
      skip,
      take: Number(limit),
      orderBy: { createdAt: "desc" },
    });

    res.status(200).json({
      status: "success",
      data: {
        complaints,
        pagination: {
          total,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(total / Number(limit)),
        },
      },
    });
  } catch (error) {
    console.error("Get my complaints error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch your complaints",
    });
  }
};

// Get single complaint by ID
export const getComplaintById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;
    const userRole = req.user!.role;

    const complaint = await prisma.complaint.findUnique({
      where: { id },
      include: {
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        replies: {
          include: {
            repliedBy: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
              },
            },
          },
          orderBy: { createdAt: "asc" },
        },
      },
    });

    if (!complaint) {
      return res.status(404).json({
        status: "error",
        message: "Complaint not found",
      });
    }

    // Only admin or the complaint creator can view
    if (userRole !== "ADMIN" && complaint.createdById !== userId) {
      return res.status(403).json({
        status: "error",
        message: "Access denied",
      });
    }

    res.status(200).json({
      status: "success",
      data: { complaint },
    });
  } catch (error) {
    console.error("Get complaint error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch complaint",
    });
  }
};

// Reply to complaint (Admin only)
export const replyToComplaint = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { message } = req.body;
    const repliedById = req.user!.id;

    // Check if complaint exists
    const complaint = await prisma.complaint.findUnique({
      where: { id },
    });

    if (!complaint) {
      return res.status(404).json({
        status: "error",
        message: "Complaint not found",
      });
    }

    const reply = await prisma.complaintReply.create({
      data: {
        message,
        complaintId: id,
        repliedById,
      },
      include: {
        repliedBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    res.status(201).json({
      status: "success",
      message: "Reply sent successfully",
      data: { reply },
    });
  } catch (error) {
    console.error("Reply to complaint error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to send reply",
    });
  }
};

// Update complaint status (Admin only)
export const updateComplaintStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const complaint = await prisma.complaint.update({
      where: { id },
      data: { status },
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

    res.status(200).json({
      status: "success",
      message: "Complaint status updated",
      data: { complaint },
    });
  } catch (error) {
    console.error("Update complaint status error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to update complaint status",
    });
  }
};

// Delete complaint (Admin only)
export const deleteComplaint = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.complaint.delete({
      where: { id },
    });

    res.status(200).json({
      status: "success",
      message: "Complaint deleted successfully",
    });
  } catch (error) {
    console.error("Delete complaint error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to delete complaint",
    });
  }
};
