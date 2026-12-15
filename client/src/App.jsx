import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { ShieldAlert } from 'lucide-react';
import { api, getStoredUser, setStoredUser, setStoredToken, getStoredToken } from './services/api';

import Navbar from './components/Navbar';
import ClubsView from './components/ClubsView';
import EventsView from './components/EventsView';
import PresidentStudio from './components/PresidentStudio';
import MyPassesView from './components/MyPassesView';
import AnalyticsView from './components/AnalyticsView';

import ClubDetailModal from './components/ClubDetailModal';
import TicketModal from './components/TicketModal';
import AuthModal from './components/AuthModal';
import AddClubModal from './components/AddClubModal';
import CreateEventModal from './components/CreateEventModal';
import AttendeesModal from './components/AttendeesModal';
import DeviceAccessModal from './components/DeviceAccessModal';

export default function App() {
  const [user, setUser] = useState(getStoredUser());
  const [activeTab, setActiveTab] = useState('clubs');

  // Core Data
  const [clubs, setClubs] = useState([]);
  const [events, setEvents] = useState([]);
  const [overviewStats, setOverviewStats] = useState({});
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals & Drawers
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isAddClubOpen, setIsAddClubOpen] = useState(false);
  const [isCreateEventOpen, setIsCreateEventOpen] = useState(false);
  const [isDeviceAccessOpen, setIsDeviceAccessOpen] = useState(false);
  const [selectedClubDetail, setSelectedClubDetail] = useState(null);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [selectedEventForAttendees, setSelectedEventForAttendees] = useState(null);
  const [eventToEdit, setEventToEdit] = useState(null);
  const [studioTargetClubId, setStudioTargetClubId] = useState(null);

  // Initialize
  useEffect(() => {
    initApp();
  }, []);

  const initApp = async () => {
    setLoading(true);
    try {
      // If user has token, fetch fresh profile
      if (getStoredToken()) {
        try {
          const profileData = await api.auth.me();
          setUser(profileData.user);
          setStoredUser(profileData.user);
        } catch (e) {
          // Token expired or invalid
          setUser(null);
          setStoredToken(null);
          setStoredUser(null);
        }
      }

      await refreshAllData();
    } catch (err) {
      console.error('App init error:', err);
    } finally {
      setLoading(false);
    }
  };

  const refreshAllData = async () => {
    try {
      const [clubsData, eventsData, statsData] = await Promise.all([
        api.clubs.getAll(),
        api.events.getAll(),
        api.stats.getOverview()
      ]);
      setClubs(clubsData);
      setEvents(eventsData);
      setOverviewStats(statsData);

      // If admin, fetch users list for assigning presidents
      const token = getStoredToken();
      if (token) {
        api.auth.getUsers().then(setAllUsers).catch(() => {});
      }
    } catch (err) {
      console.error('Refresh data error:', err);
    }
  };


  const handleLogout = () => {
    setStoredToken(null);
    setStoredUser(null);
    setUser(null);
    setActiveTab('clubs');
    refreshAllData();
  };

  const handleResetSeed = async () => {
    if (window.confirm('Reset database to fresh default college data (clubs, members, and events)?')) {
      try {
        await api.system.resetSeed();
        alert('Database successfully refreshed with default college clubs, events, and rosters!');
        await refreshAllData();
      } catch (err) {
        alert('Failed to reset database');
      }
    }
  };

  // Event Registration Flow
  const handleRegisterEvent = async (event) => {
    if (!user) {
      setIsAuthOpen(true);
      return;
    }

    try {
      const res = await api.registrations.register(event.id);
      
      // Fire celebration confetti!
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (e) {}

      // Open digital pass modal
      setSelectedTicket({
        ...res.registration,
        event_title: event.title,
        club_name: event.club_name,
        event_date: event.event_date,
        start_time: event.start_time,
        venue: event.venue
      });

      refreshAllData();
    } catch (err) {
      alert(err.message || 'Registration failed');
    }
  };

  // Navigation helpers
  const handleOpenStudio = (clubId) => {
    setStudioTargetClubId(clubId);
    setActiveTab('studio');
  };

  const handleDeleteClub = async (club) => {
    if (user?.role !== 'admin' || !club) return;
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete "${club.name}"?\n\nThis will also remove all members, events, registrations, and announcements for this club.`
    );
    if (!confirmed) return;

    try {
      await api.clubs.delete(club.id);
      if (selectedClubDetail?.id === club.id) {
        setSelectedClubDetail(null);
      }
      if (studioTargetClubId === club.id) {
        setStudioTargetClubId(null);
      }
      await refreshAllData();
    } catch (err) {
      alert(err.message || 'Failed to delete club');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      {/* Top Navbar */}
      <Navbar
        user={user}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
        onOpenDeviceAccess={() => setIsDeviceAccessOpen(true)}
      />

      {/* Main Container Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 text-slate-400">
            <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
            <span className="text-xs font-semibold">Loading CampusPulse Hub...</span>
          </div>
        ) : (
          <>
            {activeTab === 'clubs' && (
              <ClubsView
                clubs={clubs}
                currentUser={user}
                onSelectClub={(club) => setSelectedClubDetail(club)}
                onOpenAddClub={() => setIsAddClubOpen(true)}
                onDeleteClub={handleDeleteClub}
                stats={overviewStats}
              />
            )}

            {activeTab === 'events' && (
              <EventsView
                events={events}
                clubs={clubs}
                currentUser={user}
                onRegisterEvent={handleRegisterEvent}
                onViewTicket={(ticket) => setSelectedTicket(ticket)}
                onOpenCreateEvent={() => { setEventToEdit(null); setIsCreateEventOpen(true); }}
                onOpenAttendees={(event) => setSelectedEventForAttendees(event)}
                onEditEvent={(event) => { setEventToEdit(event); setIsCreateEventOpen(true); }}
                onDeleteEvent={async (event) => {
                  if (window.confirm(`Delete event "${event.title}"?`)) {
                    await api.events.delete(event.id);
                    refreshAllData();
                  }
                }}
              />
            )}

            {activeTab === 'analytics' && (
              <AnalyticsView
                onSelectClub={(club) => setSelectedClubDetail(club)}
              />
            )}

            {activeTab === 'passes' && (
              <MyPassesView
                currentUser={user}
                onViewTicket={(ticket) => setSelectedTicket(ticket)}
              />
            )}

            {activeTab === 'studio' && (
              (user?.role === 'admin' || user?.role === 'president') ? (
                <PresidentStudio
                  currentUser={user}
                  clubs={clubs}
                  initialClubId={studioTargetClubId}
                  onRefreshData={refreshAllData}
                  onResetSeed={handleResetSeed}
                  onDeleteClub={handleDeleteClub}
                />
              ) : (
                <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-xs max-w-lg mx-auto my-8">
                  <ShieldAlert className="w-12 h-12 text-amber-500 mx-auto mb-3" />
                  <h2 className="text-lg font-bold text-slate-900">Restricted Management Portal</h2>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    This studio is reserved for College Administrators and Club Presidents. Students can participate in events, download digital QR passes, and view club updates from the main portal.
                  </p>
                </div>
              )
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-white p-0.5 border border-slate-200 shadow-xs flex items-center justify-center shrink-0">
              <img src="/college-logo.png" alt="Logo" className="w-full h-full object-contain" />
            </div>
            <div>
              <span className="font-bold text-slate-800 block text-xs">
                SRI SIDDHARTHA SCHOOL OF ENGINEERING
              </span>
              <span className="text-slate-400 text-[11px]">CampusPulse • Student Club & Event Management Web System</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => setIsDeviceAccessOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold transition-colors border border-indigo-200/80 cursor-pointer shadow-2xs"
            >
              <span>📱 Open on Phone / Any Device</span>
            </button>
            <span className="text-slate-400 text-[11px] hidden sm:inline">•</span>
            <span className="text-slate-400 text-[11px]">Students, Club Presidents & Administration</span>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <ClubDetailModal
        isOpen={!!selectedClubDetail}
        onClose={() => setSelectedClubDetail(null)}
        clubId={selectedClubDetail?.id}
        currentUser={user}
        onRegisterEvent={handleRegisterEvent}
        onOpenStudio={handleOpenStudio}
        onDeleteClub={handleDeleteClub}
      />

      <TicketModal
        ticket={selectedTicket}
        onClose={() => setSelectedTicket(null)}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={(loggedUser) => {
          setUser(loggedUser);
          refreshAllData();
        }}
      />

      <AddClubModal
        isOpen={isAddClubOpen}
        onClose={() => setIsAddClubOpen(false)}
        users={allUsers}
        isAdmin={user?.role === 'admin'}
        onSuccess={refreshAllData}
      />

      <CreateEventModal
        isOpen={isCreateEventOpen}
        onClose={() => setIsCreateEventOpen(false)}
        defaultClubId={studioTargetClubId || user?.managedClubs?.[0]?.id || clubs.find(c => c.president_id === user?.id)?.id || clubs[0]?.id}
        clubs={clubs}
        eventToEdit={eventToEdit}
        currentUser={user}
        onSuccess={refreshAllData}
      />

      <AttendeesModal
        isOpen={!!selectedEventForAttendees}
        onClose={() => setSelectedEventForAttendees(null)}
        event={selectedEventForAttendees}
      />

      <DeviceAccessModal
        isOpen={isDeviceAccessOpen}
        onClose={() => setIsDeviceAccessOpen(false)}
      />
    </div>
  );
}
