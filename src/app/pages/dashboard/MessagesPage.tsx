import { useEffect, useState } from 'react';
import { MessageSquare, Send, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { API_BASE_URL } from '../../lib/api';
import { getAuthToken } from '../../lib/authToken';
import { Button } from '../../components/ui/button';

interface Match {
  id: string;
  name: string;
  profileImageUrl?: string;
}

interface Message {
  id: string;
  senderId: string;
  content: string;
  createdAt: string;
}

export default function MessagesPage() {
  const { user } = useAuth();
  const [matches, setMatches] = useState<Match[]>([]);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [unreadByMatchId, setUnreadByMatchId] = useState<Record<string, number>>({});

  const lastSeenKey = `cofound_last_seen_by_match:${String(user?.id || 'guest')}`;

  useEffect(() => {
    loadMatches();
  }, []);

  useEffect(() => {
    if (selectedMatch) {
      loadMessages(selectedMatch.id);
    }
  }, [selectedMatch]);

  useEffect(() => {
    if (!user?.id || matches.length === 0) {
      setUnreadByMatchId({});
      return;
    }

    const calculateUnread = async () => {
      try {
        const token = getAuthToken();
        if (!token) return;
        const seenMap = JSON.parse(localStorage.getItem(lastSeenKey) || '{}') as Record<string, string>;

        const unreadEntries = await Promise.all(
          matches.map(async (match) => {
            const response = await fetch(`${API_BASE_URL}/api/messages/${match.id}`, {
              headers: { Authorization: `Bearer ${token}` },
            });
            const payload = await response.json();
            const list = Array.isArray(payload?.messages) ? payload.messages : [];
            const lastSeen = seenMap[match.id] || '';
            const count = list.filter(
              (message: Message) =>
                String(message.senderId) !== String(user.id) &&
                typeof message.createdAt === 'string' &&
                message.createdAt > lastSeen,
            ).length;
            return [match.id, count] as const;
          }),
        );

        setUnreadByMatchId(Object.fromEntries(unreadEntries));
      } catch {
        setUnreadByMatchId({});
      }
    };

    calculateUnread().catch(() => undefined);
    const interval = window.setInterval(() => {
      calculateUnread().catch(() => undefined);
    }, 20000);
    return () => window.clearInterval(interval);
  }, [user?.id, matches, lastSeenKey]);

  const loadMatches = async () => {
    try {
      const token = getAuthToken();
      const res = await fetch(`${API_BASE_URL}/api/match/state`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      const matchList = data.matches || [];
      
      // Check for admin messages
      const adminRes = await fetch(`${API_BASE_URL}/api/admin/users/${user?.id}/messages`, {
        headers: { Authorization: `Bearer ${token}` }
      }).catch(() => ({ ok: false }));
      
      if (adminRes.ok) {
        const adminData = await adminRes.json();
        if (adminData.messages?.length > 0) {
          matchList.unshift({
            id: 'admin',
            name: 'Platform Admin',
            profileImageUrl: '',
          });
        }
      }
      
      setMatches(matchList);
    } catch (error) {
      console.error('Failed to load matches', error);
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (matchId: string) => {
    try {
      const token = getAuthToken();
      
      if (matchId === 'admin') {
        const res = await fetch(`${API_BASE_URL}/api/admin/users/${user?.id}/messages`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        const adminMsgs = (data.messages || []).map((msg: any) => ({
          id: msg._id,
          senderId: 'admin',
          content: msg.content,
          createdAt: msg.createdAt,
        }));
        setMessages(adminMsgs);
        return;
      }
      
      const res = await fetch(`${API_BASE_URL}/api/messages/${matchId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      const list = Array.isArray(data.messages) ? data.messages : [];
      setMessages(list);
      const latestMessage = [...list].reverse().find((message: Message) => String(message.senderId) !== String(user?.id));
      if (latestMessage?.createdAt) {
        const seenMap = JSON.parse(localStorage.getItem(lastSeenKey) || '{}') as Record<string, string>;
        seenMap[matchId] = latestMessage.createdAt;
        localStorage.setItem(lastSeenKey, JSON.stringify(seenMap));
      }
      setUnreadByMatchId((previous) => ({ ...previous, [matchId]: 0 }));
    } catch (error) {
      console.error('Failed to load messages', error);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedMatch || selectedMatch.id === 'admin') return;

    setSending(true);
    try {
      const token = getAuthToken();
      const res = await fetch(`${API_BASE_URL}/api/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          receiverId: selectedMatch.id,
          content: newMessage
        })
      });
      const data = await res.json();
      if (data.success) {
        setMessages([...messages, data.message]);
        setNewMessage('');
      }
    } catch (error) {
      console.error('Failed to send message', error);
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="text-gray-400">Loading matches...</div>
      </div>
    );
  }

  if (matches.length === 0) {
    return (
      <div className="p-8">
        <div className="max-w-4xl mx-auto bg-gray-900 border border-gray-800 rounded-2xl p-8 text-center">
          <MessageSquare className="w-12 h-12 text-gray-500 mx-auto mb-3" />
          <h1 className="text-2xl font-bold mb-2">No Matches Yet</h1>
          <p className="text-gray-400">
            You need to have accepted matches before you can send messages.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl md:text-3xl font-bold mb-6">Messages</h1>
        
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 bg-gray-900 border border-gray-800 rounded-2xl p-4 space-y-2 max-h-[600px] overflow-y-auto">
            <h2 className="font-bold text-lg mb-3">Your Matches</h2>
            {matches.map((match) => (
              <button
                key={match.id}
                onClick={() => setSelectedMatch(match)}
                className={`w-full text-left p-3 rounded-lg transition-colors ${
                  selectedMatch?.id === match.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-800 hover:bg-gray-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  <img
                    src={match.profileImageUrl || `https://picsum.photos/seed/${match.id}/200`}
                    alt={match.name}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <div className="font-semibold flex items-center gap-2">
                    {match.name}
                    {(unreadByMatchId[match.id] || 0) > 0 ? (
                      <span className="min-w-5 h-5 px-1 rounded-full bg-red-500 text-white text-[10px] font-semibold inline-flex items-center justify-center">
                        {unreadByMatchId[match.id] > 99 ? '99+' : unreadByMatchId[match.id]}
                      </span>
                    ) : null}
                  </div>
                </div>
              </button>
            ))}
          </div>

          <div className="lg:col-span-2 bg-gray-900 border border-gray-800 rounded-2xl p-4 flex flex-col h-[600px]">
            {selectedMatch ? (
              <>
                <div className="border-b border-gray-800 pb-3 mb-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={selectedMatch.profileImageUrl || `https://picsum.photos/seed/${selectedMatch.id}/200`}
                      alt={selectedMatch.name}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <h2 className="font-bold text-lg">{selectedMatch.name}</h2>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto mb-4 space-y-3">
                  {messages.length === 0 ? (
                    <div className="text-center text-gray-400 py-8">
                      No messages yet. Start the conversation!
                    </div>
                  ) : (
                    messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex ${
                          msg.senderId === user?.id ? 'justify-end' : 'justify-start'
                        }`}
                      >
                        <div
                          className={`max-w-[70%] p-3 rounded-lg ${
                            msg.senderId === user?.id
                              ? 'bg-blue-600 text-white'
                              : 'bg-gray-800 text-gray-200'
                          }`}
                        >
                          <p>{msg.content}</p>
                          <div className="text-xs opacity-70 mt-1">
                            {new Date(msg.createdAt).toLocaleTimeString()}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                    placeholder="Type a message..."
                    className="flex-1 px-4 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white focus:outline-none focus:border-blue-600"
                    disabled={sending}
                  />
                  <Button
                    onClick={sendMessage}
                    disabled={!newMessage.trim() || sending}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400">
                Select a match to start messaging
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
