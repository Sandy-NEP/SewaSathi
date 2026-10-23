import { useState } from 'react';
import {
  ShieldCheck,
  Lock,
  FileText,
  Eye,
  CheckCircle2,
  AlertTriangle,
  Users,
  Scale,
  Clock,
  Mail,
  Building,
  Check,
} from 'lucide-react';

const SECTIONS = [
  { id: 'all', title: 'Full Policy' },
  { id: 'collection', title: '1. Data We Collect' },
  { id: 'usage', title: '2. How Data is Used' },
  { id: 'rules', title: '3. Rules & Regulations' },
  { id: 'verification', title: '4. Provider ID Security' },
  { id: 'sharing', title: '5. Data Sharing' },
  { id: 'rights', title: '6. Your Rights & Choices' },
  { id: 'contact', title: '7. Contact & Support' },
];

const COLLECTED = [
  { title: 'A. Customer Information', text: 'Account registration credentials (full name, email address, password hash, phone number), physical service address, city, district, booking requirements, problem description notes, and uploaded issue photos.' },
  { title: 'B. Service Provider Information & Verification Files', text: 'Professional biography, years of experience, primary service categories, service coverage areas, hourly/starting rates, and sensitive verification documents (Government National ID / Citizenship card front and back, vocational training certificates, trade licenses).' },
  { title: 'C. Transaction & Review Records', text: 'Historical booking appointments, status transitions (pending, accepted, completed, cancelled), customer star ratings (1 to 5), and written feedback reviews.' },
];

const USAGE = [
  ['Facilitating Bookings:', 'Connecting customers with matching service providers in their designated city or neighborhood.'],
  ['Manual Identity & Skill Verification:', 'Dedicated administrative review of government IDs and trade certificates before granting provider approval.'],
  ['Real-Time System Notifications:', 'Dispatching notifications for new job requests, status updates, appointment confirmations, and reviews.'],
  ['Platform Security & Fraud Prevention:', 'Preventing duplicate registrations, abusive behavior, and unauthorized administrative access.'],
];

const RULE_GROUPS = [
  {
    title: 'Rules for Customers', icon: Users, panel: 'bg-indigo-50/60 border-indigo-100', heading: 'text-indigo-950', iconColor: 'text-indigo-600', list: 'text-slate-700',
    items: [
      'Provide genuine service addresses and accurate descriptions of the maintenance issue.',
      'Ensure a safe, accessible environment for visiting service professionals.',
      'Honor agreed appointments or cancel in advance if emergencies arise.',
      'Submit honest, constructive reviews based solely on verified completed experiences.',
    ],
  },
  {
    title: 'Rules for Service Providers', icon: ShieldCheck, panel: 'bg-emerald-50/60 border-emerald-100', heading: 'text-emerald-950', iconColor: 'text-emerald-600', list: 'text-slate-700',
    items: [
      'Submit authentic, unaltered government identification and professional credentials.',
      'Arrive on time during scheduled time slots and communicate any unforeseen delays promptly.',
      'Maintain transparent pricing — no undisclosed fees or sudden extortionate rate hikes.',
      'Adhere to high workmanship safety standards and treat clients with professional respect.',
    ],
  },
  {
    title: 'Strictly Prohibited Conduct', icon: AlertTriangle, panel: 'bg-rose-50/60 border-rose-100', heading: 'text-rose-950', iconColor: 'text-rose-600', list: 'text-rose-900/90',
    items: [
      'Creating fake accounts or impersonating another individual or licensed technician.',
      'Submitting fraudulent reviews or attempting review manipulation.',
      'Harassment, abusive language, discrimination, or unsafe on-site behavior.',
      'Circumventing platform safety policies or submitting malicious file uploads.',
    ],
  },
];

const SECURITY = [
  { title: 'Encrypted Storage', text: 'Files are securely stored in isolated cloud buckets with access restricted by signed URL tokens.' },
  { title: 'Admin-Only Review Access', text: 'Only authorized SewaSathi compliance administrators can inspect documents for approval decisions.' },
];

const RIGHTS = [
  { title: 'Profile Edits', text: 'Update your name, phone number, city, or profile photo at any time from your account settings.' },
  { title: 'Review Management', text: 'Edit or amend your submitted reviews from the "My Reviews" dashboard if service details change.' },
  { title: 'Account Erasure', text: 'Request complete deletion of your account and associated records by contacting support.' },
];

const PolicySection = ({ id, icon: Icon, color, title, subtitle, dark, children }) => (
  <section
    id={id}
    className={
      dark
        ? 'p-8 rounded-3xl bg-slate-900 text-white shadow-2xl space-y-6'
        : 'p-8 rounded-3xl bg-white border border-slate-100 shadow-xl shadow-slate-100/60 space-y-6'
    }
  >
    <div className={`flex items-center gap-3 border-b pb-4 ${dark ? 'border-white/10' : 'border-slate-100'}`}>
      <div className={`w-10 h-10 rounded-2xl ${color} flex items-center justify-center font-bold`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <h2 className={`text-xl font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>{title}</h2>
        <p className="text-xs text-slate-400">{subtitle}</p>
      </div>
    </div>
    {children}
  </section>
);

export const PlatformRules = () => {
  const [activeSection, setActiveSection] = useState('all');

  return (
    <div className="space-y-10 sm:space-y-12 pb-6 sm:pb-8">
      {/* 1. HEADER HERO */}
      <section className="relative pt-14 pb-16 overflow-hidden bg-linear-to-b from-indigo-50/70 via-white to-slate-50 border-b border-slate-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-100/80 text-indigo-800 text-xs font-extrabold shadow-2xs">
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
            <span>Legal, Privacy & Compliance</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            Privacy Policy & Platform Rules
          </h1>

          <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Your trust and privacy are fundamental to SewaSathi. This document outlines how your personal data is collected, secured, and processed, as well as the rules governing all platform participants.
          </p>

          <div className="flex items-center justify-center gap-4 text-xs font-semibold text-slate-500 pt-2">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-indigo-500" /> Last Updated: August 2026
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5 text-emerald-600">
              <Lock className="w-3.5 h-3.5" /> End-to-End Database RLS Enforced
            </span>
          </div>
        </div>
      </section>

      {/* 2. MAIN CONTENT AREA */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-10 items-start">
          {/* Sticky Table of Contents Sidebar */}
          <div className="lg:col-span-1 sticky top-24 space-y-2 p-4 rounded-3xl bg-slate-50 border border-slate-100 hidden lg:block">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block px-3 py-1">
              Table of Contents
            </span>
            {SECTIONS.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => {
                  setActiveSection(sec.id);
                  document.getElementById(sec.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                  activeSection === sec.id
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-white hover:text-indigo-600'
                }`}
              >
                {sec.title}
              </button>
            ))}
          </div>

          {/* Main Legal Sections */}
          <div className="lg:col-span-3 space-y-12 text-slate-700">
            <PolicySection
              id="collection"
              icon={FileText}
              color="bg-indigo-50 text-indigo-600"
              title="1. Information We Collect"
              subtitle="Data gathered directly and automatically"
            >
              <div className="space-y-4 text-xs sm:text-sm leading-relaxed">
                <p>
                  To provide a safe and reliable local service marketplace, SewaSathi collects information under the following categories:
                </p>
                <div className="space-y-3">
                  {COLLECTED.map(({ title, text }) => (
                    <div key={title} className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                      <h4 className="font-bold text-slate-900">{title}</h4>
                      <p className="text-xs text-slate-600 mt-1">{text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </PolicySection>

            <PolicySection
              id="usage"
              icon={Eye}
              color="bg-emerald-50 text-emerald-600"
              title="2. How We Use and Process Your Information"
              subtitle="Purposes of processing and platform functionality"
            >
              <div className="space-y-3 text-xs sm:text-sm leading-relaxed">
                <p>We use collected data solely for legitimate operational purposes:</p>
                <ul className="space-y-2.5">
                  {USAGE.map(([title, text]) => (
                    <li key={title} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span><strong>{title}</strong> {text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </PolicySection>

            <PolicySection
              id="rules"
              icon={Scale}
              color="bg-amber-50 text-amber-600"
              title="3. Platform Rules & Code of Conduct"
              subtitle="Mandatory guidelines for all customers and providers"
            >
              <div className="space-y-5 text-xs sm:text-sm leading-relaxed">
                {RULE_GROUPS.map(({ title, icon: Icon, panel, heading, iconColor, list, items }) => (
                  <div key={title} className={`p-5 rounded-2xl border space-y-2 ${panel}`}>
                    <h3 className={`font-bold flex items-center gap-2 ${heading}`}>
                      <Icon className={`w-4 h-4 ${iconColor}`} /> {title}
                    </h3>
                    <ul className={`space-y-1.5 text-xs list-disc list-inside ${list}`}>
                      {items.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
            </PolicySection>

            <PolicySection
              id="verification"
              icon={Lock}
              color="bg-purple-50 text-purple-600"
              title="4. Provider Document Security & Storage"
              subtitle="How we protect your sensitive identification files"
            >
              <div className="space-y-3 text-xs sm:text-sm leading-relaxed">
                <p>
                  National identity documents and trade certificates submitted during provider registration are treated as strictly confidential.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {SECURITY.map(({ title, text }) => (
                    <div key={title} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                      <div className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-600" /> {title}
                      </div>
                      <p className="text-[11px] text-slate-500">{text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </PolicySection>

            <PolicySection
              id="sharing"
              icon={Building}
              color="bg-blue-50 text-blue-600"
              title="5. Data Sharing & Third Parties"
              subtitle="Our promise on zero data selling"
            >
              <div className="space-y-3 text-xs sm:text-sm leading-relaxed">
                <p className="font-bold text-slate-900">
                  SewaSathi DOES NOT sell, rent, or trade your personal information to third-party advertisers.
                </p>
                <p>Information is shared only under specific necessary conditions:</p>
                <ul className="space-y-1.5 list-disc list-inside text-xs">
                  <li><strong>With Your Matched Provider:</strong> Sharing your service location address, phone number, and issue notes so the technician can perform the service.</li>
                  <li><strong>Legal Compliance:</strong> When required by court orders, governmental authorities, or applicable laws.</li>
                </ul>
              </div>
            </PolicySection>

            <PolicySection
              id="rights"
              icon={CheckCircle2}
              color="bg-teal-50 text-teal-600"
              title="6. Your Rights & Account Control"
              subtitle="Accessing, modifying, and deleting your data"
            >
              <div className="space-y-3 text-xs sm:text-sm leading-relaxed">
                <p>You maintain complete authority over your information on SewaSathi:</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  {RIGHTS.map(({ title, text }) => (
                    <div key={title} className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                      <h5 className="font-bold text-xs text-slate-900">{title}</h5>
                      <p className="text-[11px] text-slate-500 mt-1">{text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </PolicySection>

            <PolicySection
              id="contact"
              icon={Mail}
              color="bg-indigo-600 text-white"
              title="7. Privacy Support & Grievance Office"
              subtitle="Questions, reports, or legal inquiries"
              dark
            >
              <div className="space-y-4 text-xs sm:text-sm text-slate-300 leading-relaxed">
                <p>
                  If you have any questions regarding this Privacy Policy, wish to exercise your data rights, or want to report a rule violation, reach out to our dedicated support desk:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                    <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">Email Helpdesk</span>
                    <p className="font-bold text-white text-xs">privacy@sewasathi.com</p>
                    <p className="text-[11px] text-slate-400">Standard response turnaround: &lt; 24 hours</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                    <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">Compliance Office</span>
                    <p className="font-bold text-white text-xs">SewaSathi Marketplace Inc.</p>
                    <p className="text-[11px] text-slate-400">Kathmandu, Nepal</p>
                  </div>
                </div>
              </div>
            </PolicySection>
          </div>
        </div>
      </div>
    </div>
  );
};

export const PrivacyPolicy = PlatformRules;
export default PlatformRules;
