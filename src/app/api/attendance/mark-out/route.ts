export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { formatDate, calculateTotalHours } from "@/lib/utils";
import { AuthError } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    const { location, photo } = await req.json();

    const today = new Date();
    const dateString = formatDate(today);

    // Find existing attendance record for today
    const existingAttendance = await prisma.attendance.findUnique({
      where: {
        userId_date: {
          userId: user.id,
          date: new Date(dateString),
        },
      },
    });

    if (!existingAttendance || !existingAttendance.inTime) {
      return NextResponse.json(
        { success: false, error: "No in-time record found for today" },
        { status: 400 }
      );
    }

    if (existingAttendance.outTime) {
      return NextResponse.json(
        { success: false, error: "Already marked out for today" },
        { status: 400 }
      );
    }

    // Calculate total hours
    const totalHours = calculateTotalHours(existingAttendance.inTime, today);

    // Update attendance record
    const attendance = await prisma.attendance.update({
      where: { id: existingAttendance.id },
      data: {
        outTime: today,
        outLocation: location,
        outPhoto: photo,
        totalHours,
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
      message: "Marked out successfully",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 401 }
      );
    }
    console.error("Mark out error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to mark out" },
      { status: 500 }
    );
  }
}
