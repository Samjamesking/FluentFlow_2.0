import React from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  Briefcase,
  Building2,
  CheckCircle2,
  Flame,
  Headphones,
  Mic,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { SERVICES_DATA } from '../data/servicesData';

const ICONS = {
  BookOpenCheck,
  Sparkles,
  Mic,
  Volume2,
  Headphones,
  Flame,
  Briefcase,
  Building2,
};

export const ServiceDetailPage: React.FC = () => {
  const { slug } = useParams();
  const service = SERVICES_DATA.find((s) => s.slug === slug);

  if (!service) {
    return (
      <div className="py-20 text-center max-w-md mx-auto px-4">
        <h1 className="font-heading text-2xl font-bold text-navy mb-2">Service not found</h1>
        <Link to="/services" className="text-brandBlue font-semibold hover:underline">
          Back to all services
        </Link>
      </div>
    );
  }

  const Icon = ICONS[service.iconName];

  return (
    <div className="py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <Link
        to="/services"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Services
      </Link>

      <div className="rounded-3xl bg-white border border-slate-200 p-8 sm:p-10 shadow-sm">
        <div className="h-14 w-14 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center mb-5">
          <Icon className="h-7 w-7" />
        </div>
        <h1 className="font-heading text-3xl font-bold text-navy mb-3">{service.title}</h1>
        <p className="text-slate-600 text-base leading-relaxed mb-6">{service.fullDesc}</p>

        <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-6 mb-8">
          <h2 className="font-heading text-base font-bold text-navy mb-3">What You Will Master</h2>
          <ul className="space-y-2.5">
            {service.highlights.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                <CheckCircle2 className="h-4 w-4 text-teal shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to={service.targetRoute}
            className="inline-flex items-center gap-2 rounded-xl bg-navy px-6 py-3 text-sm font-semibold text-white hover:bg-navy-700 transition"
          >
            {service.targetLabel}
            <ArrowRight className="h-4 w-4 text-aqua" />
          </Link>
          <Link
            to="/ai-coach"
            className="inline-flex items-center gap-2 rounded-xl border border-teal-300 bg-teal-50 px-5 py-3 text-sm font-semibold text-navy hover:bg-teal/20 transition"
          >
            Practice with AI Coach
          </Link>
        </div>
      </div>
    </div>
  );
};
