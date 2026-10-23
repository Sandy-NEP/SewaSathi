import { Link } from 'react-router-dom';
import { ShieldCheck, Sparkles, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { Logo } from './Logo.jsx';

const SERVICE_GROUPS = [
  {
    title: 'Popular Services',
    items: [
      ['plumber', 'Plumbing Services'],
      ['electrician', 'Electrician & Wiring'],
      ['carpenter', 'Carpenter & Woodwork'],
      ['computer-technician', 'Computer & IT Repair'],
      ['ac-repairer', 'AC Installation & Repair'],
    ],
  },
  {
    title: 'Home Services',
    items: [
      ['cleaner', 'House Cleaning'],
      ['painter', 'Wall Painting'],
      ['mechanic', 'Vehicle Mechanics'],
      ['photographer', 'Photography'],
      ['tutor', 'Home Tuition'],
    ],
  },
];

const COMPANY_LINKS = [
  { to: '/about', label: 'About SewaSathi', icon: Sparkles, color: 'text-indigo-400' },
  { to: '/privacy-policy', label: 'Privacy & Rules', icon: ShieldCheck, color: 'text-emerald-400' },
];

export const Footer = () => {
  const { user, isApprovedProvider, isProvider } = useAuth();
  const isUserProvider = Boolean(isApprovedProvider || isProvider || user?.role === 'provider');

  return (
    <footer className="bg-slate-900 text-slate-400 pt-10 sm:pt-12 pb-8 sm:pb-10 border-t border-slate-800 mt-6 sm:mt-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800">
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-4">
            <Logo theme="dark" size="md" />
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              The modern platform connecting homeowners and businesses with verified local service professionals. Safe, certified, and hassle-free.
            </p>
            <div className="flex items-center gap-4 text-xs font-semibold text-slate-300">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <ShieldCheck className="w-4 h-4" /> 100% Verified Providers
              </span>
              <span className="flex items-center gap-1.5 text-indigo-400">
                <CheckCircle2 className="w-4 h-4" /> Real Completed Reviews
              </span>
            </div>
          </div>

          {SERVICE_GROUPS.map((group) => (
            <div key={group.title}>
              <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
                {group.title}
              </h4>
              <ul className="space-y-2.5 text-sm">
                {group.items.map(([slug, label]) => (
                  <li key={slug}>
                    <Link to={`/find-service?category=${slug}`} className="hover:text-white transition-colors">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Company & Legal Col */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Company & Legal
            </h4>
            <ul className="space-y-2.5 text-sm">
              {COMPANY_LINKS.map(({ to, label, icon: Icon, color }) => (
                <li key={to}>
                  <Link to={to} className="hover:text-white transition-colors flex items-center gap-1.5 text-slate-300">
                    <Icon className={`w-3.5 h-3.5 ${color}`} /> {label}
                  </Link>
                </li>
              ))}
              {!isUserProvider ? (
                <>
                  <li>
                    <Link to="/become-provider" className="text-indigo-400 font-semibold hover:text-indigo-300 flex items-center gap-1">
                      Become a Provider
                    </Link>
                  </li>
                  <li>
                    <Link to="/verification-status" className="hover:text-white transition-colors">
                      Application Status
                    </Link>
                  </li>
                </>
              ) : (
                <li>
                  <Link to="/provider-dashboard" className="text-indigo-400 font-semibold hover:text-indigo-300 flex items-center gap-1">
                    Provider Dashboard
                  </Link>
                </li>
              )}
              <li>
                <Link to="/find-service" className="hover:text-white transition-colors">
                  Find a Professional
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} SewaSathi Platform Inc. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link to="/about" className="hover:text-slate-300 transition-colors">About Us</Link>
            <span>•</span>
            <Link to="/privacy-policy" className="hover:text-slate-300 transition-colors">Privacy Policy</Link>
            <span>•</span>
            <Link to="/privacy-policy#rules" className="hover:text-slate-300 transition-colors">Platform Rules</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
