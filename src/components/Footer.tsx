import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-navy text-slate-300 border-t border-navy-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-4">
            <BrandLogo variant="light" size="md" showTagline />
            <p className="text-sm text-slate-300/90 leading-relaxed">
              An AI-powered English communication platform designed to turn hesitation into lifelong fluency.
            </p>
            <div className="flex items-center gap-2 text-xs text-aqua">
              <MapPin className="h-4 w-4 shrink-0" />
              <span>Kolkata, India</span>
            </div>
          </div>

          <div>
            <h4 className="font-heading text-sm font-semibold text-white uppercase tracking-wider mb-3">
              Learning Modules
            </h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/courses" className="hover:text-aqua transition">Courses Marketplace</Link></li>
              <li><Link to="/speaking" className="hover:text-aqua transition">Speaking Studio</Link></li>
              <li><Link to="/grammar" className="hover:text-aqua transition">Grammar Lab</Link></li>
              <li><Link to="/vocabulary" className="hover:text-aqua transition">Vocabulary Builder</Link></li>
              <li><Link to="/quiz" className="hover:text-aqua transition">English Quiz</Link></li>
              <li><Link to="/ai-coach" className="hover:text-aqua transition">FluentFlow AI Coach</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading text-sm font-semibold text-white uppercase tracking-wider mb-3">
              Platform
            </h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/about" className="hover:text-aqua transition">About Us</Link></li>
              <li><Link to="/services" className="hover:text-aqua transition">Our Services</Link></li>
              <li><Link to="/pricing" className="hover:text-aqua transition">Pricing & 14-Day Trial</Link></li>
              <li><Link to="/reviews" className="hover:text-aqua transition">Learner Reviews</Link></li>
              <li><Link to="/contact" className="hover:text-aqua transition">Contact Us</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading text-sm font-semibold text-white uppercase tracking-wider mb-3">
              Account & Connect
            </h4>
            <ul className="space-y-2 text-sm mb-4">
              <li><Link to="/dashboard" className="hover:text-aqua transition">Learning Dashboard</Link></li>
              <li><Link to="/profile" className="hover:text-aqua transition">My Profile</Link></li>
              <li><Link to="/subscription" className="hover:text-aqua transition">My Subscription</Link></li>
            </ul>
            <div className="flex flex-wrap gap-2 text-xs">
              <a href="https://instagram.com" target="_blank" rel="noreferrer" className="rounded-lg bg-white/10 px-2.5 py-1 hover:bg-teal hover:text-navy transition">Instagram</a>
              <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="rounded-lg bg-white/10 px-2.5 py-1 hover:bg-teal hover:text-navy transition">LinkedIn</a>
              <a href="https://facebook.com" target="_blank" rel="noreferrer" className="rounded-lg bg-white/10 px-2.5 py-1 hover:bg-teal hover:text-navy transition">Facebook</a>
              <a href="https://youtube.com" target="_blank" rel="noreferrer" className="rounded-lg bg-white/10 px-2.5 py-1 hover:bg-teal hover:text-navy transition">YouTube</a>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} FluentFlow 2.0. All rights reserved.</p>
          <p>FluentFlow — From Hesitation to Conversation</p>
        </div>
      </div>
    </footer>
  );
};
