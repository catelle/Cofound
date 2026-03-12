import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Building2, MapPin } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { fetchPublicIncubators, type IncubatorView } from '../../lib/currentUser';

export default function IncubatorsPage() {
  const [incubators, setIncubators] = useState<IncubatorView[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setIsLoading(true);
      setError('');
      try {
        const data = await fetchPublicIncubators();
        if (!cancelled) {
          setIncubators(data);
        }
      } catch (requestError) {
        if (!cancelled) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : 'Could not load incubators.',
          );
          setIncubators([]);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    load().catch(() => {
      if (!cancelled) {
        setError('Could not load incubators.');
        setIsLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Incubators</h1>
          <p className="text-gray-400">
            Explore programmes and opportunities from partner incubators.
          </p>
        </div>

        {error && (
          <div className="bg-red-900/20 border border-red-500/40 rounded-lg p-3 text-sm text-red-200">
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="text-gray-400">Loading incubators...</div>
        ) : incubators.length === 0 ? (
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 text-center text-gray-400">
            No incubators available right now.
          </div>
        ) : (
          <div className="grid lg:grid-cols-2 xl:grid-cols-3 gap-5">
            {incubators.map((incubator) => (
              <div
                key={incubator.id}
                className="bg-gray-900 border border-gray-800 rounded-2xl p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-lg font-semibold">{incubator.name}</div>
                    <div className="text-xs text-gray-400 flex items-center gap-1 mt-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {incubator.location}
                    </div>
                  </div>
                  <div className="w-10 h-10 rounded-lg bg-blue-900/30 border border-blue-800 flex items-center justify-center">
                    <Building2 className="w-5 h-5 text-blue-300" />
                  </div>
                </div>

                <p className="text-sm text-gray-300">{incubator.description}</p>

                <div className="flex flex-wrap gap-2">
                  {incubator.focus.map((item) => (
                    <span
                      key={`${incubator.id}-${item}`}
                      className="px-2.5 py-1 rounded-full bg-gray-800 border border-gray-700 text-xs text-gray-200"
                    >
                      {item}
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={incubator.website}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-blue-300 hover:text-blue-200 truncate"
                  >
                    {incubator.website}
                  </a>
                </div>

                <Link to={`/dashboard/incubators/${incubator.id}`}>
                  <Button className="w-full bg-blue-600 hover:bg-blue-700">
                    View Details
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
