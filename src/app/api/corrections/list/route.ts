export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { AuthError } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    const { searchParams } = new URL(req.url);

    const status = searchParams.get("status");
    const employeeId = searchParams.get("employeeId");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");

    // Build where clause
    const whereClause: any = {};

    // If user is employee, only show their requests
    if (user.role === "EMPLOYEE") {
      whereClause.userId = user.id;
    } else if (employeeId) {
      // If user is approver/admin and specific employee is requested
      whereClause.userId = employeeId;
    }

    if (status) {
      whereClause.status = status;
    }

    const skip = (page - 1) * limit;

    // Get correction requests
    const [requests, totalCount] = await Promise.all([
      prisma.attendanceRequest.findMany({
        where: whereClause,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          approvedBy: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        skip,
        take: limit,
      }),
      prisma.attendanceRequest.count({ where: whereClause }),
    ]);

    // Get summary statistics
    const pendingCount = await prisma.attendanceRequest.count({
      where: { ...whereClause, status: "PENDING" },
    });

    const approvedCount = await prisma.attendanceRequest.count({
      where: { ...whereClause, status: "APPROVED" },
    });

    const rejectedCount = await prisma.attendanceRequest.count({
      where: { ...whereClause, status: "REJECTED" },
    });

    return NextResponse.json({
      success: true,
      data: {
        requests,
        pagination: {
          page,
          limit,
          total: totalCount,
          totalPages: Math.ceil(totalCount / limit),
        },
        summary: {
          pending: pendingCount,
          approved: approvedCount,
          rejected: rejectedCount,
          total: totalCount,
        },
      },
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 401 }
      );
    }
    console.error("Get correction requests error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to get correction requests" },
      { status: 500 }
    );
  }
}
