'use client';

import { Suspense } from 'react';
import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Navigation } from '@/components/Navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { User, AttendanceRequest, Attendance } from '@/types';
import { formatDateTime, formatTime } from '@/lib/utils';
import { apiClient } from '@/lib/apiClient';

export default function CorrectionRequestsWrapper() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CorrectionRequests />
    </Suspense>
  );
}

function CorrectionRequests() {
  const [user, setUser] = useState<User | null>(null);
  const [requests, setRequests] = useState<AttendanceRequest[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAttendance, setSelectedAttendance] = useState<Attendance | null>(null);
  const [formData, setFormData] = useState({
    requestType: 'IN_TIME_CORRECTION',
    requestedInTime: '',
    requestedOutTime: '',
    reason: '',
  });
  
  const router = useRouter();
  const searchParams = useSearchParams();
  const attendanceId = searchParams.get('attendanceId');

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
    fetchRequests();

    // If attendanceId is provided, open the modal for that attendance
    if (attendanceId) {
      fetchAttendanceForCorrection(attendanceId);
    }
  }, [router, attendanceId]);

  const fetchRequests = async () => {
    setIsLoading(true);
    try {
      const data = await apiClient.get('/api/corrections/list');
      if (data.success) {
        setRequests(data.data.requests);
      } else if (data.error && data.error.toLowerCase().includes('unauthorized')) {
        localStorage.removeItem('user');
        router.push('/login');
      }
    } catch (error) {
      localStorage.removeItem('user');
      router.push('/login');
      console.error('Error fetching requests:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchAttendanceForCorrection = async (id: string) => {
    try {
      const data = await apiClient.get(`/api/attendance/history?limit=50`);
      if (data.success) {
        const attendance = data.data.attendances.find((a: Attendance) => a.id === id);
        if (attendance) {
          setSelectedAttendance(attendance);
          setIsModalOpen(true);
          setFormData({
            requestType: attendance.outTime ? 'BOTH_TIME_CORRECTION' : 'MISSING_OUT_TIME',
            requestedInTime: attendance.inTime ? new Date(attendance.inTime).toISOString().slice(0, 16) : '',
            requestedOutTime: attendance.outTime ? new Date(attendance.outTime).toISOString().slice(0, 16) : '',
            reason: '',
          });
        }
      } else if (data.error && data.error.toLowerCase().includes('unauthorized')) {
        localStorage.removeItem('user');
        router.push('/login');
      }
    } catch (error) {
      localStorage.removeItem('user');
      router.push('/login');
      console.error('Error fetching attendance:', error);
    }
  };

  const handleSubmitCorrection = async () => {
    if (!selectedAttendance || !formData.reason.trim()) {
      alert('Please provide a reason for the correction');
      return;
    }
    setIsLoading(true);
    try {
      const data = await apiClient.post('/api/corrections/submit', {
        attendanceId: selectedAttendance.id,
        ...formData,
      });
      if (data.success) {
        alert('Correction request submitted successfully!');
        setIsModalOpen(false);
        setSelectedAttendance(null);
        fetchRequests();
        router.replace('/employee/corrections');
      } else if (data.error && data.error.toLowerCase().includes('unauthorized')) {
        localStorage.removeItem('user');
        router.push('/login');
      } else {
        alert(data.error || 'Failed to submit correction request');
      }
    } catch (error) {
      localStorage.removeItem('user');
      router.push('/login');
      console.error('Error submitting correction:', error);
      alert('An error occurred while submitting the request');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const baseClasses = 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium';
    
    switch (status) {
      case 'PENDING':
        return (
          <span className={`${baseClasses} bg-yellow-100 text-yellow-800`}>
            ⏳ Pending
          </span>
        );
      case 'APPROVED':
        return (
          <span className={`${baseClasses} bg-green-100 text-green-800`}>
            ✅ Approved
          </span>
        );
      case 'REJECTED':
        return (
          <span className={`${baseClasses} bg-red-100 text-red-800`}>
            ❌ Rejected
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

  const getRequestTypeLabel = (type: string) => {
    switch (type) {
      case 'IN_TIME_CORRECTION':
        return 'In Time Correction';
      case 'OUT_TIME_CORRECTION':
        return 'Out Time Correction';
      case 'BOTH_TIME_CORRECTION':
        return 'Both Time Correction';
      case 'MISSING_OUT_TIME':
        return 'Missing Out Time';
      default:
        return type;
    }
  };

  const formatTime = (time: string | Date | null): string => {
    if (!time) return 'Invalid time';
    const date = typeof time === 'string' ? new Date(time) : time;
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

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
                Correction Requests
              </h1>
              <p className="text-gray-600 mt-2">
                View and manage your attendance correction requests
              </p>
            </div>
          </div>

          {/* Correction Requests */}
          <Card>
            <CardHeader>
              <CardTitle>Your Correction Requests</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="text-gray-500 mt-4">Loading...</p>
                </div>
              ) : requests.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500">No correction requests found</p>
                  <p className="text-sm text-gray-400 mt-2">
                    You can request corrections from your attendance history
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Request Type
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Current Time
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Requested Time
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Reason
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Submitted
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {requests.map((request) => (
                        <tr key={request.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {getRequestTypeLabel(request.requestType)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            <div>
                              {request.currentInTime && (
                                <div>In: {formatTime(request.currentInTime)}</div>
                              )}
                              {request.currentOutTime && (
                                <div>Out: {formatTime(request.currentOutTime)}</div>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            <div>
                              {request.requestedInTime && (
                                <div>In: {formatTime(request.requestedInTime)}</div>
                              )}
                              {request.requestedOutTime && (
                                <div>Out: {formatTime(request.requestedOutTime)}</div>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900 max-w-xs truncate">
                            {request.reason}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {getStatusBadge(request.status)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {formatDateTime(request.createdAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Correction Request Modal */}
          <Modal
            isOpen={isModalOpen}
            onClose={() => {
              setIsModalOpen(false);
              setSelectedAttendance(null);
              router.replace('/employee/corrections');
            }}
            title="Submit Correction Request"
            footer={
              <div className="flex justify-end space-x-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsModalOpen(false);
                    setSelectedAttendance(null);
                    router.replace('/employee/corrections');
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSubmitCorrection}
                  disabled={isLoading || !formData.reason.trim()}
                >
                  {isLoading ? 'Submitting...' : 'Submit Request'}
                </Button>
              </div>
            }
          >
            {selectedAttendance && (
              <div className="space-y-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-2">
                    Current Attendance Record
                  </h4>
                  <div className="text-sm text-gray-600">
                    <p>Date: {new Date(selectedAttendance!.date).toLocaleDateString()}</p>
                    <p>In Time: {formatTime(selectedAttendance?.inTime ?? null)}</p>
                    <p>Out Time: {formatTime(selectedAttendance?.outTime ?? null)}</p>
                    <p>Status: {selectedAttendance?.status}</p>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Request Type
                  </label>
                  <select
                    value={formData.requestType}
                    onChange={(e) => setFormData({ ...formData, requestType: e.target.value })}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  >
                    <option value="IN_TIME_CORRECTION">In Time Correction</option>
                    <option value="OUT_TIME_CORRECTION">Out Time Correction</option>
                    <option value="BOTH_TIME_CORRECTION">Both Time Correction</option>
                    <option value="MISSING_OUT_TIME">Missing Out Time</option>
                  </select>
                </div>

                {(['IN_TIME_CORRECTION', 'BOTH_TIME_CORRECTION'].includes(formData.requestType)) && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Requested In Time
                    </label>
                    <Input
                      type="datetime-local"
                      value={formData.requestedInTime}
                      onChange={(e) => setFormData({ ...formData, requestedInTime: e.target.value })}
                    />
                  </div>
                )}

                {(['OUT_TIME_CORRECTION', 'BOTH_TIME_CORRECTION', 'MISSING_OUT_TIME'].includes(formData.requestType)) && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Requested Out Time
                    </label>
                    <Input
                      type="datetime-local"
                      value={formData.requestedOutTime}
                      onChange={(e) => setFormData({ ...formData, requestedOutTime: e.target.value })}
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Reason for Correction *
                  </label>
                  <textarea
                    value={formData.reason}
                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                    placeholder="Please provide a detailed reason for this correction request..."
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                    rows={4}
                    required
                  />
                </div>
              </div>
            )}
          </Modal>
        </div>
      </main>
    </div>
  );
}