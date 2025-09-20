import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import {
  format,
  differenceInHours,
  startOfDay,
  endOfDay,
  parseISO,
} from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const formatDate = (date: Date | string): string => {
  return format(new Date(date), "yyyy-MM-dd");
};

export const formatTime = (date: Date | string): string => {
  return format(new Date(date), "HH:mm:ss");
};

export const formatDateTime = (date: Date | string): string => {
  return format(new Date(date), "dd/MM/yyyy HH:mm");
};

export const calculateTotalHours = (
  inTime: Date | string,
  outTime: Date | string
): number => {
  const start = new Date(inTime);
  const end = new Date(outTime);
  const diffInMs = end.getTime() - start.getTime();
  return parseFloat((diffInMs / (1000 * 60 * 60)).toFixed(2));
};

export const isValidEntry = (
  inTime: Date | string,
  outTime?: Date | string | null
): boolean => {
  const windowHours = parseInt(process.env.INVALID_ENTRY_WINDOW_HOURS || "10");
  const now = new Date();
  const inDateTime = new Date(inTime);

  // If outTime exists, it's valid
  if (outTime) return true;

  // If inTime is more than window hours ago without outTime, it's invalid
  const hoursElapsed = differenceInHours(now, inDateTime);
  return hoursElapsed < windowHours;
};

export const canRequestCorrection = (date: Date | string): boolean => {
  const windowDays = parseInt(
    process.env.CORRECTION_REQUEST_WINDOW_DAYS || "7"
  );
  const now = new Date();
  const attendanceDate = new Date(date);
  const daysDiff = differenceInHours(now, attendanceDate) / 24;
  return daysDiff <= windowDays;
};

export const saveBase64Image = async (
  base64Data: string,
  fileName: string
): Promise<string> => {
  // Remove data:image/jpeg;base64, prefix if it exists
  const base64Image = base64Data.replace(/^data:image\/\w+;base64,/, "");

  // In a real application, you would save this to a file system or cloud storage
  // For demo purposes, we'll return a mock path
  return `/uploads/photos/${fileName}`;
};

export const getCurrentLocation = (): Promise<GeolocationPosition> => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocation is not supported by this browser."));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => resolve(position),
      (error) => reject(error),
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  });
};

export const reverseGeocode = async (
  latitude: number,
  longitude: number
): Promise<string> => {
  // In a real application, you would use a geocoding service like Google Maps API
  // For demo purposes, we'll return a mock address
  return `Address for ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
};

export const validateTimeEntry = (
  inTime?: string,
  outTime?: string
): string | null => {
  if (!inTime && !outTime) {
    return "Either in-time or out-time is required";
  }

  if (inTime && outTime) {
    const inDateTime = new Date(inTime);
    const outDateTime = new Date(outTime);

    if (outDateTime <= inDateTime) {
      return "Out-time must be after in-time";
    }

    const diffInHours = differenceInHours(outDateTime, inDateTime);
    if (diffInHours > 24) {
      return "Time difference cannot exceed 24 hours";
    }
  }

  return null;
};
