'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import { Button } from './ui/Button';
import { CameraCapture } from './CameraCapture';
import { LocationCapture } from './LocationCapture';
import { Location, Attendance } from '@/types';
import { formatTime, formatDateTime } from '@/lib/utils';

interface AttendanceCardProps {
  todayAttendance: Attendance | null;
  onMarkIn: (location: Location, photo: string) => Promise<void>;
  onMarkOut: (location: Location, photo: string) => Promise<void>;
  isLoading: boolean;
}

export function AttendanceCard({
  todayAttendance,
  onMarkIn,
  onMarkOut,
  isLoading,
}: AttendanceCardProps) {
  const [capturedLocation, setCapturedLocation] = useState<Location | null>(null);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);

  const handleMarkIn = async () => {
    if (!capturedLocation || !capturedPhoto) {
      alert('Please capture both location and photo before marking in.');
      return;
    }
    await onMarkIn(capturedLocation, capturedPhoto);
    setCapturedLocation(null);
    setCapturedPhoto(null);
  };

  const handleMarkOut = async () => {
    if (!capturedLocation || !capturedPhoto) {
      alert('Please capture both location and photo before marking out.');
      return;
    }
    await onMarkOut(capturedLocation, capturedPhoto);
    setCapturedLocation(null);
    setCapturedPhoto(null);
  };

  const canMarkIn = !todayAttendance?.inTime;
  const canMarkOut = todayAttendance?.inTime && !todayAttendance?.outTime;
  const isComplete = todayAttendance?.inTime && todayAttendance?.outTime;

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-bold text-gray-800">
          Today's Attendance
        </CardTitle>
        <p className="text-gray-600">{new Date().toDateString()}</p>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Current Status */}
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-gray-600">In Time</p>
              <p className="text-lg font-bold">
                {todayAttendance?.inTime 
                  ? formatTime(todayAttendance.inTime)
                  : '--:--'
                }
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Out Time</p>
              <p className="text-lg font-bold">
                {todayAttendance?.outTime 
                  ? formatTime(todayAttendance.outTime)
                  : '--:--'
                }
              </p>
            </div>
          </div>
          
          {todayAttendance?.totalHours && (
            <div className="mt-3 pt-3 border-t border-gray-200">
              <p className="text-sm font-medium text-gray-600">Total Hours</p>
              <p className="text-xl font-bold text-green-600">
                {todayAttendance.totalHours.toFixed(2)}h
              </p>
            </div>
          )}
        </div>

        {/* Status Badge */}
        <div className="text-center">
          {isComplete && (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
              ✅ Day Complete
            </span>
          )}
          {canMarkOut && (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">
              ⏰ Marked In - Awaiting Mark Out
            </span>
          )}
          {canMarkIn && (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
              🔔 Ready to Mark In
            </span>
          )}
        </div>

        {/* Actions */}
        {(canMarkIn || canMarkOut) && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <LocationCapture
                onLocationCapture={setCapturedLocation}
                disabled={isLoading}
              />
              <CameraCapture
                onCapture={setCapturedPhoto}
                disabled={isLoading}
              />
            </div>

            <div className="flex space-x-3">
              {canMarkIn && (
                <Button
                  onClick={handleMarkIn}
                  disabled={isLoading || !capturedLocation || !capturedPhoto}
                  className="flex-1 bg-green-600 hover:bg-green-700"
                >
                  {isLoading ? 'Processing...' : 'Mark In'}
                </Button>
              )}
              
              {canMarkOut && (
                <Button
                  onClick={handleMarkOut}
                  disabled={isLoading || !capturedLocation || !capturedPhoto}
                  className="flex-1 bg-red-600 hover:bg-red-700"
                >
                  {isLoading ? 'Processing...' : 'Mark Out'}
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Validation Status */}
        {todayAttendance?.status === 'INVALID' && (
          <div className="bg-red-50 border border-red-200 rounded-md p-3">
            <p className="text-sm font-medium text-red-800">
              ⚠️ Invalid Entry
            </p>
            <p className="text-xs text-red-600 mt-1">
              This entry was marked invalid due to missing out-time.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}