'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';

interface User {
  id: number;
  name: string;
  email: string;
  status: 'pending' | 'paid';
  amount: number;
  date: string;
  phone?: string;
}

export default function UserPaymentsTable() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  // Fetch users on component mount
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      // Fetch from your actual API
      const response = await fetch('/api/admin/mark-paid');
      const data = await response.json();
      
      if (data.success) {
        setUsers(data.data.users || []);
      } else {
        toast.error('Failed to load users');
        // Fallback to mock data
        setUsers(getMockUsers());
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Network error loading users');
      // Fallback to mock data
      setUsers(getMockUsers());
    } finally {
      setIsLoading(false);
    }
  };

  const getMockUsers = (): User[] => [
    { id: 1, name: 'John Doe', email: 'john@example.com', status: 'pending', amount: 100, date: '2024-01-15', phone: '+91 9876543210' },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', status: 'pending', amount: 100, date: '2024-01-16', phone: '+91 9876543211' },
    { id: 3, name: 'Bob Johnson', email: 'bob@example.com', status: 'paid', amount: 100, date: '2024-01-14', phone: '+91 9876543212' },
    { id: 4, name: 'Alice Brown', email: 'alice@example.com', status: 'pending', amount: 100, date: '2024-01-17', phone: '+91 9876543213' },
    { id: 5, name: 'Charlie Wilson', email: 'charlie@example.com', status: 'pending', amount: 100, date: '2024-01-18', phone: '+91 9876543214' },
  ];

  const handleMarkAsPaid = async (user: User) => {
    if (!confirm(`Mark ${user.name} (${user.email}) as paid and send confirmation email?`)) {
      return;
    }

    setLoading(user.id);
    setSelectedUser(user);
    
    try {
      console.log('🔄 Marking as paid:', { userId: user.id, email: user.email });
      
      const response = await fetch('/api/admin/mark-paid', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user.id,
          userEmail: user.email,
          userName: user.name,
          amount: user.amount
        }),
      });

      const data = await response.json();

      if (data.success) {
        if (data.alreadyPaid) {
          toast.success(`✅ ${user.name} is already marked as paid`);
        } else {
          // Update local state
          setUsers(users.map(u => 
            u.id === user.id ? { ...u, status: 'paid' } : u
          ));
          
          toast.success(
            <div>
              <p className="font-semibold">✅ Payment Confirmed!</p>
              <p className="text-sm">Email sent to {user.email}</p>
            </div>,
            { duration: 4000 }
          );
          
          console.log('✅ Admin marked as paid:', {
            userId: user.id,
            userEmail: user.email,
            timestamp: new Date().toISOString(),
            apiResponse: data
          });
        }
      } else {
        toast.error(
          <div>
            <p className="font-semibold">❌ Failed to mark as paid</p>
            <p className="text-sm">{data.error || 'Unknown error'}</p>
          </div>,
          { duration: 5000 }
        );
        console.error('API Error:', data);
      }
    } catch (error) {
      console.error('Network error:', error);
      toast.error(
        <div>
          <p className="font-semibold">❌ Network Error</p>
          <p className="text-sm">Please check your connection and try again</p>
        </div>
      );
    } finally {
      setLoading(null);
      setSelectedUser(null);
    }
  };

  const handleRefresh = () => {
    toast.promise(
      fetchUsers(),
      {
        loading: 'Refreshing users...',
        success: 'Users refreshed successfully',
        error: 'Failed to refresh users',
      }
    );
  };

  const pendingUsers = users.filter(u => u.status === 'pending');
  const paidUsers = users.filter(u => u.status === 'paid');

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">
            User Payments Management
          </h2>
          <p className="text-gray-600 text-sm mt-1">
            Click "Mark as Paid" to update status and send confirmation email
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={handleRefresh}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors text-sm font-medium"
          >
            🔄 Refresh
          </button>
          
          <div className="flex items-center gap-2">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></div>
              <span className="text-sm text-gray-600">Pending: {pendingUsers.length}</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
              <span className="text-sm text-gray-600">Paid: {paidUsers.length}</span>
            </div>
          </div>
        </div>
      </div>
      
      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                ID
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Email
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Phone
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Amount
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {users.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-6 py-12 text-center text-gray-500">
                  <div className="flex flex-col items-center">
                    <svg className="w-12 h-12 text-gray-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                    <p className="text-lg font-medium">No users found</p>
                    <p className="text-sm mt-1">Add users or check your database connection</p>
                  </div>
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <tr key={user.id} className={`hover:bg-gray-50 transition-colors ${
                  selectedUser?.id === user.id ? 'bg-blue-50' : ''
                }`}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <span className="font-mono">#{user.id}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {user.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div className="flex items-center">
                      <svg className="w-4 h-4 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      {user.email}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {user.phone || 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-semibold">
                    ₹{user.amount}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      user.status === 'paid' 
                        ? 'bg-green-100 text-green-800 border border-green-200' 
                        : 'bg-yellow-100 text-yellow-800 border border-yellow-200'
                    }`}>
                      {user.status === 'paid' ? (
                        <>
                          <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                          PAID
                        </>
                      ) : (
                        <>
                          <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                          </svg>
                          PENDING
                        </>
                      )}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {user.date}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    {user.status === 'pending' ? (
                      <button
                        onClick={() => handleMarkAsPaid(user)}
                        disabled={loading === user.id}
                        className={`px-4 py-2 rounded-md font-medium text-sm transition-all ${
                          loading === user.id
                            ? 'bg-blue-400 cursor-not-allowed opacity-75'
                            : 'bg-blue-600 hover:bg-blue-700 shadow-sm hover:shadow'
                        } text-white`}
                      >
                        {loading === user.id ? (
                          <span className="flex items-center justify-center min-w-[100px]">
                            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Processing...
                          </span>
                        ) : (
                          'Mark as Paid'
                        )}
                      </button>
                    ) : (
                      <div className="flex items-center text-green-600">
                        <svg className="w-5 h-5 mr-1" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        <span className="font-medium">Paid</span>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Instructions Panel */}
      <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-md border border-blue-200">
        <h3 className="text-sm font-semibold text-blue-800 mb-2 flex items-center">
          <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
          Admin Instructions
        </h3>
        <ul className="text-sm text-blue-700 space-y-1">
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span><strong>Click "Mark as Paid"</strong> to update status and send confirmation email</span>
          </li>
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span><strong>Email is sent to the exact email address</strong> shown in the table</span>
          </li>
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span><strong>Status changes immediately</strong> from "PENDING" to "PAID"</span>
          </li>
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span><strong>Check browser console</strong> for detailed email sending logs</span>
          </li>
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span><strong>Replace mock data</strong> with your actual database integration</span>
          </li>
        </ul>
      </div>

      {/* Debug Info (visible in development) */}
      {process.env.NODE_ENV === 'development' && selectedUser && (
        <div className="mt-4 p-3 bg-gray-50 rounded-md border border-gray-200">
          <p className="text-xs text-gray-600">
            <strong>Debug:</strong> Processing user #{selectedUser.id} - {selectedUser.email}
          </p>
        </div>
      )}
    </div>
  );
}