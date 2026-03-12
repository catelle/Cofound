import { useEffect, useState } from 'react';
import { Shield, Users, Building2, Plus, Mail, Trash2, Edit, MessageSquare, ShieldCheck, UserCheck } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { API_BASE_URL, parseErrorMessage } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

type User = {
  id: string;
  name: string;
  email: string;
  bio?: string;
  skills?: string[];
  interests?: string[];
  accountType: string;
  role: string;
  createdAt: string;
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

export default function AdminDashboardPageEnhanced() {
  const { token } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [verifications, setVerifications] = useState<VerificationRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editForm, setEditForm] = useState({ name: '', bio: '', skills: '', interests: '' });
  const [messageUserId, setMessageUserId] = useState('');
  const [messageContent, setMessageContent] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    setError('');
    
    try {
      const [usersRes, verificationsRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/admin/users`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_BASE_URL}/api/admin/verifications`, {
          headers: { Authorization: `Bearer ${token}` },
        }).catch(() => ({ ok: false })),
      ]);

      if (usersRes.ok) {
        const data = await usersRes.json();
        console.log('Admin users loaded:', data.users?.length || 0);
        setUsers(data.users || []);
      } else {
        console.error('Failed to load users:', usersRes.status);
        setError('Failed to load users');
      }

      if (verificationsRes.ok) {
        const data = await verificationsRes.json();
        console.log('Verifications loaded:', data.requests?.length || 0);
        setVerifications(data.requests || []);
      }
    } catch (err) {
      console.error('Load data error:', err);
      setError('Failed to load admin data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSoftDelete = async (userId: string) => {
    if (!confirm('Are you sure you want to soft delete this user?')) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/users/${userId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        setSuccessMessage('User soft deleted successfully');
        loadData();
      } else {
        const data = await response.json();
        setError(parseErrorMessage(data, 'Failed to delete user'));
      }
    } catch (err) {
      setError('Network error while deleting user');
    }
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    setEditForm({
      name: user.name,
      bio: user.bio || '',
      skills: Array.isArray(user.skills) ? user.skills.join(', ') : '',
      interests: Array.isArray(user.interests) ? user.interests.join(', ') : '',
    });
  };

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/users/${editingUser.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: editForm.name,
          bio: editForm.bio,
          skills: editForm.skills.split(',').map(s => s.trim()).filter(Boolean),
          interests: editForm.interests.split(',').map(s => s.trim()).filter(Boolean),
        }),
      });

      if (response.ok) {
        setSuccessMessage('User updated successfully');
        setEditingUser(null);
        loadData();
      } else {
        const data = await response.json();
        setError(parseErrorMessage(data, 'Failed to update user'));
      }
    } catch (err) {
      setError('Network error while updating user');
    }
  };

  return (
    <div className="p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <Shield className="w-8 h-8 text-blue-400" />
          <div>
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
            <p className="text-gray-400">Manage platform users, verifications, and data</p>
          </div>
        </div>

        {error && (
          <div className="bg-red-900/20 border border-red-500/40 rounded-lg p-3 text-sm text-red-200">
            {error}
          </div>
        )}

        {successMessage && (
          <div className="bg-green-900/20 border border-green-500/40 rounded-lg p-3 text-sm text-green-200">
            {successMessage}
          </div>
        )}

        {isLoading ? (
          <div className="text-gray-400">Loading admin data...</div>
        ) : (
          <Tabs defaultValue="users" className="space-y-4">
            <TabsList className="bg-gray-900 border border-gray-800 grid grid-cols-3">
              <TabsTrigger value="users">
                <Users className="w-4 h-4 mr-2" />
                Users ({users.length})
              </TabsTrigger>
              <TabsTrigger value="verifications">
                <ShieldCheck className="w-4 h-4 mr-2" />
                Verifications ({verifications.length})
              </TabsTrigger>
              <TabsTrigger value="messages">
                <MessageSquare className="w-4 h-4 mr-2" />
                Messages
              </TabsTrigger>
            </TabsList>

            <TabsContent value="users" className="space-y-3">
              {editingUser && (
                <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
                  <h3 className="text-lg font-semibold mb-4">Edit User: {editingUser.email}</h3>
                  <form onSubmit={handleUpdateUser} className="space-y-4">
                    <div>
                      <label className="text-sm text-gray-300">Name</label>
                      <input
                        type="text"
                        value={editForm.name}
                        onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-sm text-gray-300">Bio</label>
                      <textarea
                        value={editForm.bio}
                        onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white"
                        rows={3}
                      />
                    </div>
                    <div>
                      <label className="text-sm text-gray-300">Skills (comma-separated)</label>
                      <input
                        type="text"
                        value={editForm.skills}
                        onChange={(e) => setEditForm({ ...editForm, skills: e.target.value })}
                        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white"
                      />
                    </div>
                    <div>
                      <label className="text-sm text-gray-300">Interests (comma-separated)</label>
                      <input
                        type="text"
                        value={editForm.interests}
                        onChange={(e) => setEditForm({ ...editForm, interests: e.target.value })}
                        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white"
                      />
                    </div>
                    <div className="flex gap-3">
                      <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                        Save Changes
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setEditingUser(null)}
                        className="border-gray-700"
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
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
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400">Role</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800">
                      {users.map((user) => (
                        <tr key={user.id} className="hover:bg-gray-800/50">
                          <td className="px-4 py-3 text-sm">{user.name}</td>
                          <td className="px-4 py-3 text-sm text-gray-400">{user.email}</td>
                          <td className="px-4 py-3 text-sm">
                            <span className={`px-2 py-1 rounded-full text-xs ${
                              user.accountType === 'incubator' 
                                ? 'bg-purple-900/40 text-purple-200' 
                                : 'bg-blue-900/40 text-blue-200'
                            }`}>
                              {user.accountType}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm">
                            <span className={`px-2 py-1 rounded-full text-xs ${
                              user.role === 'admin' 
                                ? 'bg-red-900/40 text-red-200' 
                                : 'bg-gray-700 text-gray-300'
                            }`}>
                              {user.role}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm">
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleEditUser(user)}
                                className="p-1 hover:bg-gray-700 rounded"
                                title="Edit"
                              >
                                <Edit className="w-4 h-4 text-blue-400" />
                              </button>
                              <button
                                onClick={() => handleSoftDelete(user.id)}
                                className="p-1 hover:bg-gray-700 rounded"
                                title="Soft Delete"
                              >
                                <Trash2 className="w-4 h-4 text-red-400" />
                              </button>
                              <a
                                href={`/dashboard/profile/${user.id}`}
                                className="p-1 hover:bg-gray-700 rounded"
                                title="View Profile"
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <Users className="w-4 h-4 text-green-400" />
                              </a>
                              <button
                                onClick={() => {
                                  setMessageUserId(user.id);
                                  setMessageContent('');
                                  document.getElementById('messages-tab')?.click();
                                }}
                                className="p-1 hover:bg-gray-700 rounded"
                                title="Send Message"
                              >
                                <MessageSquare className="w-4 h-4 text-purple-400" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="verifications" className="space-y-3">
              <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
                {verifications.length === 0 ? (
                  <div className="p-8 text-center text-gray-400">
                    No verification requests yet
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-800 border-b border-gray-700">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-400">Requester</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-400">Target</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-400">Reason</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-400">Status</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-400">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-800">
                        {verifications.map((req) => (
                          <tr key={req.id} className="hover:bg-gray-800/50">
                            <td className="px-4 py-3 text-sm">{req.requesterName}</td>
                            <td className="px-4 py-3 text-sm">{req.targetUserName}</td>
                            <td className="px-4 py-3 text-sm text-gray-400">{req.reason || '-'}</td>
                            <td className="px-4 py-3 text-sm">
                              <span className={`px-2 py-1 rounded-full text-xs ${
                                req.status === 'pending' 
                                  ? 'bg-yellow-900/40 text-yellow-200'
                                  : req.status === 'approved'
                                  ? 'bg-green-900/40 text-green-200'
                                  : 'bg-red-900/40 text-red-200'
                              }`}>
                                {req.status}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-400">
                              {new Date(req.createdAt).toLocaleDateString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="messages" className="space-y-3">
              <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
                <h3 className="text-lg font-semibold mb-4">Send Message to User</h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm text-gray-300">User ID</label>
                    <input
                      type="text"
                      value={messageUserId}
                      onChange={(e) => setMessageUserId(e.target.value)}
                      placeholder="Enter user ID"
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-gray-300">Message</label>
                    <textarea
                      value={messageContent}
                      onChange={(e) => setMessageContent(e.target.value)}
                      placeholder="Type your message..."
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white"
                      rows={4}
                    />
                  </div>
                  <Button
                    onClick={async () => {
                      if (!messageUserId || !messageContent) {
                        setError('User ID and message are required');
                        return;
                      }
                      try {
                        const response = await fetch(`${API_BASE_URL}/api/admin/message`, {
                          method: 'POST',
                          headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${token}`,
                          },
                          body: JSON.stringify({ userId: messageUserId, message: messageContent }),
                        });
                        if (response.ok) {
                          setSuccessMessage('Message sent successfully');
                          setMessageContent('');
                        } else {
                          setError('Failed to send message');
                        }
                      } catch (err) {
                        setError('Network error while sending message');
                      }
                    }}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Send Message
                  </Button>
                </div>
              </div>

              <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
                <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    onClick={() => window.open('/dashboard/messages', '_blank')}
                    variant="outline"
                    className="border-gray-700"
                  >
                    <MessageSquare className="w-4 h-4 mr-2" />
                    View All Messages
                  </Button>
                  <Button
                    onClick={() => window.open('/dashboard/matches', '_blank')}
                    variant="outline"
                    className="border-gray-700"
                  >
                    <UserCheck className="w-4 h-4 mr-2" />
                    View All Matches
                  </Button>
                  <Button
                    onClick={() => window.open('/dashboard/team', '_blank')}
                    variant="outline"
                    className="border-gray-700"
                  >
                    <Users className="w-4 h-4 mr-2" />
                    View All Teams
                  </Button>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
}
