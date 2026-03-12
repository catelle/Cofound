import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Building2 } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { incubatorLogin } from '../../lib/incubatorAccount';

export default function IncubatorLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    const result = await incubatorLogin(email.trim(), password);
    setIsSubmitting(false);

    if (!result.ok) {
      setError(result.message || 'Login failed.');
      return;
    }

    navigate('/incubator/portal', { replace: true });
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center px-6">
      <div className="w-full max-w-md bg-gray-900 border border-gray-800 rounded-2xl p-8 space-y-6">
        <Link to="/" className="inline-flex items-center gap-2">
          <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
            <Building2 className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold">Incubator Portal</span>
        </Link>

        <div>
          <h1 className="text-3xl font-bold mb-2">Incubator Login</h1>
          <p className="text-gray-400">
            Manage profile, programmes, opportunities, and incoming team requests.
          </p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-1">
            <label className="text-sm text-gray-300">Email</label>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm text-gray-300">Password</label>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          {error && (
            <div className="bg-red-900/20 border border-red-500/40 rounded-lg p-3 text-sm text-red-200">
              {error}
            </div>
          )}

          <Button
            type="submit"
            className="w-full bg-emerald-600 hover:bg-emerald-700"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Logging in...' : 'Log In'}
          </Button>
        </form>

        <p className="text-sm text-gray-400">
          No incubator account yet?{' '}
          <Link to="/incubator/register" className="text-emerald-400 hover:text-emerald-300">
            Register incubator
          </Link>
        </p>
      </div>
    </div>
  );
}
