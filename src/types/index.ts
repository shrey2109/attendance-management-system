export interface User {
  id: string;
  email: string;
  name: string;
  role: "EMPLOYEE" | "APPROVER" | "ADMIN";
  createdAt: string;
  updatedAt: string;
}

export interface Location {
  latitude: number;
  longitude: number;
  address?: string;
}

export interface Attendance {
  id: string;
  userId: string;
  date: string;
  inTime: string | null;
  outTime: string | null;
  inLocation: Location | null;
  outLocation: Location | null;
  inPhoto: string | null;
  outPhoto: string | null;
  status: "VALID" | "INVALID" | "PENDING";
  totalHours: number | null;
  createdAt: string;
  updatedAt: string;
  user?: User;
}

export interface AttendanceRequest {
  id: string;
  attendanceId: string;
  userId: string;
  requestType:
    | "IN_TIME_CORRECTION"
    | "OUT_TIME_CORRECTION"
    | "BOTH_TIME_CORRECTION"
    | "MISSING_OUT_TIME";
  requestedInTime: string | null;
  requestedOutTime: string | null;
  currentInTime: string | null;
  currentOutTime: string | null;
  reason: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  approvedById: string | null;
  approverComments: string | null;
  createdAt: string;
  updatedAt: string;
  user?: User;
  approvedBy?: User;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface AttendanceFilters {
  employeeId?: string;
  startDate?: string;
  endDate?: string;
  status?: "VALID" | "INVALID" | "PENDING";
}

export interface AttendanceStats {
  totalDays: number;
  presentDays: number;
  validEntries: number;
  invalidEntries: number;
  totalHours: number;
  averageHours: number;
}
