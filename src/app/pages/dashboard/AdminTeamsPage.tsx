import { useEffect, useState } from 'react';
import { Users, Trash2, Edit, Lock } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { API_BASE_URL, parseErrorMessage } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

type Team = {
  id: string;
  name: string;
  memberCount: number;
  isLocked: boolean;
  createdAt: string;
  members: Array<{ id: string; name: string }>;
};

export default function AdminTeamsPage() {
  const { token } = useAuth();
  const [teams, setTeams] = useState<Team[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);
  const [editName, setEditName] = useState('');

  useEffect(() => {
    loadTeams();
  }, []);

  const loadTeams = async () => {
    setIsLoading(true);
    setError('');
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/teams`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setTeams(data.teams || []);
      } else if (response.status === 404) {
        setError('Admin teams endpoint not yet implemented');
        setTeams([]);
      } else {
        setError('Failed to load teams');
      }
    } catch (err) {
      setError('Admin teams endpoint not available');
      setTeams([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (team: Team) => {
    setEditingTeam(team);
    setEditName(team.name);
  };

  const handleUpdateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTeam) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/teams/${editingTeam.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: editName }),
      });

      if (response.ok) {
        setSuccessMessage('Team updated');
        setEditingTeam(null);
        loadTeams();
      } else {
        const data = await response.json();
        setError(parseErrorMessage(data, 'Endpoint not implemented'));
      }
    } catch (err) {
      setError('Endpoint not available');
    }
  };

  const handleSoftDelete = async (teamId: string) => {
    if (!confirm('Soft delete this team?')) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/teams/${teamId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        setSuccessMessage('Team deleted');
        loadTeams();
      } else {
        const data = await response.json();
        setError(parseErrorMessage(data, 'Endpoint not implemented'));
      }
    } catch (err) {
      setError('Endpoint not available');
    }
  };

  return (
    <div className="p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <Users className="w-8 h-8 text-purple-400" />
          <div>
            <h1 className="text-3xl font-bold">Team Management</h1>
            <p className="text-gray-400">View and manage all platform teams</p>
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

        {editingTeam && (
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-4">Edit Team</h3>
            <form onSubmit={handleUpdateTeam} className="space-y-4">
              <div>
                <label className="text-sm text-gray-300">Team Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white"
                  required
                />
              </div>
              <div className="flex gap-3">
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                  Save Changes
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditingTeam(null)}
                  className="border-gray-700"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        )}

        {isLoading ? (
          <div className="text-gray-400">Loading teams...</div>
        ) : (
          <div className="space-y-3">
            {teams.length === 0 ? (
              <div className="bg-gray-900 border border-gray-800 rounded-xl p-8 text-center text-gray-500">
                No teams found
              </div>
            ) : (
              teams.map((team) => (
                <div key={team.id} className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-lg font-semibold">{team.name}</h3>
                        {team.isLocked && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-900/30 text-green-200 text-xs">
                            <Lock className="w-3 h-3" />
                            Locked
                          </span>
                        )}
                      </div>
                      <div className="text-sm text-gray-400 mb-2">
                        Members: {team.memberCount} | Created: {new Date(team.createdAt).toLocaleDateString()}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {team.members.map((member) => (
                          <span key={member.id} className="px-2 py-1 rounded-full bg-gray-800 text-xs text-gray-300">
                            {member.name}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEdit(team)}
                        className="border-blue-700 text-blue-200 hover:bg-blue-900/20"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleSoftDelete(team.id)}
                        className="border-red-700 text-red-200 hover:bg-red-900/20"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
