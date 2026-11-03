import React, { useState } from 'react';
import { 
  Building2, 
  Calendar, 
  UserCheck, 
  Ticket, 
  BarChart3, 
  LogOut, 
  LogIn, 
  ShieldAlert, 
  Crown, 
  Terminal, 
  Sparkles, 
  RefreshCw,
  ChevronDown,
  Menu,
  X,
  Smartphone,
  QrCode
} from 'lucide-react';

export default function Navbar({ 
  user, 
  activeTab, 
  setActiveTab, 
  onOpenAuth, 
  onLogout,
  onOpenDeviceAccess,
  notificationCount = 0
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isPresident = user?.role === 'president';
  const isAdmin = user?.role === 'admin';
  const hasManagementAccess = isAdmin || isPresident;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo & College Identity */}
          <div className="flex items-center gap-3">
            <div 
              onClick={() => setActiveTab('clubs')}
              className="flex items-center gap-3 cursor-pointer group"
            >
              <div className="w-10 h-10 rounded-xl bg-white p-0.5 border border-slate-200 shadow-sm flex items-center justify-center group-hover:scale-105 transition-transform shrink-0">
                <img 
                  src="/college-logo.png" 
                  alt="SRI SIDDHARTHA SCHOOL OF ENGINEERING Logo" 
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-lg text-slate-900 tracking-tight">Campus<span className="text-indigo-600">Pulse</span></span>
                  <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                    Clubs & Events
                  </span>
                </div>
                <p className="text-[11px] font-semibold text-slate-600 hidden sm:block tracking-tight">
                  SRI SIDDHARTHA SCHOOL OF ENGINEERING
                </p>
              </div>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1">
            <button
              onClick={() => setActiveTab('clubs')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
                activeTab === 'clubs' 
                  ? 'bg-indigo-50 text-indigo-700' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Building2 size={16} />
              College Clubs
            </button>

            <button
              onClick={() => setActiveTab('events')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
                activeTab === 'events' 
                  ? 'bg-indigo-50 text-indigo-700' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Calendar size={16} />
              Events & Fests
            </button>

            <button
              onClick={() => setActiveTab('analytics')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
                activeTab === 'analytics' 
                  ? 'bg-indigo-50 text-indigo-700' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <BarChart3 size={16} />
              College Overview
            </button>

            {user && (
              <button
                onClick={() => setActiveTab('passes')}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  activeTab === 'passes' 
                    ? 'bg-indigo-50 text-indigo-700' 
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Ticket size={16} />
                My Passes
              </button>
            )}

            {/* Role-Specific Studio Access */}
            {hasManagementAccess && (
              <button
                onClick={() => setActiveTab('studio')}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-bold transition-all ml-1 ${
                  activeTab === 'studio'
                    ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                    : 'bg-indigo-100 text-indigo-800 hover:bg-indigo-200'
                }`}
              >
                {isAdmin ? <ShieldAlert size={16} /> : <Crown size={16} />}
                {isAdmin ? 'Admin Portal' : 'President Studio'}
              </button>
            )}
          </nav>

          {/* User Profile / Auth State & Cross-device button */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Any Device / Phone Access Quick Button */}
            {onOpenDeviceAccess && (
              <button
                onClick={onOpenDeviceAccess}
                className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200/80 rounded-xl text-xs font-bold transition-all shadow-2xs"
                title="Connect from phone, tablet or any device on Wi-Fi"
              >
                <Smartphone size={15} className="text-indigo-600" />
                <span className="hidden sm:inline">Phone Access</span>
              </button>
            )}

            {user ? (
              <div className="flex items-center gap-2">
                <div className="hidden sm:flex flex-col text-right">
                  <span className="text-xs font-bold text-slate-800 leading-tight">{user.name}</span>
                  <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wide">
                    {user.role === 'admin' ? 'College Dean / Admin' : user.role === 'president' ? 'Club President' : 'Student'}
                  </span>
                </div>
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-600 to-indigo-400 text-white font-bold text-sm flex items-center justify-center ring-2 ring-indigo-100 shadow-xs">
                  {user.name.charAt(0)}
                </div>
                <button
                  onClick={onLogout}
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors hidden sm:block"
                  title="Sign Out"
                >
                  <LogOut size={18} />
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="flex items-center gap-1.5 px-3.5 sm:px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-xs transition-all"
              >
                <LogIn size={15} />
                <span>Sign In</span>
              </button>
            )}

            {/* Mobile menu toggle button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-5 space-y-2 shadow-xl animate-fade-in">
          <button
            onClick={() => { setActiveTab('clubs'); setMobileMenuOpen(false); }}
            className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors ${
              activeTab === 'clubs' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Building2 size={16} /> College Clubs
          </button>
          <button
            onClick={() => { setActiveTab('events'); setMobileMenuOpen(false); }}
            className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors ${
              activeTab === 'events' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Calendar size={16} /> Events & Fests
          </button>
          <button
            onClick={() => { setActiveTab('analytics'); setMobileMenuOpen(false); }}
            className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors ${
              activeTab === 'analytics' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            <BarChart3 size={16} /> College Overview
          </button>
          {user && (
            <button
              onClick={() => { setActiveTab('passes'); setMobileMenuOpen(false); }}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                activeTab === 'passes' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Ticket size={16} /> My Passes
            </button>
          )}

          {hasManagementAccess && (
            <button
              onClick={() => { setActiveTab('studio'); setMobileMenuOpen(false); }}
              className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 text-white shadow-xs"
            >
              {isAdmin ? <ShieldAlert size={16} /> : <Crown size={16} />}
              {isAdmin ? 'Admin Portal' : 'President Studio'}
            </button>
          )}

          {/* Cross-device Access button in mobile menu */}
          {onOpenDeviceAccess && (
            <button
              onClick={() => { onOpenDeviceAccess(); setMobileMenuOpen(false); }}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold bg-indigo-50/70 text-indigo-800 border border-indigo-200"
            >
              <span className="flex items-center gap-2">
                <Smartphone size={16} className="text-indigo-600" />
                <span>Open on Any Device / QR Code</span>
              </span>
              <QrCode size={15} className="text-indigo-500" />
            </button>
          )}

          {/* User profile & Sign out inside mobile menu */}
          {user ? (
            <div className="pt-3 mt-2 border-t border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-600 to-indigo-400 text-white font-bold text-xs flex items-center justify-center">
                  {user.name.charAt(0)}
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-slate-800 leading-tight">{user.name}</span>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">{user.role}</span>
                </div>
              </div>
              <button
                onClick={() => { onLogout(); setMobileMenuOpen(false); }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 text-rose-700 hover:bg-rose-100 rounded-xl text-xs font-bold transition-colors"
              >
                <LogOut size={13} />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="pt-2 border-t border-slate-100">
              <button
                onClick={() => { onOpenAuth(); setMobileMenuOpen(false); }}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs"
              >
                <LogIn size={15} /> Sign In to CampusPulse
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
