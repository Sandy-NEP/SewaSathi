import React, { useState } from 'react';
import { Link } from 'react-router-dom';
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
  HelpCircle,
  Sparkles,
  ArrowRight,
  Check,
} from 'lucide-react';
import { Badge } from '../components/common/Badge.jsx';
import { Button } from '../components/common/Button.jsx';

export const PlatformRules = () => {
  const [activeSection, setActiveSection] = useState('all');

  const sections = [
    { id: 'all', title: 'Full Policy' },
    { id: 'collection', title: '1. Data We Collect' },
    { id: 'usage', title: '2. How Data is Used' },
    { id: 'rules', title: '3. Rules & Regulations' },
    { id: 'verification', title: '4. Provider ID Security' },
    { id: 'sharing', title: '5. Data Sharing' },
    { id: 'rights', title: '6. Your Rights & Choices' },
    { id: 'contact', title: '7. Contact & Support' },
  ];

  return (
    <div className="space-y-10 sm:space-y-12 pb-6 sm:pb-8">
      {/* 1. HEADER HERO */}
      <section className="relative pt-14 pb-16 overflow-hidden bg-gradient-to-b from-indigo-50/70 via-white to-slate-50 border-b border-slate-100">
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
            {sections.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => {
                  setActiveSection(sec.id);
                  if (sec.id !== 'all') {
                    const el = document.getElementById(sec.id);
                    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }
                }}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                  activeSection === sec.id
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-white hover:text-indigo-600'
                }`}
              >
                {sec.title}
              </button>
            ))}
          </div>

          {/* Main Legal Sections */}
          <div className="lg:col-span-3 space-y-12 text-slate-700">
            {/* SECTION 1: DATA WE COLLECT */}
            <section id="collection" className="p-8 rounded-3xl bg-white border border-slate-100 shadow-xl shadow-slate-100/60 space-y-6">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">1. Information We Collect</h2>
                  <p className="text-xs text-slate-400">Data gathered directly and automatically</p>
                </div>
              </div>

              <div className="space-y-4 text-xs sm:text-sm leading-relaxed">
                <p>
                  To provide a safe and reliable local service marketplace, SewaSathi collects information under the following categories:
                </p>

                <div className="space-y-3">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                    <h4 className="font-bold text-slate-900">A. Customer Information</h4>
                    <p className="text-xs text-slate-600 mt-1">
                      Account registration credentials (full name, email address, password hash, phone number), physical service address, city, district, booking requirements, problem description notes, and uploaded issue photos.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                    <h4 className="font-bold text-slate-900">B. Service Provider Information & Verification Files</h4>
                    <p className="text-xs text-slate-600 mt-1">
                      Professional biography, years of experience, primary service categories, service coverage areas, hourly/starting rates, and sensitive verification documents (Government National ID / Citizenship card front and back, vocational training certificates, trade licenses).
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                    <h4 className="font-bold text-slate-900">C. Transaction & Review Records</h4>
                    <p className="text-xs text-slate-600 mt-1">
                      Historical booking appointments, status transitions (pending, accepted, completed, cancelled), customer star ratings (1 to 5), and written feedback reviews.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* SECTION 2: HOW DATA IS USED */}
            <section id="usage" className="p-8 rounded-3xl bg-white border border-slate-100 shadow-xl shadow-slate-100/60 space-y-6">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                  <Eye className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">2. How We Use and Process Your Information</h2>
                  <p className="text-xs text-slate-400">Purposes of processing and platform functionality</p>
                </div>
              </div>

              <div className="space-y-3 text-xs sm:text-sm leading-relaxed">
                <p>We use collected data solely for legitimate operational purposes:</p>
                <ul className="space-y-2.5">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span><strong>Facilitating Bookings:</strong> Connecting customers with matching service providers in their designated city or neighborhood.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span><strong>Manual Identity & Skill Verification:</strong> Dedicated administrative review of government IDs and trade certificates before granting provider approval.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span><strong>Real-Time System Notifications:</strong> Dispatching notifications for new job requests, status updates, appointment confirmations, and reviews.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span><strong>Platform Security & Fraud Prevention:</strong> Preventing duplicate registrations, abusive behavior, and unauthorized administrative access.</span>
                  </li>
                </ul>
              </div>
            </section>

            {/* SECTION 3: RULES & REGULATIONS */}
            <section id="rules" className="p-8 rounded-3xl bg-white border border-slate-100 shadow-xl shadow-slate-100/60 space-y-6">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                  <Scale className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">3. Platform Rules & Code of Conduct</h2>
                  <p className="text-xs text-slate-400">Mandatory guidelines for all customers and providers</p>
                </div>
              </div>

              <div className="space-y-5 text-xs sm:text-sm leading-relaxed">
                {/* For Customers */}
                <div className="p-5 rounded-2xl bg-indigo-50/60 border border-indigo-100 space-y-2">
                  <h3 className="font-bold text-indigo-950 flex items-center gap-2">
                    <Users className="w-4 h-4 text-indigo-600" />
                    Rules for Customers
                  </h3>
                  <ul className="space-y-1.5 text-xs text-slate-700 list-disc list-inside">
                    <li>Provide genuine service addresses and accurate descriptions of the maintenance issue.</li>
                    <li>Ensure a safe, accessible environment for visiting service professionals.</li>
                    <li>Honor agreed appointments or cancel in advance if emergencies arise.</li>
                    <li>Submit honest, constructive reviews based solely on verified completed experiences.</li>
                  </ul>
                </div>

                {/* For Providers */}
                <div className="p-5 rounded-2xl bg-emerald-50/60 border border-emerald-100 space-y-2">
                  <h3 className="font-bold text-emerald-950 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    Rules for Service Providers
                  </h3>
                  <ul className="space-y-1.5 text-xs text-slate-700 list-disc list-inside">
                    <li>Submit authentic, unaltered government identification and professional credentials.</li>
                    <li>Arrive on time during scheduled time slots and communicate any unforeseen delays promptly.</li>
                    <li>Maintain transparent pricing — no undisclosed fees or sudden extortionate rate hikes.</li>
                    <li>Adhere to high workmanship safety standards and treat clients with professional respect.</li>
                  </ul>
                </div>

                {/* Prohibited Activity */}
                <div className="p-5 rounded-2xl bg-rose-50/60 border border-rose-100 space-y-2">
                  <h3 className="font-bold text-rose-950 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                    Strictly Prohibited Conduct
                  </h3>
                  <ul className="space-y-1.5 text-xs text-rose-900/90 list-disc list-inside">
                    <li>Creating fake accounts or impersonating another individual or licensed technician.</li>
                    <li>Submitting fraudulent reviews or attempting review manipulation.</li>
                    <li>Harassment, abusive language, discrimination, or unsafe on-site behavior.</li>
                    <li>Circumventing platform safety policies or submitting malicious file uploads.</li>
                  </ul>
                </div>
              </div>
            </section>

            {/* SECTION 4: DOCUMENT SECURITY */}
            <section id="verification" className="p-8 rounded-3xl bg-white border border-slate-100 shadow-xl shadow-slate-100/60 space-y-6">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">4. Provider Document Security & Storage</h2>
                  <p className="text-xs text-slate-400">How we protect your sensitive identification files</p>
                </div>
              </div>

              <div className="space-y-3 text-xs sm:text-sm leading-relaxed">
                <p>
                  National identity documents and trade certificates submitted during provider registration are treated as strictly confidential.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                    <div className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-emerald-600" /> Encrypted Storage
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Files are securely stored in isolated cloud buckets with access restricted by signed URL tokens.
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                    <div className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-emerald-600" /> Admin-Only Review Access
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Only authorized SewaSathi compliance administrators can inspect documents for approval decisions.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* SECTION 5: DATA SHARING */}
            <section id="sharing" className="p-8 rounded-3xl bg-white border border-slate-100 shadow-xl shadow-slate-100/60 space-y-6">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                  <Building className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">5. Data Sharing & Third Parties</h2>
                  <p className="text-xs text-slate-400">Our promise on zero data selling</p>
                </div>
              </div>

              <div className="space-y-3 text-xs sm:text-sm leading-relaxed">
                <p className="font-bold text-slate-900">
                  SewaSathi DOES NOT sell, rent, or trade your personal information to third-party advertisers.
                </p>
                <p>
                  Information is shared only under specific necessary conditions:
                </p>
                <ul className="space-y-1.5 list-disc list-inside text-xs">
                  <li><strong>With Your Matched Provider:</strong> Sharing your service location address, phone number, and issue notes so the technician can perform the service.</li>
                  <li><strong>Legal Compliance:</strong> When required by court orders, governmental authorities, or applicable laws.</li>
                </ul>
              </div>
            </section>

            {/* SECTION 6: USER RIGHTS */}
            <section id="rights" className="p-8 rounded-3xl bg-white border border-slate-100 shadow-xl shadow-slate-100/60 space-y-6">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="w-10 h-10 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">6. Your Rights & Account Control</h2>
                  <p className="text-xs text-slate-400">Accessing, modifying, and deleting your data</p>
                </div>
              </div>

              <div className="space-y-3 text-xs sm:text-sm leading-relaxed">
                <p>You maintain complete authority over your information on SewaSathi:</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                    <h5 className="font-bold text-xs text-slate-900">Profile Edits</h5>
                    <p className="text-[11px] text-slate-500 mt-1">Update your name, phone number, city, or profile photo at any time from your account settings.</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                    <h5 className="font-bold text-xs text-slate-900">Review Management</h5>
                    <p className="text-[11px] text-slate-500 mt-1">Edit or amend your submitted reviews from the "My Reviews" dashboard if service details change.</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                    <h5 className="font-bold text-xs text-slate-900">Account Erasure</h5>
                    <p className="text-[11px] text-slate-500 mt-1">Request complete deletion of your account and associated records by contacting support.</p>
                  </div>
                </div>
              </div>
            </section>

            {/* SECTION 7: CONTACT & GRIEVANCE */}
            <section id="contact" className="p-8 rounded-3xl bg-slate-900 text-white shadow-2xl space-y-6">
              <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-bold">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">7. Privacy Support & Grievance Office</h2>
                  <p className="text-xs text-slate-400">Questions, reports, or legal inquiries</p>
                </div>
              </div>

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
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export const PrivacyPolicy = PlatformRules;
export default PlatformRules;
