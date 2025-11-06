import { Request, Response } from "express";
import prisma from "../prismaClient";

// Create new service schedule (Admin only)
export const createSchedule = async (req: Request, res: Response) => {
  try {
    const { title, description, activityDate, location, status } = req.body;
    const createdById = req.user!.id;

    const schedule = await prisma.serviceSchedule.create({
      data: {
        title,
        description,
        activityDate: new Date(activityDate),
        location,
        status: status || "UPCOMING",
        createdById,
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

    res.status(201).json({
      status: "success",
      message: "Service schedule created successfully",
      data: { schedule },
    });
  } catch (error) {
    console.error("Create schedule error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to create schedule",
    });
  }
};

// Get all service schedules
export const getAllSchedules = async (req: Request, res: Response) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {};
    if (status) {
      where.status = status;
    }

    const total = await prisma.serviceSchedule.count({ where });

    const schedules = await prisma.serviceSchedule.findMany({
      where,
      include: {
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      skip,
      take: Number(limit),
      orderBy: { activityDate: "desc" },
    });

    res.status(200).json({
      status: "success",
      data: {
        schedules,
        pagination: {
          total,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(total / Number(limit)),
        },
      },
    });
  } catch (error) {
    console.error("Get schedules error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch schedules",
    });
  }
};

// Get upcoming schedules
export const getUpcomingSchedules = async (req: Request, res: Response) => {
  try {
    const schedules = await prisma.serviceSchedule.findMany({
      where: {
        status: "UPCOMING",
        activityDate: {
          gte: new Date(),
        },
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
      orderBy: { activityDate: "asc" },
      take: 10,
    });

    res.status(200).json({
      status: "success",
      data: { schedules },
    });
  } catch (error) {
    console.error("Get upcoming schedules error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch upcoming schedules",
    });
  }
};

// Get completed schedules
export const getCompletedSchedules = async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where = { status: "COMPLETED" as const };
    const total = await prisma.serviceSchedule.count({ where });

    const schedules = await prisma.serviceSchedule.findMany({
      where,
      include: {
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      skip,
      take: Number(limit),
      orderBy: { activityDate: "desc" },
    });

    res.status(200).json({
      status: "success",
      data: {
        schedules,
        pagination: {
          total,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(total / Number(limit)),
        },
      },
    });
  } catch (error) {
    console.error("Get completed schedules error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch completed schedules",
    });
  }
};

// Get single schedule by ID
export const getScheduleById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const schedule = await prisma.serviceSchedule.findUnique({
      where: { id },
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

    if (!schedule) {
      return res.status(404).json({
        status: "error",
        message: "Schedule not found",
      });
    }

    res.status(200).json({
      status: "success",
      data: { schedule },
    });
  } catch (error) {
    console.error("Get schedule error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch schedule",
    });
  }
};

// Update service schedule (Admin only)
export const updateSchedule = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { title, description, activityDate, location, status } = req.body;

    const schedule = await prisma.serviceSchedule.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(description && { description }),
        ...(activityDate && { activityDate: new Date(activityDate) }),
        ...(location !== undefined && { location }),
        ...(status && { status }),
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
      message: "Schedule updated successfully",
      data: { schedule },
    });
  } catch (error) {
    console.error("Update schedule error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to update schedule",
    });
  }
};

// Delete service schedule (Admin only)
export const deleteSchedule = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.serviceSchedule.delete({
      where: { id },
    });

    res.status(200).json({
      status: "success",
      message: "Schedule deleted successfully",
    });
  } catch (error) {
    console.error("Delete schedule error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to delete schedule",
    });
  }
};
