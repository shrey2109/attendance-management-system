import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { formatDate } from "@/lib/utils";
import { AuthError } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    const { location, photo } = await req.json();

    const today = new Date();
    const dateString = formatDate(today);

    // Check if user already has an attendance record for today
    const existingAttendance = await prisma.attendance.findUnique({
      where: {
        userId_date: {
          userId: user.id,
          date: new Date(dateString),
        },
      },
    });

    if (existingAttendance && existingAttendance.inTime) {
      return NextResponse.json(
        { success: false, error: "Already marked in for today" },
        { status: 400 }
      );
    }

    // Create or update attendance record
    const attendance = await prisma.attendance.upsert({
      where: {
        userId_date: {
          userId: user.id,
          date: new Date(dateString),
        },
      },
      update: {
        inTime: today,
        inLocation: location,
        inPhoto: photo,
        status: "VALID",
      },
      create: {
        userId: user.id,
        date: new Date(dateString),
        inTime: today,
        inLocation: location,
        inPhoto: photo,
        status: "VALID",
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: attendance,
      message: "Marked in successfully",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 401 }
      );
    }
    console.error("Mark in error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to mark in" },
      { status: 500 }
    );
  }
}
