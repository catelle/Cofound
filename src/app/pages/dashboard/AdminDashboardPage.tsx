import { useEffect, useState } from 'react';
import { Shield, Users, Building2, Plus, Mail, Key } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { API_BASE_URL, parseErrorMessage } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

type User = {
  id: string;
  name: string;
  email: string;
  accountType: string;
  role: string;
  createdAt: string;
};

type IncubatorAccount = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
};

export default function AdminDashboardPage() {
  const { token } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [incubators, setIncubators] = useState<IncubatorAccount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreateIncubator, setShowCreateIncubator] = useState(false);
  
  const [incubatorName, setIncubatorName] = useState('');
  const [incubatorEmail, setIncubatorEmail] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    setError('');
    
    try {
      const [usersRes, incubatorsRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/admin/users`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_BASE_URL}/api/admin/incubators`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (usersRes.ok) {
        const data = await usersRes.json();
        setUsers(data.users || []);
      }

      if (incubatorsRes.ok) {
        const data = await incubatorsRes.json();
        setIncubators(data.incubators || []);
      }
    } catch (err) {
      setError('Failed to load admin data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateIncubator = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    setIsCreating(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/incubators`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: incubatorName.trim(),
          email: incubatorEmail.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(parseErrorMessage(data, 'Failed to create incubator account'));
        return;
      }

      setSuccessMessage('Incubator account created! Credentials sent via email.');
      setIncubatorName('');
      setIncubatorEmail('');
      setShowCreateIncubator(false);
      loadData();
    } catch (err) {
      setError('Network error while creating incubator account');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <Shield className="w-8 h-8 text-blue-400" />
          <div>
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
            <p className="text-gray-400">Manage platform users and incubator accounts</p>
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
            <TabsList className="bg-gray-900 border border-gray-800">
              <TabsTrigger value="users">
                <Users className="w-4 h-4 mr-2" />
                Users ({users.length})
              </TabsTrigger>
              <TabsTrigger value="incubators">
                <Building2 className="w-4 h-4 mr-2" />
                Incubators ({incubators.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="users" className="space-y-3">
              <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-800 border-b border-gray-700">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400">Name</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400">Email</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400">Type</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400">Role</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400">Joined</th>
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
                          <td className="px-4 py-3 text-sm text-gray-400">
                            {new Date(user.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="incubators" className="space-y-4">
              <div className="flex justify-end">
                <Button
                  onClick={() => setShowCreateIncubator(!showCreateIncubator)}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create Incubator Account
                </Button>
              </div>

              {showCreateIncubator && (
                <form onSubmit={handleCreateIncubator} className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-4">
                  <h3 className="text-lg font-semibold">Create New Incubator Account</h3>
                  
                  <div className="space-y-1">
                    <label className="text-sm text-gray-300">Incubator Name</label>
                    <input
                      type="text"
                      value={incubatorName}
                      onChange={(e) => setIncubatorName(e.target.value)}
                      required
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-sm text-gray-300">Email</label>
                    <input
                      type="email"
                      value={incubatorEmail}
                      onChange={(e) => setIncubatorEmail(e.target.value)}
                      required
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>

                  <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-3 text-sm text-blue-200 flex items-start gap-2">
                    <Mail className="w-4 h-4 mt-0.5 shrink-0" />
                    <span>A temporary password will be generated and sent to this email. The incubator will be required to change it on first login.</span>
                  </div>

                  <div className="flex gap-3">
                    <Button type="submit" disabled={isCreating} className="bg-blue-600 hover:bg-blue-700">
                      {isCreating ? 'Creating...' : 'Create Account'}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowCreateIncubator(false)}
                      className="border-gray-700"
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              )}

              <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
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
                      {incubators.map((incubator) => (
                        <tr key={incubator.id} className="hover:bg-gray-800/50">
                          <td className="px-4 py-3 text-sm">{incubator.name}</td>
                          <td className="px-4 py-3 text-sm text-gray-400">{incubator.email}</td>
                          <td className="px-4 py-3 text-sm text-gray-400">
                            {new Date(incubator.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
}
