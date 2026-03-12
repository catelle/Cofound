import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Users, ShieldCheck, MessageSquare, Bell, Search, Send } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Tabs as TabsRoot, TabsList, TabsTrigger, TabsContent } from '../../components/ui/tabs';
import { useAuth } from '../../context/AuthContext';
import { API_BASE_URL, parseErrorMessage } from '../../lib/api';

type User = {
  id: string;
  name: string;
  email: string;
  accountType: string;
  role: string;
  createdAt: string;
  platformGoal?: string;
  isDeleted?: boolean;
};

type VerificationRequest = {
  id: string;
  requesterId: string;
  targetUserId: string;
  requesterName: string;
  targetUserName: string;
  reason: string;
  status: string;
  createdAt: string;
};

type Incubator = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
};

export default function AdminDashboardPageNew() {
  const navigate = useNavigate();
  const { token, user } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [incubators, setIncubators] = useState<Incubator[]>([]);
  const [verificationRequests, setVerificationRequests] = useState<VerificationRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [messageUserId, setMessageUserId] = useState('');
  const [messageContent, setMessageContent] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [newIncubatorName, setNewIncubatorName] = useState('');
  const [newIncubatorEmail, setNewIncubatorEmail] = useState('');
  const [isCreatingIncubator, setIsCreatingIncubator] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');

  useEffect(() => {
    if (user?.role !== 'admin') {
      navigate('/dashboard');
      return;
    }
    loadData();
  }, [user, navigate]);

  const loadData = async () => {
    setIsLoading(true);
    setError('');
    try {
      console.log('Loading admin data...');
      const [usersRes, verificationsRes, incubatorsRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/admin/users`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_BASE_URL}/api/admin/verifications`, {
          headers: { Authorization: `Bearer ${token}` },
        }).catch(() => ({ ok: false })),
        fetch(`${API_BASE_URL}/api/admin/incubators`, {
          headers: { Authorization: `Bearer ${token}` },
        }).catch(() => ({ ok: false })),
      ]);

      console.log('Users response:', usersRes.status, usersRes.ok);
      if (usersRes.ok) {
        const data = await usersRes.json();
        console.log('Users data:', data);
        setUsers(data.users || []);
      } else {
        const errorData = await usersRes.json().catch(() => null);
        console.error('Users fetch failed:', errorData);
      }

      console.log('Verifications response:', verificationsRes.ok);
      if (verificationsRes.ok) {
        const data = await verificationsRes.json();
        console.log('Verifications data:', data);
        setVerificationRequests(data.requests || []);
      }

      console.log('Incubators response:', incubatorsRes.ok);
      if (incubatorsRes.ok) {
        const data = await incubatorsRes.json();
        console.log('Incubators data:', data);
        setIncubators(data.incubators || []);
      }
    } catch (err) {
      console.error('Load data error:', err);
      setError('Failed to load admin data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerificationAction = async (requestId: string, action: 'approve' | 'reject') => {
    setError('');
    setSuccess('');
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/verifications/${requestId}/${action}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error('Action failed');

      setSuccess(`Verification ${action}d successfully`);
      loadData();
    } catch (err) {
      setError(`Failed to ${action} verification`);
    }
  };

  const handleViewDetails = (userId: string) => {
    navigate(`/dashboard/profile/${userId}`);
  };

  const handleSendMessage = async () => {
    if (!messageUserId || !messageContent.trim()) return;

    setIsSending(true);
    setError('');
    setSuccess('');
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/message`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          userId: messageUserId,
          message: messageContent.trim(),
        }),
      });

      if (!res.ok) throw new Error('Failed to send message');

      setSuccess('Message sent successfully');
      setMessageContent('');
      setMessageUserId('');
    } catch (err) {
      setError('Failed to send message');
    } finally {
      setIsSending(false);
    }
  };

  const handleCreateIncubator = async () => {
    if (!newIncubatorName.trim() || !newIncubatorEmail.trim()) {
      setError('Name and email are required');
      return;
    }

    setIsCreatingIncubator(true);
    setError('');
    setSuccess('');
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/incubators`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: newIncubatorName.trim(),
          email: newIncubatorEmail.trim(),
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || 'Failed to create incubator');
      }

      setSuccess('Incubator account created! Credentials sent via email.');
      setNewIncubatorName('');
      setNewIncubatorEmail('');
      loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create incubator');
    } finally {
      setIsCreatingIncubator(false);
    }
  };

  const handleSoftDeleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to soft delete this user?')) return;

    setError('');
    setSuccess('');
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/users/${userId}/soft-delete`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error('Failed to delete user');

      setSuccess('User soft deleted successfully');
      loadData();
    } catch (err) {
      setError('Failed to delete user');
    }
  };

  const handleRestoreUser = async (userId: string) => {
    setError('');
    setSuccess('');
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/users/${userId}/restore`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error('Failed to restore user');

      setSuccess('User restored successfully');
      loadData();
    } catch (err) {
      setError('Failed to restore user');
    }
  };

  const handleUpdateUser = async () => {
    if (!editingUser || !editName.trim() || !editEmail.trim()) return;

    setError('');
    setSuccess('');
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/users/${editingUser.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: editName.trim(),
          email: editEmail.trim(),
        }),
      });

      if (!res.ok) throw new Error('Failed to update user');

      setSuccess('User updated successfully');
      setEditingUser(null);
      setEditName('');
      setEditEmail('');
      loadData();
    } catch (err) {
      setError('Failed to update user');
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const activeUsers = filteredUsers.filter((u) => !u.isDeleted);
  const deletedUsers = filteredUsers.filter((u) => u.isDeleted);

  const pendingVerifications = verificationRequests.filter((r) => r.status === 'pending');

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="text-gray-400">Loading admin dashboard...</div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-1">Admin Dashboard</h1>
            <p className="text-gray-400">Platform management and oversight</p>
          </div>
          {pendingVerifications.length > 0 && (
            <div className="flex items-center gap-2 px-4 py-2 bg-yellow-900/20 border border-yellow-500/30 rounded-lg">
              <Bell className="w-5 h-5 text-yellow-400" />
              <span className="text-yellow-200 font-medium">
                {pendingVerifications.length} pending verification{pendingVerifications.length !== 1 ? 's' : ''}
              </span>
            </div>
          )}
        </div>

        {error && (
          <div className="bg-red-900/20 border border-red-500/40 rounded-lg p-3 text-sm text-red-200">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-900/20 border border-green-500/40 rounded-lg p-3 text-sm text-green-200">
            {success}
          </div>
        )}

        <TabsRoot defaultValue="overview" className="space-y-4">
          <TabsList className="bg-gray-900 border border-gray-800">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="verifications">
              Verifications {pendingVerifications.length > 0 && `(${pendingVerifications.length})`}
            </TabsTrigger>
            <TabsTrigger value="incubators">Incubators</TabsTrigger>
            <TabsTrigger value="messaging">Messaging</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid md:grid-cols-3 gap-4">
              <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
                <div className="flex items-center gap-3 mb-2">
                  <Users className="w-8 h-8 text-blue-400" />
                  <div>
                    <div className="text-2xl font-bold">{users.length}</div>
                    <div className="text-sm text-gray-400">Total Users</div>
                  </div>
                </div>
              </div>

              <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
                <div className="flex items-center gap-3 mb-2">
                  <ShieldCheck className="w-8 h-8 text-yellow-400" />
                  <div>
                    <div className="text-2xl font-bold">{pendingVerifications.length}</div>
                    <div className="text-sm text-gray-400">Pending Verifications</div>
                  </div>
                </div>
              </div>

              <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
                <div className="flex items-center gap-3 mb-2">
                  <Users className="w-8 h-8 text-green-400" />
                  <div>
                    <div className="text-2xl font-bold">
                      {users.filter((u) => u.platformGoal === 'cofounder').length}
                    </div>
                    <div className="text-sm text-gray-400">Co-founder Seekers</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
              <div className="space-y-2">
                {users.slice(0, 5).map((user) => (
                  <div key={user.id} className="flex items-center justify-between py-2 border-b border-gray-800">
                    <div>
                      <div className="font-medium">{user.name}</div>
                      <div className="text-xs text-gray-400">{user.email}</div>
                    </div>
                    <div className="text-xs text-gray-500">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="users" className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type="text"
                  placeholder="Search users by name or email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-gray-900 border border-gray-800 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>

            {editingUser && (
              <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-4">
                <h3 className="text-lg font-semibold">Edit User</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-gray-300 mb-1 block">Name</label>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-gray-300 mb-1 block">Email</label>
                    <input
                      type="email"
                      value={editEmail}
                      onChange={(e) => setEditEmail(e.target.value)}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2"
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleUpdateUser} className="bg-blue-600 hover:bg-blue-700">
                    Save Changes
                  </Button>
                  <Button
                    variant="outline"
                    className="border-gray-700"
                    onClick={() => {
                      setEditingUser(null);
                      setEditName('');
                      setEditEmail('');
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}

            <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-800 border-b border-gray-700">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-400">Name</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-400">Email</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-400">Type</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-400">Goal</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-400">Joined</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-400">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800">
                    {activeUsers.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                          No active users found
                        </td>
                      </tr>
                    ) : (
                      activeUsers.map((user) => (
                        <tr key={user.id} className="hover:bg-gray-800/50">
                          <td className="px-4 py-3 text-sm">{user.name}</td>
                          <td className="px-4 py-3 text-sm text-gray-400">{user.email}</td>
                          <td className="px-4 py-3 text-sm">
                            <span
                              className={`px-2 py-1 rounded-full text-xs ${
                                user.role === 'admin'
                                  ? 'bg-red-900/40 text-red-200'
                                  : 'bg-blue-900/40 text-blue-200'
                              }`}
                            >
                              {user.role}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-400">
                            {user.platformGoal || 'cofounder'}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-400">
                            {new Date(user.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                className="border-gray-700"
                                onClick={() => {
                                  setEditingUser(user);
                                  setEditName(user.name);
                                  setEditEmail(user.email);
                                }}
                              >
                                Edit
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="border-gray-700"
                                onClick={() => {
                                  setMessageUserId(user.id);
                                  const messagingTab = document.querySelector('[value="messaging"]') as HTMLElement;
                                  messagingTab?.click();
                                }}
                              >
                                <MessageSquare className="w-3 h-3 mr-1" />
                                Message
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="border-red-600 text-red-400 hover:bg-red-900/20"
                                onClick={() => handleSoftDeleteUser(user.id)}
                              >
                                Delete
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {deletedUsers.length > 0 && (
              <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
                <h3 className="text-lg font-semibold mb-4">Deleted Users ({deletedUsers.length})</h3>
                <div className="space-y-2">
                  {deletedUsers.map((user) => (
                    <div
                      key={user.id}
                      className="flex items-center justify-between p-3 bg-gray-800 rounded-lg"
                    >
                      <div>
                        <div className="font-medium">{user.name}</div>
                        <div className="text-xs text-gray-400">{user.email}</div>
                      </div>
                      <Button
                        size="sm"
                        className="bg-green-600 hover:bg-green-700"
                        onClick={() => handleRestoreUser(user.id)}
                      >
                        Restore
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="verifications" className="space-y-4">
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <h3 className="text-lg font-semibold mb-4">Verification Requests</h3>
              {verificationRequests.length === 0 ? (
                <div className="text-sm text-gray-500">No verification requests</div>
              ) : (
                <div className="space-y-3">
                  {verificationRequests.map((req) => (
                    <div
                      key={req.id}
                      className="bg-gray-800 border border-gray-700 rounded-lg p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="font-medium">
                            <button
                      type="button"
                      onClick={() => handleViewDetails(req.requesterId)}
                      className="inline-flex items-center gap-1 text-xs text-cyan-300"                    >
                         {req.requesterName}</button> →  <button
                      type="button"
                      onClick={() => handleViewDetails(req.targetUserId)}
                      className="inline-flex items-center gap-1 text-xs text-cyan-300"
                    > {req.targetUserName}</button>
                          </div>
                          <div className="text-xs text-gray-400 mt-1">
                            {new Date(req.createdAt).toLocaleString()}
                          </div>
                          {req.reason && (
                            <div className="text-sm text-gray-300 mt-2">Reason: {req.reason}</div>
                          )}
                        </div>
                        <span
                          className={`px-2 py-1 rounded-full text-xs ${
                            req.status === 'pending'
                              ? 'bg-yellow-900/40 text-yellow-200'
                              : req.status === 'approved'
                              ? 'bg-green-900/40 text-green-200'
                              : 'bg-red-900/40 text-red-200'
                          }`}
                        >
                          {req.status}
                        </span>
                      </div>
                      {req.status === 'pending' && (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            className="bg-green-600 hover:bg-green-700"
                            onClick={() => handleVerificationAction(req.id, 'approve')}
                          >
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-red-600 text-red-400 hover:bg-red-900/20"
                            onClick={() => handleVerificationAction(req.id, 'reject')}
                          >
                            Reject
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="incubators" className="space-y-4">
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-4">
              <h3 className="text-lg font-semibold">Create Incubator Account</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-300 mb-1 block">Incubator Name</label>
                  <input
                    type="text"
                    value={newIncubatorName}
                    onChange={(e) => setNewIncubatorName(e.target.value)}
                    placeholder="Y Combinator"
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="text-sm text-gray-300 mb-1 block">Contact Email</label>
                  <input
                    type="email"
                    value={newIncubatorEmail}
                    onChange={(e) => setNewIncubatorEmail(e.target.value)}
                    placeholder="contact@incubator.com"
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2"
                  />
                </div>
              </div>
              <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-3 text-sm text-blue-200 flex items-start gap-2">
                <Bell className="w-4 h-4 mt-0.5 shrink-0" />
                <span>
                  A temporary password will be generated and sent to the incubator's email. They will be required to change it on first login.
                </span>
              </div>
              <Button
                onClick={handleCreateIncubator}
                disabled={isCreatingIncubator || !newIncubatorName.trim() || !newIncubatorEmail.trim()}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {isCreatingIncubator ? 'Creating...' : 'Create Incubator Account'}
              </Button>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <h3 className="text-lg font-semibold mb-4">Existing Incubators</h3>
              {incubators.length === 0 ? (
                <div className="text-sm text-gray-500">No incubators registered yet</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-800 border-b border-gray-700">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400">Name</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400">Email</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400">Created</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800">
                      {incubators.map((inc) => (
                        <tr key={inc.id} className="hover:bg-gray-800/50">
                          <td className="px-4 py-3 text-sm">{inc.name}</td>
                          <td className="px-4 py-3 text-sm text-gray-400">{inc.email}</td>
                          <td className="px-4 py-3 text-sm text-gray-400">
                            {new Date(inc.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="messaging" className="space-y-4">
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-4">
              <h3 className="text-lg font-semibold">Send Message to User</h3>
              <div className="space-y-3">
                <div>
                  <label className="text-sm text-gray-300 mb-1 block">Select User</label>
                  <select
                    value={messageUserId}
                    onChange={(e) => setMessageUserId(e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2"
                  >
                    <option value="">-- Select a user --</option>
                    {users.map((user) => (
                      <option key={user.id} value={user.id}>
                        {user.name} ({user.email})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm text-gray-300 mb-1 block">Message</label>
                  <textarea
                    value={messageContent}
                    onChange={(e) => setMessageContent(e.target.value)}
                    placeholder="Type your message..."
                    className="w-full min-h-32 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 resize-none"
                  />
                </div>
                <Button
                  onClick={handleSendMessage}
                  disabled={!messageUserId || !messageContent.trim() || isSending}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Send className="w-4 h-4 mr-2" />
                  {isSending ? 'Sending...' : 'Send Message'}
                </Button>
              </div>
            </div>
          </TabsContent>
        </TabsRoot>
      </div>
    </div>
  );
}
