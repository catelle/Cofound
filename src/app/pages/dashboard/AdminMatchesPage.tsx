import { useEffect, useState } from 'react';
import { Heart, Trash2, X, Edit } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { API_BASE_URL, parseErrorMessage } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

type Match = {
  id: string;
  user1Id: string;
  user2Id: string;
  user1Name: string;
  user2Name: string;
  status: string;
  createdAt: string;
};

export default function AdminMatchesPage() {
  const { token } = useAuth();
  const [matches, setMatches] = useState<Match[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    loadMatches();
  }, []);

  const loadMatches = async () => {
    setIsLoading(true);
    setError('');
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/matches`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setMatches(data.matches || []);
      } else if (response.status === 404) {
        setError('Admin matches endpoint not yet implemented');
        setMatches([]);
      } else {
        setError('Failed to load matches');
      }
    } catch (err) {
      setError('Admin matches endpoint not available');
      setMatches([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelMatch = async (matchId: string) => {
    if (!confirm('Cancel this match?')) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/matches/${matchId}/cancel`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        setSuccessMessage('Match cancelled');
        loadMatches();
      } else {
        const data = await response.json();
        setError(parseErrorMessage(data, 'Endpoint not implemented'));
      }
    } catch (err) {
      setError('Endpoint not available');
    }
  };

  const handleSoftDelete = async (matchId: string) => {
    if (!confirm('Soft delete this match?')) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/matches/${matchId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        setSuccessMessage('Match deleted');
        loadMatches();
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
          <Heart className="w-8 h-8 text-pink-400" />
          <div>
            <h1 className="text-3xl font-bold">Match Management</h1>
            <p className="text-gray-400">View and manage all platform matches</p>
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
          <div className="text-gray-400">Loading matches...</div>
        ) : (
          <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-800 border-b border-gray-700">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold">User 1</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">User 2</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Status</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Created</th>
                    <th className="px-4 py-3 text-right text-sm font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {matches.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                        No matches found
                      </td>
                    </tr>
                  ) : (
                    matches.map((match) => (
                      <tr key={match.id} className="hover:bg-gray-800/50">
                        <td className="px-4 py-3">
                          <div className="text-sm font-medium">{match.user1Name}</div>
                          <div className="text-xs text-gray-500">ID: {match.user1Id}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-sm font-medium">{match.user2Name}</div>
                          <div className="text-xs text-gray-500">ID: {match.user2Id}</div>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            match.status === 'active' ? 'bg-green-900/30 text-green-200' :
                            match.status === 'pending' ? 'bg-yellow-900/30 text-yellow-200' :
                            'bg-gray-700 text-gray-300'
                          }`}>
                            {match.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-400">
                          {new Date(match.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleCancelMatch(match.id)}
                              className="border-yellow-700 text-yellow-200 hover:bg-yellow-900/20"
                            >
                              <X className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleSoftDelete(match.id)}
                              className="border-red-700 text-red-200 hover:bg-red-900/20"
                            >
                              <Trash2 className="w-4 h-4" />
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
        )}
      </div>
    </div>
  );
}
