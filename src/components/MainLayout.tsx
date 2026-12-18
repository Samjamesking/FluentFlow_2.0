import React from 'react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { SubscriptionBanner } from './SubscriptionBanner';

export const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <SubscriptionBanner />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
};
