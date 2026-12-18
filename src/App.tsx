import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LearningProvider } from './context/LearningContext';
import { MainLayout } from './components/MainLayout';
import { AdminRoute, PremiumRoute, ProtectedRoute } from './components/ProtectedRoute';

import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';

import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ServicesPage } from './pages/ServicesPage';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { CoursesPage } from './pages/CoursesPage';
import { CourseDetailPage } from './pages/CourseDetailPage';
import { SpeakingStudioPage } from './pages/SpeakingStudioPage';
import { VocabularyPage } from './pages/VocabularyPage';
import { GrammarPage } from './pages/GrammarPage';
import { QuizPage } from './pages/QuizPage';
import { AiCoachPage } from './pages/AiCoachPage';
import { ReviewsPage } from './pages/ReviewsPage';
import { ContactPage } from './pages/ContactPage';
import { PricingPage } from './pages/PricingPage';
import { DashboardPage } from './pages/DashboardPage';
import { ProfilePage } from './pages/ProfilePage';
import { SubscriptionPage } from './pages/SubscriptionPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <LearningProvider>
          <Routes>
            {/* Public Authentication Entry */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />

            {/* Authenticated Main Website Routes */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <HomePage />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/about"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <AboutPage />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/services"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <ServicesPage />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/services/:slug"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <ServiceDetailPage />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/reviews"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <ReviewsPage />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/contact"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <ContactPage />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/pricing"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <PricingPage />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <DashboardPage />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <ProfilePage />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/subscription"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <SubscriptionPage />
                  </MainLayout>
                </ProtectedRoute>
              }
            />

            {/* Trial / Paid Premium Gated Interactive Learning Modules */}
            <Route
              path="/courses"
              element={
                <PremiumRoute>
                  <MainLayout>
                    <CoursesPage />
                  </MainLayout>
                </PremiumRoute>
              }
            />
            <Route
              path="/courses/:id"
              element={
                <PremiumRoute>
                  <MainLayout>
                    <CourseDetailPage />
                  </MainLayout>
                </PremiumRoute>
              }
            />
            <Route
              path="/speaking"
              element={
                <PremiumRoute>
                  <MainLayout>
                    <SpeakingStudioPage />
                  </MainLayout>
                </PremiumRoute>
              }
            />
            <Route
              path="/vocabulary"
              element={
                <PremiumRoute>
                  <MainLayout>
                    <VocabularyPage />
                  </MainLayout>
                </PremiumRoute>
              }
            />
            <Route
              path="/grammar"
              element={
                <PremiumRoute>
                  <MainLayout>
                    <GrammarPage />
                  </MainLayout>
                </PremiumRoute>
              }
            />
            <Route
              path="/quiz"
              element={
                <PremiumRoute>
                  <MainLayout>
                    <QuizPage />
                  </MainLayout>
                </PremiumRoute>
              }
            />
            <Route
              path="/ai-coach"
              element={
                <PremiumRoute>
                  <MainLayout>
                    <AiCoachPage />
                  </MainLayout>
                </PremiumRoute>
              }
            />

            {/* Protected Admin Dashboard */}
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <MainLayout>
                    <AdminDashboardPage />
                  </MainLayout>
                </AdminRoute>
              }
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </LearningProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
