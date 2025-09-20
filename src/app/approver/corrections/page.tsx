'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Navigation } from '@/components/Navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { User, AttendanceRequest } from '@/types';
import { formatDateTime, formatTime } from '@/lib/utils';

export default function ApproverCorrections() {
  const [user, setUser] = useState<User | null>(null);
  const [requests, setRequests] = useState<AttendanceRequest[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<AttendanceRequest | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [comments, setComments] = useState('');
  const [statusFilter, setStatusFilter] = useState('PENDING');
  
  const router = useRouter();

  useEffect(() => {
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
    fetchRequests();
  }, [router, statusFilter]);

  const getAuthHeaders = (): Record<string, string> => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    const userData = localStorage.getItem('user');
    if (userData) {
      const user = JSON.parse(userData);
      if (user.token) {
        headers['Authorization'] = `Bearer ${user.token}`;
      }
    }

    return headers;
  };

  const fetchRequests = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.append('status', statusFilter);
      params.append('limit', '50');

      const response = await fetch(`/api/corrections/list?${params}`, {
        method: 'GET',
        headers: getAuthHeaders(),
        credentials: 'include',
      });
      const data = await response.json();
      
      if (data.success) {
        setRequests(data.data.requests);
      }
    } catch (error) {
      console.error('Error fetching requests:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApproveReject = async (action: 'APPROVED' | 'REJECTED') => {
    if (!selectedRequest) return;

    setIsLoading(true);
    try {
      const response = await fetch('/api/corrections/approve', {
        method: 'POST',
        headers: getAuthHeaders(),
        credentials: 'include',
        body: JSON.stringify({
          requestId: selectedRequest.id,
          action,
          comments: comments.trim() || undefined,
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        alert(`Request ${action.toLowerCase()} successfully!`);
        setIsModalOpen(false);
        setSelectedRequest(null);
        setComments('');
        fetchRequests();
      } else {
        alert(data.error || `Failed to ${action.toLowerCase()} request`);
      }
    } catch (error) {
      console.error(`Error ${action.toLowerCase()} request:`, error);
      alert(`An error occurred while ${action.toLowerCase()} the request`);
    } finally {
      setIsLoading(false);
    }
  };

  const openRequestModal = (request: AttendanceRequest) => {
    setSelectedRequest(request);
    setComments(request.approverComments || '');
    setIsModalOpen(true);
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
                Review and approve employee correction requests
              </p>
            </div>
          </div>

          {/* Filter */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Filter Requests</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex space-x-4">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                >
                  <option value="">All Status</option>
                  <option value="PENDING">Pending</option>
                  <option value="APPROVED">Approved</option>
                  <option value="REJECTED">Rejected</option>
                </select>
              </div>
            </CardContent>
          </Card>

          {/* Correction Requests */}
          <Card>
            <CardHeader>
              <CardTitle>Correction Requests</CardTitle>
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
                          Request Type
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Current Time
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Requested Time
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Submitted
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {requests.map((request) => (
                        <tr key={request.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {request.user?.name || 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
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
                              {!request.currentInTime && !request.currentOutTime && (
                                <div>--</div>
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
                          <td className="px-6 py-4 whitespace-nowrap">
                            {getStatusBadge(request.status)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {formatDateTime(request.createdAt)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openRequestModal(request)}
                            >
                              Review
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Review Modal */}
          <Modal
            isOpen={isModalOpen}
            onClose={() => {
              setIsModalOpen(false);
              setSelectedRequest(null);
              setComments('');
            }}
            title="Review Correction Request"
            footer={
              <div className="flex justify-end space-x-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsModalOpen(false);
                    setSelectedRequest(null);
                    setComments('');
                  }}
                >
                  Close
                </Button>
                {selectedRequest?.status === 'PENDING' && (
                  <>
                    <Button
                      variant="destructive"
                      onClick={() => handleApproveReject('REJECTED')}
                      disabled={isLoading}
                    >
                      {isLoading ? 'Processing...' : 'Reject'}
                    </Button>
                    <Button
                      onClick={() => handleApproveReject('APPROVED')}
                      disabled={isLoading}
                    >
                      {isLoading ? 'Processing...' : 'Approve'}
                    </Button>
                  </>
                )}
              </div>
            }
          >
            {selectedRequest && (
              <div className="space-y-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-2">Request Details</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">Employee:</p>
                      <p className="font-medium">{selectedRequest.user?.name}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Request Type:</p>
                      <p className="font-medium">{getRequestTypeLabel(selectedRequest.requestType)}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Current Status:</p>
                      <div className="mt-1">{getStatusBadge(selectedRequest.status)}</div>
                    </div>
                    <div>
                      <p className="text-gray-600">Submitted:</p>
                      <p className="font-medium">{formatDateTime(selectedRequest.createdAt)}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-blue-50 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-2">Time Comparison</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600 font-medium">Current Times:</p>
                      {selectedRequest.currentInTime && (
                        <p>In: {formatTime(selectedRequest.currentInTime)}</p>
                      )}
                      {selectedRequest.currentOutTime && (
                        <p>Out: {formatTime(selectedRequest.currentOutTime)}</p>
                      )}
                      {!selectedRequest.currentInTime && !selectedRequest.currentOutTime && (
                        <p>No times recorded</p>
                      )}
                    </div>
                    <div>
                      <p className="text-gray-600 font-medium">Requested Times:</p>
                      {selectedRequest.requestedInTime && (
                        <p>In: {formatTime(selectedRequest.requestedInTime)}</p>
                      )}
                      {selectedRequest.requestedOutTime && (
                        <p>Out: {formatTime(selectedRequest.requestedOutTime)}</p>
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Reason for Correction:</p>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-sm text-gray-900">{selectedRequest.reason}</p>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Approver Comments {selectedRequest.status === 'PENDING' ? '(Optional)' : ''}
                  </label>
                  <textarea
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    placeholder="Add comments about this request..."
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                    rows={3}
                    disabled={selectedRequest.status !== 'PENDING'}
                  />
                </div>

                {selectedRequest.approvedBy && (
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-sm text-gray-600">
                      Processed by: <span className="font-medium">{selectedRequest.approvedBy.name}</span>
                    </p>
                    {selectedRequest.updatedAt && (
                      <p className="text-sm text-gray-600">
                        On: {formatDateTime(selectedRequest.updatedAt)}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </Modal>
        </div>
      </main>
    </div>
  );
}