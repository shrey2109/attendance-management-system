import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { calculateTotalHours } from "@/lib/utils";
import { AuthError } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const user = await requireRole(req, ["APPROVER", "ADMIN"]);
    const { requestId, action, comments } = await req.json();

    if (!requestId || !action || !["APPROVED", "REJECTED"].includes(action)) {
      return NextResponse.json(
        { success: false, error: "Invalid request data" },
        { status: 400 }
      );
    }

    // Get the correction request
    const correctionRequest = await prisma.attendanceRequest.findUnique({
      where: { id: requestId },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    if (!correctionRequest) {
      return NextResponse.json(
        { success: false, error: "Correction request not found" },
        { status: 404 }
      );
    }

    if (correctionRequest.status !== "PENDING") {
      return NextResponse.json(
        { success: false, error: "Request has already been processed" },
        { status: 400 }
      );
    }

    // Update the request status
    const updatedRequest = await prisma.attendanceRequest.update({
      where: { id: requestId },
      data: {
        status: action,
        approvedById: user.id,
        approverComments: comments || null,
      },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
        approvedBy: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    // If approved, update the attendance record
    if (action === "APPROVED") {
      const updateData: any = {};

      if (correctionRequest.requestedInTime) {
        updateData.inTime = correctionRequest.requestedInTime;
      }

      if (correctionRequest.requestedOutTime) {
        updateData.outTime = correctionRequest.requestedOutTime;
      }

      // Recalculate total hours if both times are present
      const attendance = await prisma.attendance.findUnique({
        where: { id: correctionRequest.attendanceId },
      });

      if (attendance) {
        const newInTime = updateData.inTime || attendance.inTime;
        const newOutTime = updateData.outTime || attendance.outTime;

        if (newInTime && newOutTime) {
          updateData.totalHours = calculateTotalHours(newInTime, newOutTime);
        }

        // Update attendance status to valid if it was invalid
        updateData.status = "VALID";
      }

      await prisma.attendance.update({
        where: { id: correctionRequest.attendanceId },
        data: updateData,
      });
    }

    return NextResponse.json({
      success: true,
      data: updatedRequest,
      message: `Correction request ${action.toLowerCase()} successfully`,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 401 }
      );
    }
    console.error("Approve correction error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to process correction request" },
      { status: 500 }
    );
  }
}
