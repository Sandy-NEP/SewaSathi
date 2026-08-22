import React from 'react';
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
  CheckSquare,
  Info,
} from 'lucide-react';

export const PROFESSION_METADATA = {
  plumber: {
    icon: Wrench,
    title: 'Plumbing Services',
    commonIssues: ['Pipe Burst & Leakage', 'Drain Blockage', 'Water Tank Overflow', 'Tap & Faucet Replacement', 'Geyser Installation'],
    tips: 'Turn off the main water valve immediately if experiencing severe leakage before the technician arrives.',
  },
  electrician: {
    icon: Zap,
    title: 'Electrical Services',
    commonIssues: ['Circuit Breaker Tripping', 'Switchboard Sparking', 'Ceiling Fan Installation', 'Inverter Wiring', 'Short Circuit Diagnosis'],
    tips: 'Do not touch sparking appliances or wet outlets. Turn off the main distribution box (MCB).',
  },
  carpenter: {
    icon: Hammer,
    title: 'Carpentry & Woodwork',
    commonIssues: ['Door / Window Lock Fitting', 'Modular Wardrobe Assembly', 'Cabinet Hinge Repair', 'Custom Wooden Furniture', 'Sofa Frame Fixing'],
    tips: 'Keep measurements and room space dimensions handy for custom woodwork estimations.',
  },
  'computer-technician': {
    icon: Laptop,
    title: 'Computer & Laptop Repair',
    commonIssues: ['OS Boot Failure & Virus', 'Laptop Screen Replacement', 'SSD & RAM Upgrade', 'Liquid Damage Recovery', 'Wi-Fi Network Setup'],
    tips: 'Backup critical files on an external drive or cloud before handing over devices for repairs.',
  },
  'ac-repairer': {
    icon: Fan,
    title: 'AC Servicing & Repair',
    commonIssues: ['Gas Refilling (R32/R410)', 'Water Dripping from Indoor Unit', 'Compressor Not Cooling', 'New AC Split Installation', 'Deep Foam Cleaning'],
    tips: 'Regular seasonal filter cleaning improves cooling efficiency and cuts electricity bills by 20%.',
  },
  'mobile-repairer': {
    icon: Smartphone,
    title: 'Smartphone Repair',
    commonIssues: ['Cracked Touchscreen Glass', 'Battery Drainage', 'Charging Port Not Working', 'Mic & Speaker Muffled', 'Motherboard IC Repair'],
    tips: 'Remove SIM and memory cards before sending your phone for screen or motherboard repairs.',
  },
  painter: {
    icon: Paintbrush,
    title: 'Painting & Waterproofing',
    commonIssues: ['Interior Wall Painting', 'Exterior Weather Coating', 'Seepage & Dampness Treatment', 'Texture Painting', 'Wood & Metal Polish'],
    tips: 'Ensure walls are completely dry before applying primer to prevent paint peeling.',
  },
  photographer: {
    icon: Camera,
    title: 'Photography & Media',
    commonIssues: ['Wedding & Event Shoot', 'Product & E-Commerce Photos', 'Portrait & Birthday Party', 'Drone 4K Aerial Video', 'Photo Album Designing'],
    tips: 'Book at least 3-5 days in advance for weekend events and golden hour outdoor shoots.',
  },
  tutor: {
    icon: GraduationCap,
    title: 'Home & Online Tutoring',
    commonIssues: ['School Mathematics & Science', 'Computer Coding (Python/JS)', 'Language Coaching (English/Korean)', 'Music & Guitar Lessons', 'Exam Preparation'],
    tips: 'Clarify syllabus and weekly session expectations during the initial introductory class.',
  },
  cleaner: {
    icon: Sparkles,
    title: 'Cleaning & Sanitation',
    commonIssues: ['Full House Deep Cleaning', 'Sofa & Mattress Shampooing', 'Kitchen Chimney Degreasing', 'Bathroom Disinfection', 'Post-Construction Cleanup'],
    tips: 'Keep valuables secured and provide water & power access for pressure cleaning machines.',
  },
  mechanic: {
    icon: Car,
    title: 'Vehicle Mechanics',
    commonIssues: ['Breakdown & Towing Assistance', 'Tyre Puncture & Balancing', 'Engine Oil Change & Tuning', 'Brake Pad Replacement', 'Battery Jumpstart'],
    tips: 'Always check engine oil level and tyre pressure before long highway journeys.',
  },
};

export const ProfessionHelper = ({ slug, className }) => {
  const meta = PROFESSION_METADATA[slug] || PROFESSION_METADATA['plumber'];
  const Icon = meta.icon;

  return (
    <div className={`p-5 rounded-3xl bg-indigo-50/50 border border-indigo-100 space-y-3.5 ${className}`}>
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
          <Icon className="w-4 h-4" />
        </div>
        <h4 className="text-sm font-bold text-indigo-950">{meta.title} Guide</h4>
      </div>

      <div className="space-y-1.5">
        <span className="text-[10px] uppercase font-bold text-indigo-900/60 block">
          Common Requests in this Category:
        </span>
        <div className="flex flex-wrap gap-1.5">
          {meta.commonIssues.map((issue, idx) => (
            <span
              key={idx}
              className="text-[11px] font-medium bg-white text-indigo-800 px-2.5 py-1 rounded-lg border border-indigo-100 shadow-2xs"
            >
              {issue}
            </span>
          ))}
        </div>
      </div>

      <div className="p-3 rounded-xl bg-white border border-indigo-100/80 flex items-start gap-2 text-xs text-indigo-900">
        <Info className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
        <p className="text-[11px] leading-relaxed">
          <span className="font-bold">Pro Tip: </span>
          {meta.tips}
        </p>
      </div>
    </div>
  );
};
