import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpenCheck,
  Briefcase,
  Building2,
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

export const ServicesPage: React.FC = () => {
  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mb-10">
        <span className="text-xs font-bold uppercase tracking-widest text-teal-700">FluentFlow Services</span>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-navy mt-1">
          Focused Training for Every Dimension of English
        </h1>
        <p className="text-slate-600 mt-2">
          Explore our eight core learning pillars. Each service connects directly to an interactive workspace inside FluentFlow.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {SERVICES_DATA.map((service) => {
          const Icon = ICONS[service.iconName];
          return (
            <div
              key={service.slug}
              className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm hover:shadow-card transition flex flex-col justify-between"
            >
              <div>
                <div className="h-12 w-12 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center mb-4">
                  <Icon className="h-6 w-6" />
                </div>
                <h2 className="font-heading text-lg font-bold text-navy mb-2">{service.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{service.shortDesc}</p>
              </div>
              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                <Link
                  to={`/services/${service.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-brandBlue hover:text-navy"
                >
                  Learn More <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to={service.targetRoute}
                  className="rounded-lg bg-navy/5 px-2.5 py-1 text-xs font-semibold text-navy hover:bg-teal/20"
                >
                  Launch
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
