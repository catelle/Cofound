import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowLeft, CalendarDays, CheckCircle2, Globe, MapPin } from 'lucide-react';
import { Button } from '../../components/ui/button';
import {
  fetchPublicIncubatorDetailsById,
  type IncubatorDetailsView,
} from '../../lib/currentUser';

export default function IncubatorDetailsPage() {
  const { id = '' } = useParams();
  const [incubator, setIncubator] = useState<IncubatorDetailsView | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setIsLoading(true);
      setError('');
      try {
        const details = await fetchPublicIncubatorDetailsById(id);
        if (!cancelled) {
          setIncubator(details);
          if (!details) {
            setError('Incubator not found.');
          }
        }
      } catch (requestError) {
        if (!cancelled) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : 'Could not load incubator details.',
          );
          setIncubator(null);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    load().catch(() => {
      if (!cancelled) {
        setError('Could not load incubator details.');
        setIsLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="max-w-6xl mx-auto text-gray-400">Loading incubator page...</div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <Link to="/dashboard/incubators" className="inline-flex items-center gap-2 text-sm text-blue-300 hover:text-blue-200">
          <ArrowLeft className="w-4 h-4" />
          Back to incubators
        </Link>

        {error || !incubator ? (
          <div className="bg-red-900/20 border border-red-500/40 rounded-lg p-3 text-sm text-red-200">
            {error || 'Incubator not found.'}
          </div>
        ) : (
          <>
           <section className="relative overflow-hidden rounded-3xl border border-gray-800 bg-gradient-to-br from-blue-950/60 via-gray-900 to-cyan-950/40 p-10">
  <div className="max-w-3xl space-y-6">

    <h1 className="text-4xl md:text-6xl font-bold leading-tight">
      {incubator.heroTitle || incubator.name}
    </h1>

    <p className="text-gray-300 text-lg">
      {incubator.heroSubtitle || incubator.description}
    </p>

    <div className="flex flex-wrap gap-4 text-sm text-gray-300">
      <span className="flex items-center gap-2">
        <MapPin className="w-4 h-4" />
        {incubator.location}
      </span>

      <a
        href={incubator.website}
        target="_blank"
        className="flex items-center gap-2 text-blue-400"
      >
        <Globe className="w-4 h-4" />
        Website
      </a>
    </div>

    <div className="flex gap-3 pt-4">
      <Link to="/dashboard/team">
        <Button size="lg">Join this incubator</Button>
      </Link>

      <a href={incubator.website} target="_blank">
        <Button variant="outline" size="lg">Visit website</Button>
      </a>
    </div>
  </div>
</section>
<section className="grid md:grid-cols-3 gap-6">
  <div className="col-span-2 bg-gray-900 rounded-2xl p-6 border border-gray-800">
    <h2 className="text-2xl font-semibold mb-3">
      Why {incubator.name}?
    </h2>

    <p className="text-gray-300 leading-relaxed">
      {incubator.about || incubator.description}
    </p>
  </div>

  <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
    <h3 className="font-semibold mb-3">Focus Areas</h3>

    <div className="flex flex-wrap gap-2">
      {incubator.focus.map(area => (
        <span
          key={area}
          className="px-3 py-1 rounded-full bg-blue-900/40 text-sm"
        >
          {area}
        </span>
      ))}
    </div>
  </div>
</section>

            <section className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
                <h2 className="text-xl font-semibold">About {incubator.name}</h2>
                <p className="text-gray-300 leading-relaxed">{incubator.about || incubator.description}</p>
              </div>
              <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-3">
                <h3 className="font-semibold">Focus Areas</h3>
                <div className="flex flex-wrap gap-2">
                  {incubator.focus.map((area) => (
                    <span
                      key={area}
                      className="px-2.5 py-1 rounded-full bg-blue-900/30 border border-blue-800 text-xs text-blue-100"
                    >
                      {area}
                    </span>
                  ))}
                </div>
              </div>
            </section>

          <section className="space-y-6">
  <h2 className="text-2xl font-semibold text-center">
    What founders get
  </h2>

  <div className="grid md:grid-cols-3 gap-6">
    {(incubator.valueProps.length
      ? incubator.valueProps
      : ['Founder-focused advisory']
    ).map(item => (
      <div
        key={item}
        className="bg-gray-900 border border-gray-800 rounded-2xl p-6"
      >
        <CheckCircle2 className="w-6 h-6 text-emerald-400 mb-3" />
        <p className="text-gray-200">{item}</p>
      </div>
    ))}
  </div>
</section>

            <section className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-blue-400" />
                <div className="text-center space-y-2">
    <h2 className="text-3xl font-semibold">
      Programs
    </h2>
    <p className="text-gray-400">
      Explore the programs offered by {incubator.name}
    </p>
  </div>
              </div>
              {incubator.programmes.length === 0 ? (
                <div className="text-sm text-gray-500">No active programmes published yet.</div>
              ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  {incubator.programmes.map((programme) => (
                    <div key={programme.id} className="bg-gray-800 border border-gray-700 rounded-xl p-4 space-y-2">
                      <div className="font-medium">{programme.title}</div>
                      <div className="text-xs text-gray-400">Status: {programme.status}</div>
                      <p className="text-sm text-gray-300">{programme.summary}</p>
                      <div className="text-xs text-gray-400">
                        Duration: {programme.duration || '-'} | Start: {programme.startDate || '-'}
                      </div>
                      <div className="text-xs text-gray-400">Eligibility: {programme.eligibility || '-'}</div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
              <h3 className="text-xl font-semibold">Opportunities</h3>
              {incubator.opportunities.length === 0 ? (
                <div className="text-sm text-gray-500">No opportunities posted yet.</div>
              ) : (
                <div className="space-y-3">
                  {incubator.opportunities.map((opportunity) => (
                    <div key={opportunity.id} className="bg-gray-800 border border-gray-700 rounded-xl p-4 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="font-medium">{opportunity.title}</div>
                        <span className="text-xs px-2 py-1 rounded-full bg-gray-700 text-gray-200">
                          {opportunity.type}
                        </span>
                      </div>
                      <p className="text-sm text-gray-300">{opportunity.description}</p>
                      <div className="text-xs text-gray-400">Deadline: {opportunity.deadline || '-'}</div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
              <h3 className="text-xl font-semibold">FAQ</h3>
              {incubator.faq.length === 0 ? (
                <div className="text-sm text-gray-500">No FAQ published yet.</div>
              ) : (
                <div className="space-y-3">
                  {incubator.faq.map((item, index) => (
                    <div key={`${item.question}-${index}`} className="bg-gray-800 border border-gray-700 rounded-xl p-4">
                      <div className="font-medium mb-1">{item.question}</div>
                      <div className="text-sm text-gray-300">{item.answer}</div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* <section className="bg-gradient-to-r from-blue-700 to-cyan-700 rounded-2xl p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <div className="text-xl font-semibold">Want to join {incubator.name}?</div>
                <div className="text-sm text-blue-100">
                  Lock your team first, then request to meet or join from the Team page.
                </div>
              </div>
              <Link to="/dashboard/team">
                <Button className="bg-white text-blue-800 hover:bg-blue-50">Go to Team Space</Button>
              </Link>
            </section> */}
            <section className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">

  <h2 className="text-3xl font-bold">
    Ready to join {incubator.name}?
  </h2>

  <p className="text-blue-100">
    Build your team, lock your team first,  and apply to join the incubator.
  </p>

  <Link to="/dashboard/team">
    <Button size="lg" className="bg-white text-blue-700 hover:bg-blue-50">
      Go to Team Space
    </Button>
  </Link>

</section>
          </>
        )}
      </div>
    </div>
  );
}
