import { Link } from 'react-router';
import { Rocket, Users, Zap, Network, BarChart3, MessageSquare, Check } from 'lucide-react';
import { Button } from '../components/ui/button';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Header */}
      <header className="border-b bg-white">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Rocket className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold">CoFound</span>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <a href="#how-it-works" className="text-gray-600 hover:text-gray-900">How It Works</a>
            <a href="#features" className="text-gray-600 hover:text-gray-900">Features</a>
            <a href="#pricing" className="text-gray-600 hover:text-gray-900">Pricing</a>
            <Link to="/auth/register">
              <Button className="bg-blue-600 hover:bg-blue-700">Get Started</Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-6 py-20">
        <div className="flex flex-col lg:flex-row items-center gap-12">
          <div className="flex-1 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-sm">
              <Users className="w-4 h-4" />
              JOIN 100+ BUILDERS
            </div>
            <h1 className="text-5xl lg:text-6xl font-bold leading-tight">
              Build Together,<br />
              <span className="text-blue-600">Better.</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-lg">
              Find the perfect co-founders and accountability partners to turn your vision into reality. Join a community of driven builders today.
            </p>
            <div className="flex gap-4">
              <Link to="/auth/register">
                <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
                  Start Building Now
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="gap-2">
                <div className="w-10 h-10 bg-gray-900 rounded-full flex items-center justify-center">
                  <div className="w-0 h-0 border-t-[6px] border-t-transparent border-l-[10px] border-l-white border-b-[6px] border-b-transparent ml-1" />
                </div>
                See How It Works
              </Button>
            </div>
          </div>
          <div className="flex-1">
            <img 
              src="https://images.unsplash.com/photo-1739298061740-5ed03045b280?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxidXNpbmVzcyUyMHRlYW0lMjBtZWV0aW5nJTIwY29sbGFib3JhdGlvbnxlbnwxfHx8fDE3NzIyNTI5NjN8MA&ixlib=rb-4.1.0&q=80&w=1080"
              alt="Team collaboration"
              className="rounded-2xl shadow-2xl w-full"
            />
          </div>
        </div>
      </section>

      {/* Three Simple Steps */}
      <section id="how-it-works" className="bg-white py-20">
        <div className="container mx-auto px-6">
          <h2 className="text-4xl font-bold text-center mb-4">Three Simple Steps</h2>
          <p className="text-gray-600 text-center mb-16 max-w-2xl mx-auto">
            Our streamlined process helps you find your ideal partner in no time through data-driven matching.
          </p>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-gray-50 rounded-2xl p-8 space-y-4">
              <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold">Create Profile</h3>
              <p className="text-gray-600">
                Share your vision, skills, and what you're looking for in a partner. Let the community know your unique value.
              </p>
            </div>

            <div className="bg-gray-50 rounded-2xl p-8 space-y-4">
              <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold">Smart Match</h3>
              <p className="text-gray-600">
                Our algorithm connects you with compatible founders based on shared goals, technical needs, and cultural values.
              </p>
            </div>

            <div className="bg-gray-50 rounded-2xl p-8 space-y-4">
              <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center">
                <Rocket className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold">Start Building</h3>
              <p className="text-gray-600">
                Launch your project with the right team, set milestones, and stay accountable with our built-in tracker.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="container mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4">Everything you need to ship</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            The first-of-its-kind platform designed specifically for pre-seed founders and solo builders seeking growth.
          </p>
          <button className="text-blue-600 font-medium mt-4 inline-flex items-center gap-2 hover:gap-3 transition-all">
            Explore all features →
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white border rounded-2xl p-8 space-y-4 hover:shadow-lg transition-shadow">
            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center">
              <Network className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-xl font-bold">Global Network</h3>
            <p className="text-gray-600">
              Access thousands of founders worldwide. Connect with creators, expertise, and industries.
            </p>
          </div>

          <div className="bg-white border rounded-2xl p-8 space-y-4 hover:shadow-lg transition-shadow">
            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-xl font-bold">Growth Tracking</h3>
            <p className="text-gray-600">
              Visual dashboards to track your MVP progress and partnership health in real-time.
            </p>
          </div>

          <div className="bg-white border rounded-2xl p-8 space-y-4 hover:shadow-lg transition-shadow">
            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center">
              <MessageSquare className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-xl font-bold">Community Hub</h3>
            <p className="text-gray-600">
              Exclusive access to mastermind groups, pitch practices, and founder office hours.
            </p>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-gray-900 text-white py-20">
        <div className="container mx-auto px-6">
          <h2 className="text-4xl font-bold text-center mb-4">Wall of Success</h2>
          <p className="text-gray-400 text-center mb-16">
            Join the hundreds of founders who met on CoFound and raised over $50M collectively.
          </p>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-gray-800 rounded-2xl p-8 space-y-4">
              <div className="flex items-center gap-4">
                <img 
                  src="https://images.unsplash.com/photo-1689600944138-da3b150d9cb8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBoZWFkc2hvdCUyMHBvcnRyYWl0JTIwYnVzaW5lc3N8ZW58MXx8fHwxNzcyMjIwNzk3fDA&ixlib=rb-4.1.0&q=80&w=1080"
                  alt="Alex Rivera"
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div>
                  <div className="font-bold">Alex Rivera</div>
                  <div className="text-sm text-gray-400">CEO & NewsEditor</div>
                </div>
              </div>
              <p className="text-gray-300 italic">
                "I found my CS founder in 3 days. We just closed our $2M seed round. The matching algorithm is on point!"
              </p>
            </div>

            <div className="bg-gray-800 rounded-2xl p-8 space-y-4">
              <div className="flex items-center gap-4">
                <img 
                  src="https://images.unsplash.com/photo-1573497620166-aef748c8c792?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlbnRyZXByZW5ldXIlMjB3b21hbiUyMGJ1c2luZXNzJTIwcG9ydHJhaXR8ZW58MXx8fHwxNzcyMjk5MTAzfDA&ixlib=rb-4.1.0&q=80&w=1080"
                  alt="Sarah Chen"
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div>
                  <div className="font-bold">Sarah Chen</div>
                  <div className="text-sm text-gray-400">Founder @ StartupHub</div>
                </div>
              </div>
              <p className="text-gray-300 italic">
                "The accountability partner feature kept the judging through the hardest months. Best investment for solo founders."
              </p>
            </div>

            <div className="bg-gray-800 rounded-2xl p-8 space-y-4">
              <div className="flex items-center gap-4">
                <img 
                  src="https://images.unsplash.com/photo-1639422633773-041d9fa609af?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0ZWNoJTIwZW50cmVwcmVuZXVyJTIwbWFsZSUyMHBvcnRyYWl0fGVufDF8fHx8MTc3MjI5OTEwMnww&ixlib=rb-4.1.0&q=80&w=1080"
                  alt="Marcus Thorne"
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div>
                  <div className="font-bold">Marcus Thorne</div>
                  <div className="text-sm text-gray-400">Tech Lead @ Innovation</div>
                </div>
              </div>
              <p className="text-gray-300 italic">
                "Networking from corporate to startup was every. CoFound gave me the network and the co-founder I needed in one."
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="container mx-auto px-6 py-20">
        <h2 className="text-4xl font-bold text-center mb-4">Invest in your Vision</h2>
        <p className="text-gray-600 text-center mb-16">
          Simple, transparent pricing to find your perfect partner
        </p>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <div className="border rounded-2xl p-8 space-y-6">
            <div>
              <h3 className="text-xl font-bold mb-2">Builder</h3>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-bold">$0</span>
                <span className="text-gray-600">/mo</span>
              </div>
            </div>
            <ul className="space-y-3">
              <li className="flex items-start gap-2">
                <Check className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <span className="text-gray-600">3 AI Matches per week</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <span className="text-gray-600">Basic Profile Customization</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <span className="text-gray-600">Public Directory Access</span>
              </li>
            </ul>
            <Button variant="outline" className="w-full">Get Started</Button>
          </div>

          <div className="border-2 border-blue-600 rounded-2xl p-8 space-y-6 relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-blue-600 text-white px-4 py-1 rounded-full text-sm font-medium">
              MOST POPULAR
            </div>
            <div>
              <h3 className="text-xl font-bold mb-2">Accelerator</h3>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-bold">$29</span>
                <span className="text-gray-600">/mo</span>
              </div>
            </div>
            <ul className="space-y-3">
              <li className="flex items-start gap-2">
                <Check className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <span className="text-gray-600">Unlimited AI Matching</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <span className="text-gray-600">Advanced Filter Options</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <span className="text-gray-600">Verified Badge Profile</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <span className="text-gray-600">Priority Chat Exclusivity</span>
              </li>
            </ul>
            <Button className="w-full bg-blue-600 hover:bg-blue-700">Go Premium</Button>
          </div>

          <div className="border rounded-2xl p-8 space-y-6">
            <div>
              <h3 className="text-xl font-bold mb-2">Venture</h3>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-bold">$99</span>
                <span className="text-gray-600">/mo</span>
              </div>
            </div>
            <ul className="space-y-3">
              <li className="flex items-start gap-2">
                <Check className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <span className="text-gray-600">Three profiles/team/actors</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <span className="text-gray-600">Company Page</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <span className="text-gray-600">Investor Network Access</span>
              </li>
            </ul>
            <Button variant="outline" className="w-full">Contact Sales</Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Rocket className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold">CoFound</span>
              </div>
              <p className="text-gray-400 text-sm">
                The premier marketplace for entrepreneurs to find partners and turn their vision into tech.
              </p>
            </div>

            <div>
              <h4 className="font-bold mb-4">PLATFORM</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><a href="#" className="hover:text-white">How it works</a></li>
                <li><a href="#" className="hover:text-white">Matching Engine</a></li>
                <li><a href="#" className="hover:text-white">Success Stories</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-4">COMPANY</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><a href="#" className="hover:text-white">About Us</a></li>
                <li><a href="#" className="hover:text-white">Careers</a></li>
                <li><a href="#" className="hover:text-white">Privacy</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-4">NEWSLETTER</h4>
              <p className="text-gray-400 text-sm mb-4">
                Weekly startup insights and co-founder profiles
              </p>
              <div className="flex gap-2">
                <input 
                  type="email" 
                  placeholder="Your email" 
                  className="flex-1 px-4 py-2 bg-gray-800 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <Button className="bg-blue-600 hover:bg-blue-700">Join</Button>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 text-center text-gray-400 text-sm">
            © 2024 CoFound. Build the future of tech.
          </div>
        </div>
      </footer>
    </div>
  );
}
