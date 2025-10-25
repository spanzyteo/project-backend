import { Request, Response } from "express";
import prisma from "../prismaClient";
import { uploadToCloudinary, deleteFromCloudinary } from "../utils/upload";

// Create new event (Admin only)
export const createEvent = async (req: Request, res: Response) => {
  try {
    const { title, description, eventDate, location } = req.body;
    const createdById = req.user!.id;

    // Handle event image upload if provided
    let imageUrl;
    if (req.file) {
      const uploadResult = await uploadToCloudinary(req.file.buffer, "events");
      imageUrl = uploadResult.url;
    }

    const event = await prisma.event.create({
      data: {
        title,
        description,
        eventDate: new Date(eventDate),
        location,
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
      message: "Event created successfully",
      data: { event },
    });
  } catch (error) {
    console.error("Create event error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to create event",
    });
  }
};

// Get all events
export const getAllEvents = async (req: Request, res: Response) => {
  try {
    const { upcoming, page = 1, limit = 10 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {};

    // Filter for upcoming events
    if (upcoming === "true") {
      where.eventDate = {
        gte: new Date(),
      };
    }

    const total = await prisma.event.count({ where });

    const events = await prisma.event.findMany({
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
      orderBy: { eventDate: "desc" },
    });

    res.status(200).json({
      status: "success",
      data: {
        events,
        pagination: {
          total,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(total / Number(limit)),
        },
      },
    });
  } catch (error) {
    console.error("Get events error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch events",
    });
  }
};

// Get single event by ID
export const getEventById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const event = await prisma.event.findUnique({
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

    if (!event) {
      return res.status(404).json({
        status: "error",
        message: "Event not found",
      });
    }

    res.status(200).json({
      status: "success",
      data: { event },
    });
  } catch (error) {
    console.error("Get event error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch event",
    });
  }
};

// Update event (Admin only)
export const updateEvent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { title, description, eventDate, location } = req.body;

    // Check if event exists
    const existingEvent = await prisma.event.findUnique({
      where: { id },
      select: { imageUrl: true },
    });

    if (!existingEvent) {
      return res.status(404).json({
        status: "error",
        message: "Event not found",
      });
    }

    // Handle new image upload if provided
    let imageUrl;
    if (req.file) {
      const uploadResult = await uploadToCloudinary(req.file.buffer, "events");
      imageUrl = uploadResult.url;

      // Delete old image if exists
      if (existingEvent.imageUrl) {
        const publicId = existingEvent.imageUrl
          .split("/")
          .slice(-2)
          .join("/")
          .split(".")[0];
        await deleteFromCloudinary(`alumni-system/events/${publicId}`);
      }
    }

    const updatedEvent = await prisma.event.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(description && { description }),
        ...(eventDate && { eventDate: new Date(eventDate) }),
        ...(location && { location }),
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
      message: "Event updated successfully",
      data: { event: updatedEvent },
    });
  } catch (error) {
    console.error("Update event error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to update event",
    });
  }
};

// Delete event (Admin only)
export const deleteEvent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Check if event exists
    const event = await prisma.event.findUnique({
      where: { id },
      select: { imageUrl: true },
    });

    if (!event) {
      return res.status(404).json({
        status: "error",
        message: "Event not found",
      });
    }

    // Delete image from Cloudinary if exists
    if (event.imageUrl) {
      const publicId = event.imageUrl
        .split("/")
        .slice(-2)
        .join("/")
        .split(".")[0];
      await deleteFromCloudinary(`alumni-system/events/${publicId}`);
    }

    await prisma.event.delete({
      where: { id },
    });

    res.status(200).json({
      status: "success",
      message: "Event deleted successfully",
    });
  } catch (error) {
    console.error("Delete event error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to delete event",
    });
  }
};
