'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Navigation } from '@/components/Navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { User, Attendance } from '@/types';
import { formatTime, formatDate } from '@/lib/utils';
import { apiClient } from '@/lib/apiClient';

export default function AttendanceHistory() {
  const [user, setUser] = useState<User | null>(null);
  const [attendances, setAttendances] = useState<Attendance[]>([]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [stats, setStats] = useState({
    totalDays: 0,
    validEntries: 0,
    invalidEntries: 0,
    totalHours: 0,
    averageHours: 0,
  });
  const router = useRouter();

  useEffect(() => {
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
    
    // Set default date range (last 30 days)
    const today = new Date();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(today.getDate() - 30);
    
    setEndDate(formatDate(today));
    setStartDate(formatDate(thirtyDaysAgo));
    
    fetchAttendances(formatDate(thirtyDaysAgo), formatDate(today));
  }, [router]);

  const fetchAttendances = async (start?: string, end?: string) => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (start) params.append('startDate', start);
      if (end) params.append('endDate', end);
      params.append('limit', '50');
      const data = await apiClient.get(`/api/attendance/history?${params}`);
      if (data.success) {
        setAttendances(data.data.attendances);
        setStats(data.data.stats);
      } else if (data.error && data.error.toLowerCase().includes('unauthorized')) {
        localStorage.removeItem('user');
        router.push('/login');
      }
    } catch (error) {
      localStorage.removeItem('user');
      router.push('/login');
      console.error('Error fetching attendances:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFilter = () => {
    fetchAttendances(startDate, endDate);
  };

  const getStatusBadge = (attendance: Attendance) => {
    const status = attendance.status;
    const baseClasses = 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium';
    
    switch (status) {
      case 'VALID':
        return (
          <span className={`${baseClasses} bg-green-100 text-green-800`}>
            ✅ Valid
          </span>
        );
      case 'INVALID':
        return (
          <span className={`${baseClasses} bg-red-100 text-red-800`}>
            ❌ Invalid
          </span>
        );
      case 'PENDING':
        return (
          <span className={`${baseClasses} bg-yellow-100 text-yellow-800`}>
            ⏳ Pending
          </span>
        );
      default:
        return (
          <span className={`${baseClasses} bg-gray-100 text-gray-800`}>
            {status}
          </span>
        );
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
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">
              Attendance History
            </h1>
            <p className="text-gray-600 mt-2">
              View your attendance records and statistics
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Days</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.totalDays}</p>
                  </div>
                  <div className="text-2xl">📅</div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Valid Entries</p>
                    <p className="text-2xl font-bold text-green-600">{stats.validEntries}</p>
                  </div>
                  <div className="text-2xl">✅</div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Hours</p>
                    <p className="text-2xl font-bold text-blue-600">{stats.totalHours.toFixed(1)}h</p>
                  </div>
                  <div className="text-2xl">⏰</div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Avg Hours/Day</p>
                    <p className="text-2xl font-bold text-purple-600">{stats.averageHours.toFixed(1)}h</p>
                  </div>
                  <div className="text-2xl">📊</div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Filter Records</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Start Date
                  </label>
                  <Input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    End Date
                  </label>
                  <Input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>
                
                <div className="flex items-end">
                  <Button
                    onClick={handleFilter}
                    disabled={isLoading}
                    className="w-full"
                  >
                    {isLoading ? 'Loading...' : 'Apply Filter'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Attendance Records */}
          <Card>
            <CardHeader>
              <CardTitle>Your Attendance Records</CardTitle>
            </CardHeader>
            <CardContent>
              {attendances.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500">No attendance records found for the selected period</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Date
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          In Time
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Out Time
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Total Hours
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {attendances.map((attendance) => (
                        <tr key={attendance.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {new Date(attendance.date).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {attendance.inTime ? formatTime(attendance.inTime) : '--:--'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {attendance.outTime ? formatTime(attendance.outTime) : '--:--'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {attendance.totalHours ? `${attendance.totalHours.toFixed(2)}h` : '--'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {getStatusBadge(attendance)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {(attendance.status === 'INVALID' || !attendance.outTime) && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => router.push(`/employee/corrections?attendanceId=${attendance.id}`)}
                              >
                                Request Correction
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}