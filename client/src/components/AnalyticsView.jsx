import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Building2, 
  Users, 
  Calendar, 
  Award, 
  TrendingUp, 
  ShieldCheck, 
  PieChart,
  Crown
} from 'lucide-react';
import { api } from '../services/api';

export default function AnalyticsView({ onSelectClub }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const data = await api.stats.getOverview();
      setStats(data);
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-16 text-slate-400 text-xs">Loading analytics dashboard...</div>;
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold mb-1">
          <img src="/college-logo.png" alt="Logo" className="w-3.5 h-3.5 object-contain inline-block" />
          <TrendingUp size={13} />
          <span>SRI SIDDHARTHA SCHOOL OF ENGINEERING — Analytics</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Campus Clubs & Student Engagement Report
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Comprehensive statistics on student participation, event registrations, and club activities
        </p>
      </div>

      {/* Main KPI Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
          <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3">
            <Building2 size={20} />
          </div>
          <span className="text-3xl font-extrabold text-slate-900 block">{stats?.totalClubs || 0}</span>
          <span className="text-xs font-medium text-slate-500 mt-1 block">Active College Clubs</span>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
          <div className="w-10 h-10 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center mb-3">
            <Users size={20} />
          </div>
          <span className="text-3xl font-extrabold text-slate-900 block">{stats?.totalMembers || 0}</span>
          <span className="text-xs font-medium text-slate-500 mt-1 block">Active Club Members</span>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
            <Calendar size={20} />
          </div>
          <span className="text-3xl font-extrabold text-slate-900 block">{stats?.totalEvents || 0}</span>
          <span className="text-xs font-medium text-slate-500 mt-1 block">Scheduled Events & Fests</span>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
          <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
            <TrendingUp size={20} />
          </div>
          <span className="text-3xl font-extrabold text-slate-900 block">{stats?.totalRegistrations || 0}</span>
          <span className="text-xs font-medium text-slate-500 mt-1 block">Student Event RSVPs</span>
        </div>
      </div>

      {/* Grid: Category Breakdown & Top Clubs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Domain Distribution */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-slate-900">Clubs by Category Domain</h3>
            <span className="text-xs text-slate-400">Distribution</span>
          </div>

          <div className="space-y-3 pt-2">
            {stats?.categoryBreakdown?.map((cat) => (
              <div key={cat.category} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-slate-700">{cat.category}</span>
                  <span className="font-bold text-slate-900">{cat.count} Clubs</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-indigo-600 rounded-full"
                    style={{ width: `${(cat.count / (stats?.totalClubs || 1)) * 100}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Active Clubs */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-slate-900">Most Active Campus Clubs</h3>
            <span className="text-xs text-slate-400">By Member Strength</span>
          </div>

          <div className="divide-y divide-slate-100">
            {stats?.topClubs?.map((tc, idx) => (
              <div 
                key={tc.id} 
                onClick={() => onSelectClub && onSelectClub(tc)}
                className="py-3 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer rounded-xl px-2"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 text-center font-bold text-sm text-slate-400">#{idx + 1}</span>
                  <img 
                    src={tc.logo || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=100&auto=format&fit=crop&q=80'} 
                    alt={tc.name}
                    className="w-10 h-10 rounded-xl object-cover"
                  />
                  <div>
                    <h4 className="font-bold text-xs text-slate-900 line-clamp-1">{tc.name}</h4>
                    <span className="text-[10px] text-slate-500 font-medium">{tc.category}</span>
                  </div>
                </div>

                <div className="text-right text-xs">
                  <span className="font-bold text-slate-800 block">{tc.member_count} Members</span>
                  <span className="text-[10px] text-indigo-600 font-medium">{tc.event_count} Events</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
