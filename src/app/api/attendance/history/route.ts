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
    const user = await requireRole(req, ["EMPLOYEE", "APPROVER", "ADMIN"]);
    const { searchParams } = new URL(req.url);
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const limit = parseInt(searchParams.get("limit") || "50");
    const employeeId = searchParams.get("employeeId");

    // Build where clause
    const whereClause: any = {};
    if (user.role === "EMPLOYEE") {
      whereClause.userId = user.id;
    } else if (employeeId) {
      whereClause.userId = employeeId;
    }
    if (startDate && endDate) {
      whereClause.date = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    // Fetch attendance records
    const attendances = await prisma.attendance.findMany({
      where: whereClause,
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { date: "desc" },
      take: limit,
    });

    // Stats (optional)
    const stats = {
      totalDays: attendances.length,
      validEntries: attendances.filter(a => a.status === "VALID").length,
      invalidEntries: attendances.filter(a => a.status === "INVALID").length,
      totalHours: attendances.reduce((sum, a) => sum + (a.totalHours || 0), 0),
      averageHours:
        attendances.length > 0
          ? attendances.reduce((sum, a) => sum + (a.totalHours || 0), 0) / attendances.length
          : 0,
    };

    return NextResponse.json({
      success: true,
      data: { attendances, stats },
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 401 }
      );
    }
    console.error("Get attendance history error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to get attendance history" },
      { status: 500 }
    );
  }
}
