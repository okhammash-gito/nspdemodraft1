import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  ArrowRight, 
  Eye, 
  EyeOff, 
  ExternalLink,
  Folder,
  FileText,
  Users,
  Wrench,
  BarChart3,
  CheckCircle,
  Clock,
  Settings
} from 'lucide-react';
import { NspButton } from '@/components/ui/nsp-components';
import { PHASE_CONFIG } from '@/components/ui/nsp-components';
import { supabase } from '@/integrations/supabase/client';
import { registerDemoUsers } from '@/register-users';
import { seedDemoData } from '@/lib/seedDemoData';

const Landing: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'external' | 'internal'>('external');
  const navigate = useNavigate();

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      if (data.user) {
        navigate('/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to sign in');
    } finally {
      setLoading(false);
    }
  };

  const handleSSOSignIn = () => {
    // In production, this would redirect to Microsoft EntraID SAML
    alert('This would redirect to Microsoft EntraID SAML 2.0 authentication in production.');
  };

  const handleRegisterDemo = async () => {
    setLoading(true);
    try {
      await registerDemoUsers();
      alert('Demo users registered successfully! You can now log in with:\n\n• admin@nsp.ca / demo123\n• pm@nsp.ca / demo123\n• kam@nsp.ca / demo123\n• builder@acmeconstruction.com / demo123\n• contractor@example.com / demo123');
    } catch (err: any) {
      alert('Error registering demo users: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSeedData = async () => {
    setLoading(true);
    try {
      await seedDemoData();
      alert('Sample project data created successfully! The dashboards now have realistic project data.');
    } catch (err: any) {
      alert('Error creating sample data: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const phases = [
    { key: 'initiation', name: 'Initiation', description: 'Project assessment and requirements gathering' },
    { key: 'service_plan', name: 'Service Plan Development', description: 'Detailed service planning and design' },
    { key: 'design_scoping', name: 'Design & Scoping', description: 'Technical design and project scoping' },
    { key: 'prep_construction', name: 'Prep for Construction', description: 'Pre-construction planning and permits' },
    { key: 'construction', name: 'Construction', description: 'Active construction and installation' },
    { key: 'final_billing', name: 'Final Billing & Closure', description: 'Project completion and final billing' },
  ] as const;

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-screen flex">
        {/* Background with overlay */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url('/hero-bg.jpg')`
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 via-slate-800/75 to-slate-900/60"></div>
        </div>

        {/* Navigation */}
        <nav className="absolute top-0 left-0 right-0 z-20 px-6 py-4">
          <div className="flex items-center justify-between max-w-7xl mx-auto">
            <Link to="/" className="flex items-center gap-3">
              <img src="/nsp-logo-white.png" alt="Nova Scotia Power" className="h-12 w-auto" />
            </Link>
            <div className="flex items-center gap-6">
              <Link to="/about" className="text-white/90 hover:text-white font-interstate text-sm">About</Link>
              <Link to="/contact" className="text-white/90 hover:text-white font-interstate text-sm">Contact</Link>
              <a 
                href="https://nspower.ca" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-white/90 hover:text-white font-interstate text-sm flex items-center gap-1"
              >
                nspower.ca <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </nav>

        {/* Content */}
        <div className="relative z-10 flex-1 flex items-center">
          <div className="max-w-7xl mx-auto px-6 w-full">
            <div className="grid lg:grid-cols-5 gap-12 items-center">
              {/* Left Content - 60% */}
              <div className="lg:col-span-3 space-y-8">
                <div className="space-y-6">
                  <h1 className="text-5xl lg:text-6xl font-interstate font-bold text-white leading-tight">
                    Nova Scotia Power
                    <span className="block text-3xl lg:text-4xl font-light text-nsp-bright-blue mt-2">
                      Large Complex Developments Portal
                    </span>
                  </h1>
                  <p className="text-xl text-white/90 font-calibri leading-relaxed max-w-2xl">
                    Your centralized hub for energy delivery project management, 
                    communication, and transparency.
                  </p>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  <NspButton 
                    variant="secondary" 
                    size="lg" 
                    className="bg-transparent border-2 border-white text-white hover:bg-white hover:text-nsp-dark-blue"
                  >
                    Sign In
                  </NspButton>
                  <NspButton 
                    variant="primary" 
                    size="lg"
                    className="bg-nsp-main-blue hover:bg-nsp-dark-blue"
                    asChild
                  >
                    <Link to="/register">Register as Developer / Contractor</Link>
                  </NspButton>
                </div>
              </div>

              {/* Right Content - Sign In Card */}
              <div className="lg:col-span-2">
                <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md ml-auto">
                  {/* Tabs */}
                  <div className="flex bg-nsp-light-blue rounded-lg p-1 mb-6">
                    <button
                      onClick={() => setActiveTab('external')}
                      className={`flex-1 py-2 px-4 rounded-md text-sm font-interstate font-medium transition-all ${
                        activeTab === 'external'
                          ? 'bg-white text-nsp-main-blue shadow-sm'
                          : 'text-nsp-gray-medium hover:text-nsp-main-blue'
                      }`}
                    >
                      External Users
                    </button>
                    <button
                      onClick={() => setActiveTab('internal')}
                      className={`flex-1 py-2 px-4 rounded-md text-sm font-interstate font-medium transition-all ${
                        activeTab === 'internal'
                          ? 'bg-white text-nsp-main-blue shadow-sm'
                          : 'text-nsp-gray-medium hover:text-nsp-main-blue'
                      }`}
                    >
                      NSP Staff (SSO)
                    </button>
                  </div>

                  {activeTab === 'external' ? (
                    <>
                      <div className="text-center mb-6">
                        <h3 className="text-2xl font-interstate font-bold text-nsp-gray-dark mb-2">Sign In</h3>
                        <p className="text-sm text-nsp-gray-medium font-calibri">Access your project portal</p>
                      </div>

                      <form onSubmit={handleSignIn} className="space-y-4">
                        <div>
                          <input
                            type="email"
                            placeholder="Email address"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-4 py-3 border border-nsp-gray-light rounded-lg focus:ring-2 focus:ring-nsp-bright-blue focus:border-nsp-bright-blue font-calibri"
                            required
                          />
                        </div>

                        <div className="relative">
                          <input
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-3 pr-12 border border-nsp-gray-light rounded-lg focus:ring-2 focus:ring-nsp-bright-blue focus:border-nsp-bright-blue font-calibri"
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-nsp-gray-medium hover:text-nsp-gray-dark"
                          >
                            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                          </button>
                        </div>

                        {error && (
                          <div className="text-red-600 text-sm font-calibri bg-red-50 p-3 rounded-lg">
                            {error}
                          </div>
                        )}

                        <NspButton 
                          type="submit" 
                          fullWidth 
                          size="lg" 
                          disabled={loading}
                          className="bg-nsp-main-blue hover:bg-nsp-dark-blue"
                        >
                          {loading ? 'Signing In...' : 'Sign In'}
                        </NspButton>
                      </form>

                      <div className="mt-6 space-y-3 text-center">
                        <Link 
                          to="/forgot-password"
                          className="text-nsp-bright-blue hover:text-nsp-main-blue text-sm font-calibri"
                        >
                          Forgot password?
                        </Link>
                        <div className="text-sm font-calibri text-nsp-gray-medium">
                          New to the portal?{' '}
                          <Link 
                            to="/register"
                            className="text-nsp-bright-blue hover:text-nsp-main-blue font-medium"
                          >
                            Register here
                          </Link>
                        </div>
                        <div className="pt-3 border-t border-gray-200">
                          <button
                            onClick={handleRegisterDemo}
                            disabled={loading}
                            className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm py-2 px-4 rounded font-medium transition-colors"
                          >
                            🚀 Create Demo Users
                          </button>
                          <button
                            onClick={handleSeedData}
                            disabled={loading}
                            className="w-full bg-blue-100 hover:bg-blue-200 text-blue-700 text-sm py-2 px-4 rounded font-medium transition-colors"
                          >
                            📊 Create Sample Project Data
                          </button>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="space-y-6">
                      <div className="text-center mb-6">
                        <h3 className="text-2xl font-interstate font-bold text-nsp-gray-dark mb-2">NSP Staff Sign In</h3>
                        <p className="text-sm text-nsp-gray-medium font-calibri">Use your corporate credentials</p>
                      </div>

                      <NspButton 
                        onClick={handleSSOSignIn}
                        fullWidth 
                        size="lg"
                        className="bg-blue-600 hover:bg-blue-700 text-white"
                      >
                        Sign in with Microsoft EntraID
                      </NspButton>

                      <div className="bg-blue-50 p-4 rounded-lg">
                        <p className="text-sm text-blue-800 font-calibri">
                          <strong>Note:</strong> In production this authenticates via Microsoft EntraID SAML 2.0
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What is the LCD Portal Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-interstate font-bold text-nsp-gray-dark mb-4">
              What is the LCD Portal?
            </h2>
            <p className="text-xl text-nsp-gray-medium font-calibri max-w-3xl mx-auto">
              A comprehensive platform designed to streamline your energy infrastructure projects
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: <Folder className="w-8 h-8" />,
                title: 'Project Tracking',
                description: 'Real-time visibility into your project phases and milestones',
                link: '/dashboard',
                linkText: 'View Dashboard'
              },
              {
                icon: <FileText className="w-8 h-8" />,
                title: 'Document Exchange',
                description: 'Secure file sharing with version control and audit trails',
                link: '/projects/documents',
                linkText: 'Upload Documents'
              },
              {
                icon: <Users className="w-8 h-8" />,
                title: 'Team Coordination',
                description: 'Manage your project team, assignments, and communications',
                link: '/projects/team',
                linkText: 'Manage Team'
              },
              {
                icon: <Wrench className="w-8 h-8" />,
                title: 'Service Requests',
                description: 'Submit permits, inspections, cable locates, and other requests',
                link: '/services',
                linkText: 'View Services'
              }
            ].map((card, index) => (
              <div key={index} className="bg-white border border-nsp-gray-light rounded-xl p-8 hover:shadow-lg transition-shadow">
                <div className="w-16 h-16 bg-nsp-light-blue rounded-full flex items-center justify-center text-nsp-main-blue mb-6">
                  {card.icon}
                </div>
                <h3 className="text-xl font-interstate font-bold text-nsp-gray-dark mb-3">
                  {card.title}
                </h3>
                <p className="text-nsp-gray-medium font-calibri mb-6 leading-relaxed">
                  {card.description}
                </p>
                <Link 
                  to={card.link}
                  className="inline-flex items-center gap-2 text-nsp-bright-blue hover:text-nsp-main-blue font-interstate font-medium text-sm group"
                >
                  {card.linkText}
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-interstate font-bold text-nsp-gray-dark mb-4">
              Your Project Journey
            </h2>
            <p className="text-xl text-nsp-gray-medium font-calibri max-w-3xl mx-auto">
              Follow your project through six structured phases from initiation to completion
            </p>
          </div>

          <div className="relative">
            {/* Progress Line */}
            <div className="absolute top-8 left-0 right-0 h-1 bg-nsp-gray-light hidden lg:block">
              <div className="h-full bg-gradient-to-r from-nsp-bright-blue via-nsp-main-blue to-nsp-green-light"></div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-6 gap-8 lg:gap-4">
              {phases.map((phase, index) => {
                const config = PHASE_CONFIG[phase.key as keyof typeof PHASE_CONFIG];
                return (
                  <div key={phase.key} className="relative text-center">
                    <div className={`w-16 h-16 mx-auto rounded-full ${config.color} ${config.textColor} flex items-center justify-center font-interstate font-bold text-lg mb-4 shadow-lg relative z-10`}>
                      {index + 1}
                    </div>
                    <h3 className="font-interstate font-bold text-nsp-gray-dark mb-2 text-sm">
                      {phase.name}
                    </h3>
                    <p className="text-xs text-nsp-gray-medium font-calibri leading-relaxed">
                      {phase.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-6 py-16">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Column 1 - NSP Logo */}
            <div className="space-y-4">
              <img src="/nsp-logo-white.png" alt="Nova Scotia Power" className="h-12 w-auto mb-4" />
              <p className="text-sm text-gray-300 font-calibri leading-relaxed">
                Powering Nova Scotia's energy future through innovative infrastructure 
                and reliable service delivery.
              </p>
            </div>

            {/* Column 2 - Portal Links */}
            <div>
              <h4 className="font-interstate font-bold text-white mb-6">Portal Links</h4>
              <ul className="space-y-3">
                <li><Link to="/login" className="text-gray-300 hover:text-white font-calibri text-sm">Sign In</Link></li>
                <li><Link to="/register" className="text-gray-300 hover:text-white font-calibri text-sm">Register</Link></li>
                <li><Link to="/services" className="text-gray-300 hover:text-white font-calibri text-sm">Services</Link></li>
                <li><Link to="/contact" className="text-gray-300 hover:text-white font-calibri text-sm">Contact</Link></li>
              </ul>
            </div>

            {/* Column 3 - Resources */}
            <div>
              <h4 className="font-interstate font-bold text-white mb-6">Resources</h4>
              <ul className="space-y-3">
                <li><Link to="/privacy" className="text-gray-300 hover:text-white font-calibri text-sm">Privacy Policy</Link></li>
                <li><Link to="/accessibility" className="text-gray-300 hover:text-white font-calibri text-sm">Accessibility Statement</Link></li>
                <li><Link to="/terms" className="text-gray-300 hover:text-white font-calibri text-sm">Terms of Use</Link></li>
              </ul>
            </div>

            {/* Column 4 - NS Power Sites */}
            <div>
              <h4 className="font-interstate font-bold text-white mb-6">NS Power Sites</h4>
              <ul className="space-y-3">
                <li>
                  <a 
                    href="https://nspower.ca" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-gray-300 hover:text-white font-calibri text-sm flex items-center gap-2"
                  >
                    nspower.ca <ExternalLink className="w-4 h-4" />
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-700">
          <div className="max-w-7xl mx-auto px-6 py-6">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="text-sm text-gray-400 font-calibri">
                © 2026 Nova Scotia Power. All rights reserved.
              </div>
              <div className="flex items-center gap-6">
                <Link to="/privacy" className="text-gray-400 hover:text-white font-calibri text-sm">Privacy Policy</Link>
                <Link to="/accessibility" className="text-gray-400 hover:text-white font-calibri text-sm">Accessibility</Link>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;