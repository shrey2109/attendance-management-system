'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Navigation } from '@/components/Navigation';
import { AttendanceCard } from '@/components/AttendanceCard';
import { User, Attendance, Location } from '@/types';
import { formatDate } from '@/lib/utils';
import { apiClient } from '@/lib/apiClient';

export default function EmployeeDashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [todayAttendance, setTodayAttendance] = useState<Attendance | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // Check if user is logged in
    const userData = localStorage.getItem('user');
    if (!userData) {
      router.push('/login');
      return;
    }

    const parsedUser = JSON.parse(userData);
    if (parsedUser.role !== 'EMPLOYEE') {
      router.push('/login');
      return;
    }

    setUser(parsedUser);
    fetchTodayAttendance();
  }, [router]);

  const fetchTodayAttendance = async () => {
    try {
      const today = formatDate(new Date());
      const data = await apiClient.get(`/api/attendance/history?startDate=${today}&endDate=${today}&limit=1`);
      if (data.success && data.data.attendances.length > 0) {
        setTodayAttendance(data.data.attendances[0]);
      } else if (data.error && data.error.toLowerCase().includes('unauthorized')) {
        localStorage.removeItem('user');
        router.push('/login');
      }
    } catch (error) {
      localStorage.removeItem('user');
      router.push('/login');
      console.error('Error fetching today\'s attendance:', error);
    }
  };

  const handleMarkIn = async (location: Location, photo: string) => {
    setIsLoading(true);
    try {
      const data = await apiClient.post('/api/attendance/mark-in', { location, photo });
      if (data.success) {
        setTodayAttendance(data.data);
        alert('Marked in successfully!');
      } else if (data.error && data.error.toLowerCase().includes('unauthorized')) {
        localStorage.removeItem('user');
        router.push('/login');
      } else {
        alert(data.error || 'Failed to mark in');
      }
    } catch (error) {
      localStorage.removeItem('user');
      router.push('/login');
      console.error('Mark in error:', error);
      alert('An error occurred while marking in');
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkOut = async (location: Location, photo: string) => {
    setIsLoading(true);
    try {
      const data = await apiClient.post('/api/attendance/mark-out', { location, photo });
      if (data.success) {
        setTodayAttendance(data.data);
        alert('Marked out successfully!');
      } else if (data.error && data.error.toLowerCase().includes('unauthorized')) {
        localStorage.removeItem('user');
        router.push('/login');
      } else {
        alert(data.error || 'Failed to mark out');
      }
    } catch (error) {
      localStorage.removeItem('user');
      router.push('/login');
      console.error('Mark out error:', error);
      alert('An error occurred while marking out');
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation user={user} />
      
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">
              Welcome back, {user.name}!
            </h1>
            <p className="text-gray-600 mt-2">
              Track your attendance and manage your time efficiently
            </p>
          </div>

          <div className="flex justify-center">
            <AttendanceCard
              todayAttendance={todayAttendance}
              onMarkIn={handleMarkIn}
              onMarkOut={handleMarkOut}
              isLoading={isLoading}
            />
          </div>

          {/* Quick Stats */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="text-2xl">📊</div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        This Month
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        Coming Soon
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="text-2xl">⏰</div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Average Hours
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        Coming Soon
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="text-2xl">✅</div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Present Days
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        Coming Soon
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}