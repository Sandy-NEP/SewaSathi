import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetCategoriesQuery } from '../redux/api/serviceApi.js';
import { useApplyProviderMutation } from '../redux/api/providerApi.js';
import { useAuth } from '../hooks/useAuth.js';
import { Button } from '../components/common/Button.jsx';
import { ImageUploader } from '../components/common/ImageUploader.jsx';
import { Loader } from '../components/common/Loader.jsx';
import {
  Wrench,
  Zap,
  Hammer,
  Laptop,
  Fan,
  Smartphone,
  Paintbrush,
  Camera,
  GraduationCap,
  Sparkles,
  Car,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Briefcase,
  MapPin,
  Award,
  ArrowRight,
  ArrowLeft,
  FileCheck,
} from 'lucide-react';

const CATEGORY_ICONS = {
  plumber: Wrench,
  electrician: Zap,
  carpenter: Hammer,
  'computer-technician': Laptop,
  'ac-repairer': Fan,
  'mobile-repairer': Smartphone,
  painter: Paintbrush,
  photographer: Camera,
  tutor: GraduationCap,
  cleaner: Sparkles,
  mechanic: Car,
};

const DEFAULT_CATEGORIES = [
  { id: 'c0000000-0000-0000-0000-000000000001', name: 'Plumber', slug: 'plumber', description: 'Pipe fixing, leak repairs, drainage, and water supply solutions.' },
  { id: 'c0000000-0000-0000-0000-000000000002', name: 'Electrician', slug: 'electrician', description: 'Wiring, switchboards, appliance installation, MCB troubleshooting.' },
  { id: 'c0000000-0000-0000-0000-000000000003', name: 'Carpenter', slug: 'carpenter', description: 'Furniture repair, custom woodwork, door/window fitting.' },
  { id: 'c0000000-0000-0000-0000-000000000004', name: 'Computer Technician', slug: 'computer-technician', description: 'PC/Laptop hardware, OS install, virus removal, network setup.' },
  { id: 'c0000000-0000-0000-0000-000000000005', name: 'AC Repairer', slug: 'ac-repairer', description: 'Air conditioner servicing, gas refilling, cooling repair.' },
  { id: 'c0000000-0000-0000-0000-000000000006', name: 'Mobile Repairer', slug: 'mobile-repairer', description: 'Screen replacement, battery fixing, charging port repair.' },
  { id: 'c0000000-0000-0000-0000-000000000007', name: 'Painter', slug: 'painter', description: 'Interior/exterior wall painting, waterproofing, putty finish.' },
  { id: 'c0000000-0000-0000-0000-000000000008', name: 'Photographer', slug: 'photographer', description: 'Events, weddings, portrait photography, product shoots.' },
  { id: 'c0000000-0000-0000-0000-000000000009', name: 'Tutor', slug: 'tutor', description: 'Home tutoring for math, science, languages, coding, music.' },
  { id: 'c0000000-0000-0000-0000-000000000010', name: 'Cleaner', slug: 'cleaner', description: 'Deep home cleaning, sofa/carpet shampooing, sanitation.' },
  { id: 'c0000000-0000-0000-0000-000000000011', name: 'Mechanic', slug: 'mechanic', description: 'Two-wheeler and four-wheeler breakdown, engine tuning.' },
];

export const BecomeProvider = () => {
  const navigate = useNavigate();
  const { isAuthenticated, isProvider, user } = useAuth();
  const { data: catData, isLoading: catLoading } = useGetCategoriesQuery();
  const [applyProvider, { isLoading }] = useApplyProviderMutation();

  const categories = (catData?.data && catData.data.length > 0) ? catData.data : DEFAULT_CATEGORIES;

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    category_id: '',
    experience_years: 2,
    bio: '',
    service_area: user?.district ? `${user.district} District` : '',
    nid_front: '',
    nid_back: '',
    service_certificate: '',
  });

  const [errorMsg, setErrorMsg] = useState(null);

  if (!isAuthenticated) {
    navigate('/login?from=/become-provider');
    return null;
  }

  if (isProvider) {
    navigate('/verification-status');
    return null;
  }

  const selectedCategory = categories.find((c) => c.id === formData.category_id);

  // Validate and proceed to Step 2
  const handleNextStep = (e) => {
    e?.preventDefault();
    setErrorMsg(null);

    if (!formData.category_id) {
      setErrorMsg('Please select your primary service profession.');
      return;
    }

    if (formData.experience_years === '' || Number(formData.experience_years) < 0) {
      setErrorMsg('Please enter a valid number of years of professional experience.');
      return;
    }

    if (!formData.bio || formData.bio.trim().length < 20) {
      setErrorMsg('Please provide a professional bio with at least 20 characters.');
      return;
    }

    if (!formData.service_area || formData.service_area.trim().length < 3) {
      setErrorMsg('Please specify your service providing area in your district (e.g. Dang, Tulsipur & Ghorahi).');
      return;
    }

    setErrorMsg(null);
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Back to Step 1
  const handlePrevStep = () => {
    setErrorMsg(null);
    setStep(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Submit complete application
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!formData.nid_front) {
      setErrorMsg('Please upload the FRONT photo of your Citizenship or National ID.');
      return;
    }

    if (!formData.nid_back) {
      setErrorMsg('Please upload the BACK photo of your Citizenship or National ID.');
      return;
    }

    if (!formData.service_certificate) {
      setErrorMsg(`Please upload your professional trade certificate or training qualification for ${selectedCategory?.name || 'your profession'}.`);
      return;
    }

    try {
      const documents = [
        {
          document_type: 'nid_front',
          file_path: formData.nid_front,
          document_name: 'National ID (Front)',
        },
        {
          document_type: 'nid_back',
          file_path: formData.nid_back,
          document_name: 'National ID (Back)',
        },
        {
          document_type: 'service_certificate',
          file_path: formData.service_certificate,
          document_name: selectedCategory ? `${selectedCategory.name} Trade Certificate` : 'Professional Certificate',
        },
      ];

      await applyProvider({
        category_id: formData.category_id,
        service_title: selectedCategory ? `${selectedCategory.name} Services` : 'Primary Service',
        bio: formData.bio.trim(),
        experience_years: parseInt(formData.experience_years, 10) || 0,
        service_area: formData.service_area.trim(),
        documents,
      }).unwrap();

      navigate('/verification-status');
    } catch (err) {
      const msg =
        err?.data?.errors?.[0]?.message ||
        err?.data?.message ||
        err?.message ||
        'Failed to submit application. Please check all fields and try again.';
      setErrorMsg(msg);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 rounded-3xl p-8 sm:p-12 text-white shadow-xl space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-bold border border-indigo-400/30">
          <Briefcase className="w-3.5 h-3.5" />
          <span>Professional Onboarding</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
          Join SewaSathi as a Verified Service Provider
        </h1>
        <p className="text-slate-300 text-xs sm:text-sm max-w-2xl leading-relaxed">
          Follow our 2-step onboarding process. Once our team verifies your credentials, customers in your area can hire your services directly.
        </p>

        {/* Step Progress Bar */}
        <div className="pt-4 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-indigo-200">
            <span className={step === 1 ? 'text-white' : 'text-indigo-300'}>
              Step 1: General Details & Service Area
            </span>
            <span className={step === 2 ? 'text-white' : 'text-indigo-300'}>
              Step 2: NID & Trade Certificate
            </span>
          </div>
          <div className="w-full h-2 bg-indigo-950/60 rounded-full overflow-hidden p-0.5 border border-indigo-700/40">
            <div
              className="h-full bg-gradient-to-r from-indigo-400 to-indigo-200 rounded-full transition-all duration-300 ease-out"
              style={{ width: step === 1 ? '50%' : '100%' }}
            />
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-100 flex items-start gap-2.5 text-rose-700 text-xs font-medium animate-fadeIn">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Main Form Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-100 shadow-sm">
        {step === 1 ? (
          /* ============================================================ */
          /* STEP 1: GENERAL INFORMATION & SERVICE AREA                   */
          /* ============================================================ */
          <form onSubmit={(e) => { e.preventDefault(); handleNextStep(); }} className="space-y-8">
            {/* 1. Category Selection */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-900 uppercase tracking-wider">
                  1. Select Primary Service Profession <span className="text-rose-500">*</span>
                </label>
                {selectedCategory && (
                  <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-100">
                    Selected: {selectedCategory.name}
                  </span>
                )}
              </div>

              {catLoading && !categories.length ? (
                <Loader size="sm" message="Loading service categories..." />
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {categories.map((cat) => {
                    const IconComp = CATEGORY_ICONS[cat.slug] || Wrench;
                    const isSelected = formData.category_id === cat.id;

                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setFormData((prev) => ({ ...prev, category_id: cat.id }))}
                        className={`p-3.5 rounded-2xl border text-left transition-all relative flex flex-col justify-between group ${
                          isSelected
                            ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-500/20 text-indigo-950 shadow-sm'
                            : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/80 text-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div
                            className={`w-8 h-8 rounded-xl flex items-center justify-center transition-colors ${
                              isSelected
                                ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-200'
                                : 'bg-slate-100 text-slate-600 group-hover:bg-indigo-100 group-hover:text-indigo-600'
                            }`}
                          >
                            <IconComp className="w-4 h-4" />
                          </div>
                          {isSelected && (
                            <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                          )}
                        </div>
                        <div className="font-bold text-xs leading-tight">{cat.name}</div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 2. Years of Experience */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-900 uppercase tracking-wider">
                2. Years of Professional Experience <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                max="50"
                value={formData.experience_years}
                onChange={(e) => setFormData((prev) => ({ ...prev, experience_years: e.target.value }))}
                className="w-full sm:w-56 px-4 py-2.5 text-xs font-medium rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                required
              />
            </div>

            {/* 3. Bio / Skills summary */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-900 uppercase tracking-wider">
                3. Professional Bio & Expertise Summary <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={4}
                value={formData.bio}
                onChange={(e) => setFormData((prev) => ({ ...prev, bio: e.target.value }))}
                placeholder="Describe your trade experience, specialized tools, background, and previous projects (minimum 20 characters)..."
                className="w-full p-4 text-xs rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                required
              />
              <p className="text-[11px] text-slate-400">
                Characters: {formData.bio.length} / 20 minimum
              </p>
            </div>

            {/* 4. Service Area / Coverage Area in District */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <label className="block text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-indigo-600" />
                4. Service Providing Area (Within District) <span className="text-rose-500">*</span>
              </label>
              <p className="text-xs text-slate-500">
                Specify the towns, municipalities, or localities in your district where you can visit clients to provide service.
              </p>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={formData.service_area}
                  onChange={(e) => setFormData((prev) => ({ ...prev, service_area: e.target.value }))}
                  placeholder="e.g. Dang District (Tulsipur, Ghorahi, Lamahi) or Kathmandu Valley"
                  className="w-full pl-10 pr-3.5 py-3 text-xs rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  required
                />
              </div>
            </div>

            {/* Step 1 Actions */}
            <div className="flex items-center justify-between pt-6 border-t border-slate-100">
              <p className="text-xs text-slate-400">
                Step 1 of 2: General & Location Details
              </p>
              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="px-8 shadow-md"
                icon={ArrowRight}
              >
                Continue to Step 2
              </Button>
            </div>
          </form>
        ) : (
          /* ============================================================ */
          /* STEP 2: NID VERIFICATION & PROFESSIONAL CERTIFICATE          */
          /* ============================================================ */
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100 flex items-center justify-between">
              <div>
                <span className="text-[11px] uppercase font-bold text-indigo-400 tracking-wider">Applying For Profession</span>
                <h4 className="text-sm font-bold text-indigo-950">{selectedCategory?.name || 'Service Provider'}</h4>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handlePrevStep}
                icon={ArrowLeft}
              >
                Edit Step 1 Details
              </Button>
            </div>

            {/* 1. National ID / Citizenship (Front and Back) */}
            <div className="space-y-4">
              <div className="space-y-1">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-indigo-600" />
                  1. National ID / Citizenship Verification <span className="text-rose-500">*</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Upload clear front and back photos of your citizenship or national ID card for identity verification.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <ImageUploader
                  label="National ID / Citizenship (Front Photo) *"
                  value={formData.nid_front}
                  fileName="citizen_front"
                  onChange={(url) => setFormData((prev) => ({ ...prev, nid_front: url }))}
                />
                <ImageUploader
                  label="National ID / Citizenship (Back Photo) *"
                  value={formData.nid_back}
                  fileName="citizen_back"
                  onChange={(url) => setFormData((prev) => ({ ...prev, nid_back: url }))}
                />
              </div>
            </div>

            {/* 2. Professional / Trade Certificate */}
            <div className="space-y-4 pt-6 border-t border-slate-100">
              <div className="space-y-1">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <Award className="w-4 h-4 text-indigo-600" />
                  2. Professional Trade Certificate ({selectedCategory?.name || 'Selected Profession'}) <span className="text-rose-500">*</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Upload your vocational training certificate, technical diploma, trade license, or qualification document related to <strong className="text-indigo-600 font-bold">{selectedCategory?.name || 'your trade'}</strong>.
                </p>
              </div>

              <div className="max-w-xl">
                <ImageUploader
                  label={`${selectedCategory?.name || 'Trade'} Certificate / Diploma / License *`}
                  value={formData.service_certificate}
                  fileName="trade_certificate"
                  onChange={(url) => setFormData((prev) => ({ ...prev, service_certificate: url }))}
                />
              </div>
            </div>

            {/* Step 2 Actions */}
            <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-4 pt-6 border-t border-slate-100">
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={handlePrevStep}
                icon={ArrowLeft}
              >
                Back to General Details
              </Button>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="px-8 shadow-md w-full sm:w-auto"
                isLoading={isLoading}
                icon={CheckCircle2}
              >
                Submit Application
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default BecomeProvider;
