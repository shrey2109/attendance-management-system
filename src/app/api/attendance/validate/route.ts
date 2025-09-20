export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { isValidEntry } from "@/lib/utils";
import { AuthError } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    await requireRole(req, ["APPROVER", "ADMIN"]);

    const windowHours = parseInt(
      process.env.INVALID_ENTRY_WINDOW_HOURS || "10"
    );
    const cutoffDate = new Date();
    cutoffDate.setHours(cutoffDate.getHours() - windowHours);

    // Find all attendance records with inTime but no outTime, older than the window
    const invalidEntries = await prisma.attendance.findMany({
      where: {
        inTime: {
          not: null,
          lt: cutoffDate,
        },
        outTime: null,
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

    // Update all invalid entries
    const updateResult = await prisma.attendance.updateMany({
      where: {
        id: {
          in: invalidEntries.map((entry: any) => entry.id),
        },
      },
      data: {
        status: "INVALID",
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        invalidatedCount: updateResult.count,
        invalidEntries,
      },
      message: `Marked ${updateResult.count} entries as invalid`,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 401 }
      );
    }
    console.error("Validate entries error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to validate entries" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    await requireRole(req, ["APPROVER", "ADMIN"]);

    const windowHours = parseInt(
      process.env.INVALID_ENTRY_WINDOW_HOURS || "10"
    );
    const cutoffDate = new Date();
    cutoffDate.setHours(cutoffDate.getHours() - windowHours);

    // Get entries that would be marked invalid
    const potentiallyInvalidEntries = await prisma.attendance.findMany({
      where: {
        inTime: {
          not: null,
          lt: cutoffDate,
        },
        outTime: null,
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
      orderBy: {
        inTime: "desc",
      },
    });

    return NextResponse.json({
      success: true,
      data: potentiallyInvalidEntries,
      message: `Found ${potentiallyInvalidEntries.length} entries that would be marked invalid`,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 401 }
      );
    }
    console.error("Get invalid entries error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to get invalid entries" },
      { status: 500 }
    );
  }
}
