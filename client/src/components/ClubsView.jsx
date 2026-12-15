import React, { useState } from 'react';
import { 
  Building2, 
  Users, 
  Calendar, 
  Search, 
  PlusCircle, 
  ArrowRight, 
  Crown, 
  Sparkles,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  Trash2
} from 'lucide-react';

export default function ClubsView({ 
  clubs = [], 
  currentUser, 
  onSelectClub, 
  onOpenAddClub,
  onDeleteClub,
  stats = {} 
}) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = [
    'All',
    'Technical',
    'Cultural',
    'Sports',
    'Innovation & E-Cell',
    'Social & Welfare',
    'Academic'
  ];

  const filteredClubs = clubs.filter(club => {
    const matchesSearch = 
      club.name.toLowerCase().includes(search.toLowerCase()) ||
      club.description.toLowerCase().includes(search.toLowerCase()) ||
      club.code.toLowerCase().includes(search.toLowerCase()) ||
      (club.president_name && club.president_name.toLowerCase().includes(search.toLowerCase()));

    const matchesCategory = selectedCategory === 'All' || club.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const isAdmin = currentUser?.role === 'admin';

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Hero Welcome Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-indigo-900 via-indigo-950 to-slate-900 text-white p-8 sm:p-10 shadow-xl border border-indigo-800/40">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-semibold mb-4 border border-indigo-400/30">
            <img src="/college-logo.png" alt="Logo" className="w-4 h-4 object-contain inline-block" />
            <span>SRI SIDDHARTHA SCHOOL OF ENGINEERING</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-3">
            Discover Your Passion. <br />
            <span className="bg-gradient-to-r from-indigo-300 to-violet-300 bg-clip-text text-transparent">
              Lead, Build & Celebrate Together.
            </span>
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed mb-6">
            Explore active student organizations across technology, arts, athletics, and entrepreneurship. 
            Join teams, manage projects, and lead flagship college fests.
          </p>

          {/* Quick Metrics */}
          <div className="flex flex-wrap items-center gap-6 pt-2 border-t border-white/10 text-xs">
            <div>
              <span className="text-2xl font-bold text-white block">{stats.totalClubs || clubs.length}</span>
              <span className="text-slate-400">Recognized Clubs</span>
            </div>
            <div className="h-8 w-px bg-white/10"></div>
            <div>
              <span className="text-2xl font-bold text-white block">{stats.totalMembers || '150+'}</span>
              <span className="text-slate-400">Student Members</span>
            </div>
            <div className="h-8 w-px bg-white/10"></div>
            <div>
              <span className="text-2xl font-bold text-white block">{stats.upcomingEvents || '6'}</span>
              <span className="text-slate-400">Upcoming Events</span>
            </div>
          </div>
        </div>

        {/* Decorative background circle */}
        <div className="absolute right-0 top-0 bottom-0 w-96 bg-gradient-to-l from-indigo-500/10 to-transparent pointer-events-none"></div>
      </div>

      {/* Search and Filters Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search & Add Club Button */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search size={15} className="absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search clubs, presidents..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
            />
          </div>

          {isAdmin && (
            <button
              onClick={onOpenAddClub}
              className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors shrink-0"
            >
              <PlusCircle size={15} />
              Register Club
            </button>
          )}
        </div>
      </div>

      {/* Clubs Grid */}
      {filteredClubs.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8">
          <Building2 size={40} className="mx-auto text-slate-300 mb-3" />
          <h3 className="text-base font-bold text-slate-800 mb-1">No Clubs Found</h3>
          <p className="text-xs text-slate-500">Try adjusting your category filter or search query</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredClubs.map((club) => {
            const isUserPresident = currentUser?.id === club.president_id;

            return (
              <div 
                key={club.id}
                onClick={() => onSelectClub(club)}
                className="group relative bg-white rounded-3xl border border-slate-200/90 hover:border-indigo-300 shadow-xs hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col cursor-pointer"
              >
                {/* Card Banner */}
                <div className="relative h-40 bg-slate-800 overflow-hidden">
                  <img
                    src={club.banner || 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80'}
                    alt={club.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent"></div>

                  {/* Category Badge */}
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-slate-900/70 backdrop-blur-xs text-white text-[10px] font-bold tracking-wide uppercase border border-white/20">
                    {club.category}
                  </span>

                  {isUserPresident && (
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-amber-400 text-amber-950 text-[10px] font-bold flex items-center gap-1 shadow-xs">
                      <Crown size={11} /> Your Club
                    </span>
                  )}

                  {isAdmin && onDeleteClub && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteClub(club);
                      }}
                      title="Delete Club (Dean Only)"
                      className={`absolute top-3 ${isUserPresident ? 'right-24' : 'right-3'} p-1.5 rounded-full bg-rose-600/90 hover:bg-rose-700 text-white shadow-md backdrop-blur-xs transition-all cursor-pointer`}
                    >
                      <Trash2 size={14} />
                    </button>
                  )}

                  {/* Club Logo Avatar */}
                  <div className="absolute -bottom-4 left-5">
                    <img
                      src={club.logo || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=150&auto=format&fit=crop&q=80'}
                      alt={club.name}
                      className="w-14 h-14 rounded-2xl object-cover ring-4 ring-white shadow-md bg-white"
                    />
                  </div>
                </div>

                {/* Card Body */}
                <div className="pt-6 p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <h3 className="font-bold text-base text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-1">
                        {club.name}
                      </h3>
                    </div>
                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-4">
                      {club.description}
                    </p>

                    {/* President Info */}
                    <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100 mb-4 text-xs">
                      <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-[11px] shrink-0">
                        {club.president_name ? club.president_name.charAt(0) : 'P'}
                      </div>
                      <div className="truncate">
                        <span className="text-[10px] text-slate-400 uppercase font-semibold block leading-tight">Club President</span>
                        <span className="font-bold text-slate-800 truncate block">
                          {club.president_name || 'Assigned Lead'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1 font-medium text-slate-700">
                        <Users size={14} className="text-indigo-600" />
                        {club.member_count || 0} members
                      </span>
                      <span className="flex items-center gap-1 font-medium text-slate-700">
                        <Calendar size={14} className="text-indigo-600" />
                        {club.upcoming_events_count || 0} events
                      </span>
                    </div>

                    <span className="text-indigo-600 font-bold text-xs flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                      Explore <ChevronRight size={14} />
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
