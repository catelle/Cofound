import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Building2 } from 'lucide-react';
import { Button } from '../../components/ui/button';
import {
  fetchPublicIncubatorCatalog,
  incubatorRegister,
  type IncubatorCatalogItem,
} from '../../lib/incubatorAccount';

export default function IncubatorRegisterPage() {
  const navigate = useNavigate();
  const [catalog, setCatalog] = useState<IncubatorCatalogItem[]>([]);
  const [catalogId, setCatalogId] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [location, setLocation] = useState('');
  const [website, setWebsite] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    fetchPublicIncubatorCatalog()
      .then((items) => {
        if (cancelled) {
          return;
        }
        setCatalog(items);
        if (items.length && !catalogId) {
          setCatalogId(items[0].id);
          setName(items[0].name);
          setLocation(items[0].location);
          setWebsite(items[0].website);
          setDescription(items[0].description);
        }
      })
      .catch((requestError) => {
        if (!cancelled) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : 'Could not load incubator catalog.',
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleCatalogChange = (nextCatalogId: string) => {
    setCatalogId(nextCatalogId);
    const selected = catalog.find((item) => item.id === nextCatalogId);
    if (!selected) {
      return;
    }
    setName(selected.name);
    setLocation(selected.location);
    setWebsite(selected.website);
    setDescription(selected.description);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    const selected = catalog.find((item) => item.id === catalogId);

    const result = await incubatorRegister({
      catalogId,
      name: name.trim(),
      email: email.trim(),
      password,
      location: location.trim(),
      website: website.trim(),
      description: description.trim(),
      focus: selected?.focus || [],
    });

    setIsSubmitting(false);

    if (!result.ok) {
      setError(result.message || 'Registration failed.');
      return;
    }

    navigate('/incubator/portal', { replace: true });
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center px-6 py-10">
      <div className="w-full max-w-xl bg-gray-900 border border-gray-800 rounded-2xl p-8 space-y-6">
        <Link to="/" className="inline-flex items-center gap-2">
          <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
            <Building2 className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold">Incubator Portal</span>
        </Link>

        <div>
          <h1 className="text-3xl font-bold mb-2">Register Incubator</h1>
          <p className="text-gray-400">Create your incubator account and publish opportunities.</p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-1">
            <label className="text-sm text-gray-300">Incubator Catalog ID</label>
            <select
              value={catalogId}
              onChange={(event) => handleCatalogChange(event.target.value)}
              required
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              {catalog.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} ({item.id})
                </option>
              ))}
            </select>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm text-gray-300">Display Name</label>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <div className="space-y-1">
              <label className="text-sm text-gray-300">Contact Email</label>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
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

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm text-gray-300">Location</label>
              <input
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <div className="space-y-1">
              <label className="text-sm text-gray-300">Website</label>
              <input
                value={website}
                onChange={(event) => setWebsite(event.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-sm text-gray-300">Description</label>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="w-full min-h-24 bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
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
            {isSubmitting ? 'Creating account...' : 'Create Incubator Account'}
          </Button>
        </form>

        <p className="text-sm text-gray-400">
          Already registered?{' '}
          <Link to="/incubator/login" className="text-emerald-400 hover:text-emerald-300">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
