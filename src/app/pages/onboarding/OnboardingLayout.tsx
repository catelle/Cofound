import { Outlet, Link } from 'react-router';
import { X, Rocket } from 'lucide-react';
import { OnboardingProfileProvider } from './OnboardingProfileContext';

export default function OnboardingLayout() {
  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <div className="flex items-center justify-between p-6">
        <Link to="/dashboard" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <Rocket className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold">CoFound</span>
        </Link>
        <Link to="/dashboard">
          <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors">
            <X className="w-6 h-6" />
          </button>
        </Link>
      </div>
      
      <OnboardingProfileProvider>
        <div className="container mx-auto px-6 max-w-4xl">
          <Outlet />
        </div>
      </OnboardingProfileProvider>
    </div>
  );
}
