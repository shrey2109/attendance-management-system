'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Navigation } from '@/components/Navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { User, Attendance } from '@/types';
import { formatDateTime, formatTime } from '@/lib/utils';
import { apiClient } from '@/lib/apiClient';

export default function ApproverDashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [employees, setEmployees] = useState<User[]>([]);
  const [attendances, setAttendances] = useState<Attendance[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<string>('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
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
    if (!['APPROVER', 'ADMIN'].includes(parsedUser.role)) {
      router.push('/login');
      return;
    }

    setUser(parsedUser);
    fetchEmployees();
    fetchAttendances();
  }, [router]);

  const fetchEmployees = async () => {
    try {
      const data = await apiClient.get('/api/employees');
      if (data.success) {
        setEmployees(data.data);
      } else if (data.error && data.error.toLowerCase().includes('unauthorized')) {
        localStorage.removeItem('user');
        router.push('/login');
      }
    } catch (error) {
      localStorage.removeItem('user');
      router.push('/login');
      console.error('Error fetching employees:', error);
    }
  };

  const fetchAttendances = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedEmployee) params.append('employeeId', selectedEmployee);
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);
      params.append('limit', '50');
      const data = await apiClient.get(`/api/attendance/history?${params}`);
      if (data.success) {
        setAttendances(data.data.attendances);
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

  const handleValidateEntries = async () => {
    setIsLoading(true);
    try {
      const data = await apiClient.post('/api/attendance/validate');
      if (data.success) {
        alert(`Validated entries: ${data.data.invalidatedCount} entries marked as invalid`);
        fetchAttendances();
      } else if (data.error && data.error.toLowerCase().includes('unauthorized')) {
        localStorage.removeItem('user');
        router.push('/login');
      } else {
        alert(data.error || 'Failed to validate entries');
      }
    } catch (error) {
      localStorage.removeItem('user');
      router.push('/login');
      console.error('Validate entries error:', error);
      alert('An error occurred while validating entries');
    } finally {
      setIsLoading(false);
    }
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
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Attendance Dashboard
              </h1>
              <p className="text-gray-600 mt-2">
                Monitor and manage employee attendance records
              </p>
            </div>
            
            <Button
              onClick={handleValidateEntries}
              disabled={isLoading}
              variant="outline"
            >
              {isLoading ? 'Validating...' : 'Validate Entries'}
            </Button>
          </div>

          {/* Filters */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Filters</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Employee
                  </label>
                  <select
                    value={selectedEmployee}
                    onChange={(e) => setSelectedEmployee(e.target.value)}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  >
                    <option value="">All Employees</option>
                    {employees.map((employee) => (
                      <option key={employee.id} value={employee.id}>
                        {employee.name}
                      </option>
                    ))}
                  </select>
                </div>
                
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
                    onClick={fetchAttendances}
                    disabled={isLoading}
                    className="w-full"
                  >
                    {isLoading ? 'Loading...' : 'Apply Filters'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Attendance Records */}
          <Card>
            <CardHeader>
              <CardTitle>Attendance Records</CardTitle>
            </CardHeader>
            <CardContent>
              {attendances.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500">No attendance records found</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Employee
                        </th>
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
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {attendances.map((attendance) => (
                        <tr key={attendance.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {attendance.user?.name || 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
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