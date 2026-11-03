import React, { useState } from 'react';
import { 
  Calendar, 
  MapPin, 
  Clock, 
  Users, 
  Search, 
  PlusCircle, 
  CheckCircle, 
  Ticket, 
  Building2, 
  Crown,
  ChevronRight,
  ExternalLink,
  Sparkles,
  Trash2
} from 'lucide-react';

export default function EventsView({ 
  events = [], 
  clubs = [], 
  currentUser, 
  onRegisterEvent, 
  onViewTicket, 
  onOpenCreateEvent,
  onOpenAttendees,
  onEditEvent,
  onDeleteEvent 
}) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedClubId, setSelectedClubId] = useState('All');

  const categories = [
    'All',
    'Hackathon',
    'Workshop',
    'Cultural Fest',
    'Competition',
    'Seminar',
    'Sports Tournament'
  ];

  const filteredEvents = events.filter(ev => {
    const matchesSearch = 
      ev.title.toLowerCase().includes(search.toLowerCase()) ||
      ev.description.toLowerCase().includes(search.toLowerCase()) ||
      ev.venue.toLowerCase().includes(search.toLowerCase()) ||
      ev.club_name.toLowerCase().includes(search.toLowerCase());

    const matchesCategory = selectedCategory === 'All' || ev.category === selectedCategory;
    const matchesClub = selectedClubId === 'All' || String(ev.club_id) === String(selectedClubId);

    return matchesSearch && matchesCategory && matchesClub;
  });

  const canCreateEvent = currentUser?.role === 'admin' || currentUser?.role === 'president';

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold mb-1">
            <img src="/college-logo.png" alt="Logo" className="w-3.5 h-3.5 object-contain inline-block" />
            <span>SRI SIDDHARTHA SCHOOL OF ENGINEERING</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Upcoming Events & Inter-College Fests
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Register for workshops, hackathons, sports tournaments and get your official QR entry pass
          </p>
        </div>

        {canCreateEvent && (
          <button
            onClick={onOpenCreateEvent}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md shadow-indigo-600/20 transition-all shrink-0"
          >
            <PlusCircle size={16} />
            Create Event
          </button>
        )}
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 w-full lg:w-auto">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 w-full lg:w-auto">
          {/* Club Dropdown Filter */}
          <select
            value={selectedClubId}
            onChange={(e) => setSelectedClubId(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
          >
            <option value="All">All Organizing Clubs</option>
            {clubs.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>

          {/* Search Input */}
          <div className="relative flex-1 sm:w-56">
            <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search events, venues..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
            />
          </div>
        </div>
      </div>

      {/* Events Grid */}
      {filteredEvents.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8">
          <Calendar size={40} className="mx-auto text-slate-300 mb-3" />
          <h3 className="text-base font-bold text-slate-800 mb-1">No Events Found</h3>
          <p className="text-xs text-slate-500">No events matched your current category or search filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((ev) => {
            const isManager = currentUser?.role === 'admin' || (
              currentUser?.role === 'president' && (
                (ev.president_id && Number(currentUser?.id) === Number(ev.president_id)) ||
                currentUser?.managedClubs?.some(mc => mc.id === ev.club_id) ||
                (ev.club_code && currentUser?.email && ev.club_code.toLowerCase().includes(currentUser.email.split('@')[0].toLowerCase()))
              )
            );
            const isRegistered = ev.is_registered;
            const regCount = ev.registered_count || 0;
            const maxCap = ev.max_capacity || 100;
            const percentFilled = Math.min(100, Math.round((regCount / maxCap) * 100));
            const isFull = regCount >= maxCap;

            return (
              <div 
                key={ev.id}
                className="bg-white rounded-3xl border border-slate-200 hover:border-indigo-300 shadow-xs hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col justify-between group"
              >
                <div>
                  {/* Event Poster Banner */}
                  <div className="relative h-44 bg-slate-900 overflow-hidden">
                    <img 
                      src={ev.banner_image || 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800&auto=format&fit=crop&q=80'}
                      alt={ev.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent"></div>

                    {/* Category & Fee Pill */}
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span className="px-2.5 py-1 rounded-full bg-slate-900/80 backdrop-blur-xs text-white text-[10px] font-bold uppercase tracking-wide border border-white/20">
                        {ev.category}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${
                        ev.registration_fee > 0 ? 'bg-amber-400 text-amber-950' : 'bg-emerald-400 text-emerald-950'
                      }`}>
                        {ev.registration_fee > 0 ? `₹${ev.registration_fee}` : 'FREE ENTRY'}
                      </span>
                    </div>

                    {/* Date Ribbon */}
                    <div className="absolute bottom-3 right-3 px-3 py-1.5 rounded-xl bg-white/95 backdrop-blur-xs text-slate-900 text-center shadow-md">
                      <span className="text-[10px] font-bold uppercase text-indigo-600 block leading-none">
                        {new Date(ev.event_date).toLocaleString('default', { month: 'short' })}
                      </span>
                      <span className="text-base font-extrabold leading-tight">
                        {new Date(ev.event_date).getDate()}
                      </span>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-5">
                    {/* Club Organizer Badge */}
                    <div className="flex items-center gap-2 mb-2">
                      <img 
                        src={ev.club_logo || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=100&auto=format&fit=crop&q=80'} 
                        alt={ev.club_name}
                        className="w-5 h-5 rounded-md object-cover"
                      />
                      <span className="text-[11px] font-semibold text-slate-500 truncate">
                        {ev.club_name}
                      </span>
                    </div>

                    <h3 className="font-bold text-base text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-2 mb-2">
                      {ev.title}
                    </h3>

                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-4">
                      {ev.description}
                    </p>

                    {/* Time & Venue */}
                    <div className="space-y-1.5 text-xs text-slate-600 bg-slate-50 p-3 rounded-2xl border border-slate-100 mb-4">
                      <div className="flex items-center gap-2">
                        <Clock size={13} className="text-indigo-600 shrink-0" />
                        <span className="truncate">{ev.start_time} {ev.end_time ? `- ${ev.end_time}` : ''}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin size={13} className="text-indigo-600 shrink-0" />
                        <span className="truncate">{ev.venue}</span>
                      </div>
                    </div>

                    {/* Capacity Progress Bar */}
                    <div className="space-y-1 mb-2">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-500 font-medium">Capacity</span>
                        <span className="font-bold text-slate-700">
                          {regCount} / {maxCap} seats filled
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${
                            percentFilled > 85 ? 'bg-rose-500' : 'bg-indigo-600'
                          }`}
                          style={{ width: `${percentFilled}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Actions Footer */}
                <div className="p-5 pt-0">
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    {/* President/Admin Management Actions */}
                    {isManager ? (
                      <div className="flex items-center gap-2 w-full justify-between">
                        <button
                          onClick={() => onOpenAttendees(ev)}
                          className="flex-1 py-2 px-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <Users size={14} /> Attendees ({regCount})
                        </button>
                        <button
                          onClick={() => onEditEvent(ev)}
                          className="py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors"
                        >
                          Edit
                        </button>
                        {onDeleteEvent && (
                          <button
                            onClick={() => onDeleteEvent(ev)}
                            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                            title="Delete Event"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    ) : (
                      /* Student Action: Register or View Pass */
                      <div className="w-full">
                        {isRegistered ? (
                          <button
                            onClick={() => onViewTicket(ev)}
                            className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition-colors"
                          >
                            <Ticket size={14} /> View Digital Pass
                          </button>
                        ) : isFull ? (
                          <button
                            disabled
                            className="w-full py-2.5 px-4 bg-slate-100 text-slate-400 rounded-xl text-xs font-bold cursor-not-allowed text-center"
                          >
                            Housefull (0 Seats Left)
                          </button>
                        ) : (
                          <button
                            onClick={() => onRegisterEvent(ev)}
                            className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-indigo-600/20 transition-all"
                          >
                            Register for Event
                          </button>
                        )}
                      </div>
                    )}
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
