
import React from 'react';
import { Link } from 'react-router-dom';

export const PSEFooter = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-pse-tealDark text-white">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Column 1: Logo + Description */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img src="/pse-logo.png" alt="PSE Logo" className="h-10 w-auto" />
              <span className="text-lg font-bold">Puget Sound Energy</span>
            </div>
            <p className="text-sm text-white/70 leading-relaxed">
              Serving customers across Washington state with reliable electric and natural gas service for over 100 years.
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-pse-yellow mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li><Link to="/builder-portal" className="text-sm text-white/80 hover:opacity-100 transition-opacity">Builder Portal</Link></li>
              <li><Link to="/pse-admin-portal" className="text-sm text-white/80 hover:opacity-100 transition-opacity">PSE Admin Portal</Link></li>
              <li><Link to="/style-guide" className="text-sm text-white/80 hover:opacity-100 transition-opacity">Style Guide</Link></li>
            </ul>
          </div>

          {/* Column 3: Contact / Resources */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-pse-yellow mb-4">Resources</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-sm text-white/80 hover:opacity-100 transition-opacity">Help Center</a></li>
              <li><a href="#" className="text-sm text-white/80 hover:opacity-100 transition-opacity">Contact Support</a></li>
              <li><a href="#" className="text-sm text-white/80 hover:opacity-100 transition-opacity">Documentation</a></li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom legal bar */}
      <div className="border-t border-white/20">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-4 text-center text-xs text-white/60">
          © {currentYear} Puget Sound Energy. All rights reserved.
        </div>
      </div>
    </footer>
  );
};
