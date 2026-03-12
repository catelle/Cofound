import { useEffect, useState } from 'react';
import { MessageSquare, Trash2, Eye, Search, Send } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { API_BASE_URL, parseErrorMessage } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

type Message = {
  id: string;
  senderId: string;
  receiverId: string;
  senderName: string;
  receiverName: string;
  content: string;
  createdAt: string;
};

export default function AdminMessagesPage() {
  const { token } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [filteredMessages, setFilteredMessages] = useState<Message[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [viewingMessage, setViewingMessage] = useState<Message | null>(null);
  const [replyContent, setReplyContent] = useState('');

  useEffect(() => {
    loadMessages();
  }, []);

  useEffect(() => {
    if (searchTerm) {
      const filtered = messages.filter(
        (msg) =>
          msg.senderName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          msg.receiverName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          msg.content.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredMessages(filtered);
    } else {
      setFilteredMessages(messages);
    }
  }, [searchTerm, messages]);

  const loadMessages = async () => {
    setIsLoading(true);
    setError('');
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/messages`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setMessages(data.messages || []);
        setFilteredMessages(data.messages || []);
      } else if (response.status === 404) {
        setError('Admin messages endpoint not yet implemented');
        setMessages([]);
        setFilteredMessages([]);
      } else {
        setError('Failed to load messages');
      }
    } catch (err) {
      setError('Admin messages endpoint not available');
      setMessages([]);
      setFilteredMessages([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendReply = async () => {
    if (!viewingMessage || !replyContent.trim()) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          receiverId: viewingMessage.senderId,
          content: replyContent,
        }),
      });

      if (response.ok) {
        setSuccessMessage('Reply sent');
        setReplyContent('');
        setViewingMessage(null);
      } else {
        setError('Failed to send reply');
      }
    } catch (err) {
      setError('Failed to send reply');
    }
  };

  const handleSoftDelete = async (messageId: string) => {
    if (!confirm('Delete this message?')) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/messages/${messageId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        setSuccessMessage('Message deleted');
        setViewingMessage(null);
        loadMessages();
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
          <MessageSquare className="w-8 h-8 text-cyan-400" />
          <div>
            <h1 className="text-3xl font-bold">Message Management</h1>
            <p className="text-gray-400">Monitor and manage platform messages</p>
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

        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by sender, receiver, or content..."
              className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>

        {viewingMessage && (
          <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center px-4">
            <div className="w-full max-w-2xl bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Message Details</h3>
                <button
                  onClick={() => setViewingMessage(null)}
                  className="p-2 hover:bg-gray-800 rounded-lg"
                >
                  <Eye className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-3">
                <div>
                  <div className="text-xs text-gray-500">From</div>
                  <div className="text-sm">{viewingMessage.senderName}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-500">To</div>
                  <div className="text-sm">{viewingMessage.receiverName}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-500">Sent</div>
                  <div className="text-sm">{new Date(viewingMessage.createdAt).toLocaleString()}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-500">Content</div>
                  <div className="bg-gray-800 border border-gray-700 rounded-lg p-3 text-sm">
                    {viewingMessage.content}
                  </div>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="text-xs text-gray-500 mb-1 block">Reply as Admin</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={replyContent}
                      onChange={(e) => setReplyContent(e.target.value)}
                      placeholder="Type your reply..."
                      className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                    <Button
                      onClick={handleSendReply}
                      disabled={!replyContent.trim()}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => handleSoftDelete(viewingMessage.id)}
                  className="border-red-700 text-red-200 hover:bg-red-900/20"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Message
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setViewingMessage(null)}
                  className="border-gray-700"
                >
                  Close
                </Button>
              </div>
            </div>
          </div>
        )}

        {isLoading ? (
          <div className="text-gray-400">Loading messages...</div>
        ) : (
          <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-800 border-b border-gray-700">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold">From</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">To</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Preview</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Sent</th>
                    <th className="px-4 py-3 text-right text-sm font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {filteredMessages.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                        {searchTerm ? 'No messages match your search' : 'No messages found'}
                      </td>
                    </tr>
                  ) : (
                    filteredMessages.map((message) => (
                      <tr key={message.id} className="hover:bg-gray-800/50">
                        <td className="px-4 py-3 text-sm">{message.senderName}</td>
                        <td className="px-4 py-3 text-sm">{message.receiverName}</td>
                        <td className="px-4 py-3 text-sm text-gray-400 max-w-xs truncate">
                          {message.content}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-400">
                          {new Date(message.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setViewingMessage(message)}
                              className="border-blue-700 text-blue-200 hover:bg-blue-900/20"
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleSoftDelete(message.id)}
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
