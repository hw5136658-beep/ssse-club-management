import React, { useState, useEffect } from 'react';
import { 
  Crown, 
  Users, 
  Calendar, 
  UserPlus, 
  PlusCircle, 
  Bell, 
  Settings, 
  Download, 
  Edit, 
  Trash2, 
  Search, 
  CheckCircle, 
  Clock, 
  ShieldCheck, 
  ExternalLink,
  MapPin,
  Check,
  X,
  Key,
  Lock,
  Mail,
  LogIn,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import { api } from '../services/api';
import AddMemberModal from './AddMemberModal';
import CreateEventModal from './CreateEventModal';
import AttendeesModal from './AttendeesModal';
import ClubCredentialsModal from './ClubCredentialsModal';
import AddClubModal from './AddClubModal';

export default function PresidentStudio({ 
  currentUser, 
  clubs = [], 
  initialClubId = null,
  onRefreshData,
  onResetSeed,
  onDeleteClub
}) {
  const isAdmin = currentUser?.role === 'admin';

  // Determine managed clubs
  const managedClubs = isAdmin 
    ? clubs 
    : clubs.filter(c => 
        (c.president_id && Number(c.president_id) === Number(currentUser?.id)) || 
        currentUser?.managedClubs?.some(mc => mc.id === c.id) ||
        (c.code && currentUser?.email && c.code.toLowerCase().includes(currentUser.email.split('@')[0].toLowerCase()))
      );

  // If president, strictly limit to their managed clubs
  const defaultClubId = isAdmin
    ? (initialClubId || clubs[0]?.id)
    : (managedClubs.find(c => c.id === parseInt(initialClubId))?.id || managedClubs[0]?.id);

  const [selectedClubId, setSelectedClubId] = useState(defaultClubId);

  // Prevent presidents from viewing or staying on clubs they do not manage
  useEffect(() => {
    if (!isAdmin && managedClubs.length > 0) {
      if (!managedClubs.some(c => c.id === parseInt(selectedClubId))) {
        setSelectedClubId(managedClubs[0].id);
      }
    }
  }, [isAdmin, managedClubs, selectedClubId]);

  const selectedClub = isAdmin 
    ? (clubs.find(c => c.id === parseInt(selectedClubId)) || managedClubs[0] || clubs[0])
    : (managedClubs.find(c => c.id === parseInt(selectedClubId)) || managedClubs[0]);

  const [activeTab, setActiveTab] = useState(isAdmin ? 'credentials' : 'members');
  const [loading, setLoading] = useState(false);

  // Club Data
  const [members, setMembers] = useState([]);
  const [events, setEvents] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [joinRequests, setJoinRequests] = useState([]);
  const [clubStats, setClubStats] = useState(null);
  const [allCredentials, setAllCredentials] = useState([]);

  // Filters & State
  const [memberSearch, setMemberSearch] = useState('');
  const [memberRoleFilter, setMemberRoleFilter] = useState('All');

  // Modals
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [memberToEdit, setMemberToEdit] = useState(null);
  const [isCreateEventOpen, setIsCreateEventOpen] = useState(false);
  const [eventToEdit, setEventToEdit] = useState(null);
  const [selectedEventForAttendees, setSelectedEventForAttendees] = useState(null);
  const [selectedClubForCredentials, setSelectedClubForCredentials] = useState(null);
  const [isCredentialsModalOpen, setIsCredentialsModalOpen] = useState(false);
  const [isAddClubOpen, setIsAddClubOpen] = useState(false);

  // Notice form
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeContent, setNoticeContent] = useState('');
  const [noticePosting, setNoticePosting] = useState(false);

  // Profile Edit form
  const [editProfileData, setEditProfileData] = useState({
    description: '',
    vision: '',
    faculty_advisor: '',
    meeting_schedule: '',
    meeting_venue: '',
    banner: '',
    logo: ''
  });
  const [profileSaving, setProfileSaving] = useState(false);

  useEffect(() => {
    if (selectedClub?.id) {
      loadClubDetails(selectedClub.id);
    }
    if (isAdmin) {
      loadAllCredentials();
    }
  }, [selectedClub?.id, isAdmin]);

  const loadAllCredentials = async () => {
    try {
      const data = await api.clubs.getCredentials();
      setAllCredentials(data);
    } catch (err) {
      console.error('Failed to load credentials:', err);
    }
  };

  const loadClubDetails = async (clubId) => {
    setLoading(true);
    try {
      const [membersData, clubDetail, announcementsData, requestsData, statsData] = await Promise.all([
        api.members.getAll(clubId),
        api.clubs.getById(clubId),
        api.announcements.getAll(clubId),
        api.joinRequests.getAll(clubId).catch(() => []),
        api.stats.getClub(clubId).catch(() => null)
      ]);

      setMembers(membersData);
      setEvents(clubDetail.events || []);
      setAnnouncements(announcementsData);
      setJoinRequests(requestsData);
      setClubStats(statsData);

      setEditProfileData({
        description: clubDetail.description || '',
        vision: clubDetail.vision || '',
        faculty_advisor: clubDetail.faculty_advisor || '',
        meeting_schedule: clubDetail.meeting_schedule || '',
        meeting_venue: clubDetail.meeting_venue || '',
        banner: clubDetail.banner || '',
        logo: clubDetail.logo || ''
      });
    } catch (err) {
      console.error('Failed to load club management data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteMember = async (member) => {
    if (window.confirm(`Are you sure you want to remove ${member.name} from ${selectedClub.name}?`)) {
      try {
        await api.members.remove(selectedClub.id, member.id);
        loadClubDetails(selectedClub.id);
        onRefreshData && onRefreshData();
      } catch (err) {
        alert('Failed to remove member');
      }
    }
  };

  const handleDeleteEvent = async (eventId) => {
    if (window.confirm('Are you sure you want to delete this event? All attendee registrations will also be removed.')) {
      try {
        await api.events.delete(eventId);
        loadClubDetails(selectedClub.id);
        onRefreshData && onRefreshData();
      } catch (err) {
        alert('Failed to delete event');
      }
    }
  };

  const handleProcessRequest = async (requestId, status) => {
    try {
      await api.joinRequests.process(selectedClub.id, requestId, status, 'Member');
      loadClubDetails(selectedClub.id);
      onRefreshData && onRefreshData();
    } catch (err) {
      alert('Failed to process join request');
    }
  };

  const handlePostNotice = async (e) => {
    e.preventDefault();
    if (!noticeTitle || !noticeContent) return;
    setNoticePosting(true);
    try {
      await api.announcements.post(selectedClub.id, {
        title: noticeTitle,
        content: noticeContent,
        is_pinned: 1
      });
      setNoticeTitle('');
      setNoticeContent('');
      loadClubDetails(selectedClub.id);
    } catch (err) {
      alert('Failed to post announcement');
    } finally {
      setNoticePosting(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileSaving(true);
    try {
      await api.clubs.update(selectedClub.id, editProfileData);
      alert('Club profile updated successfully!');
      loadClubDetails(selectedClub.id);
      onRefreshData && onRefreshData();
    } catch (err) {
      alert('Failed to update club profile');
    } finally {
      setProfileSaving(false);
    }
  };

  if (!selectedClub) {
    return (
      <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8">
        <Crown size={40} className="mx-auto text-amber-500 mb-3" />
        <h3 className="text-base font-bold text-slate-800 mb-1">No Managed Clubs Found</h3>
        <p className="text-xs text-slate-500">
          You are not currently assigned as president of any club. Contact the college dean or switch to a demo president account.
        </p>
      </div>
    );
  }

  const filteredMembers = members.filter(m => {
    const matchesSearch = 
      m.name.toLowerCase().includes(memberSearch.toLowerCase()) ||
      m.email.toLowerCase().includes(memberSearch.toLowerCase()) ||
      m.roll_no.toLowerCase().includes(memberSearch.toLowerCase()) ||
      m.department.toLowerCase().includes(memberSearch.toLowerCase());

    const matchesRole = memberRoleFilter === 'All' || m.role === memberRoleFilter;
    return matchesSearch && matchesRole;
  });

  if (!selectedClub) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-xs max-w-xl mx-auto my-8">
        <Crown className="w-12 h-12 text-indigo-400 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-slate-900">No Club Assigned</h2>
        <p className="text-xs text-slate-500 mt-1">
          Your account is logged in as Club President, but no active club has been linked to your profile yet. Please contact Dean Administration.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Studio Header & Club Selector */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-indigo-900/40">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <img 
              src={selectedClub.logo || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=150&auto=format&fit=crop&q=80'} 
              alt={selectedClub.name}
              className="w-16 h-16 rounded-2xl object-cover ring-4 ring-white/10 shadow-lg bg-white shrink-0"
            />
            <div>
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-amber-950 text-[10px] font-extrabold uppercase tracking-wide flex items-center gap-1">
                  <Crown size={11} />
                  {isAdmin ? 'Dean Super Admin Mode' : 'President Studio'}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-white/10 text-slate-300 text-[10px] font-semibold">
                  {selectedClub.category}
                </span>
                {!isAdmin && (
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/50 text-indigo-200 text-[10px] font-bold">
                    🔒 Scoped to {selectedClub.name}
                  </span>
                )}
              </div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                {selectedClub.name}
              </h1>
              <p className="text-xs text-indigo-200 mt-0.5">
                President / Coordinator: <span className="font-semibold text-white">{selectedClub.president_name || currentUser.name}</span> ({selectedClub.president_email || currentUser.email})
              </p>
            </div>
          </div>

          {/* Switch Managed Club Dropdown (Only if Admin or manages multiple clubs) */}
          {(isAdmin || managedClubs.length > 1) && (
            <div className="bg-white/10 backdrop-blur-xs p-3 rounded-2xl border border-white/10 flex items-center gap-3">
              <span className="text-xs text-slate-300 font-medium whitespace-nowrap">Switch Club:</span>
              <select
                value={selectedClubId}
                onChange={(e) => setSelectedClubId(e.target.value)}
                className="px-3 py-1.5 text-xs bg-slate-900 text-white border border-white/20 rounded-xl focus:outline-hidden font-semibold"
              >
                {managedClubs.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Studio KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-white/10">
          <div className="bg-white/5 p-3.5 rounded-2xl border border-white/10">
            <span className="text-slate-400 text-[11px] font-medium block">Total Active Members</span>
            <span className="text-2xl font-extrabold text-white mt-0.5 block">{members.length}</span>
          </div>

          <div className="bg-white/5 p-3.5 rounded-2xl border border-white/10">
            <span className="text-slate-400 text-[11px] font-medium block">Club Events</span>
            <span className="text-2xl font-extrabold text-white mt-0.5 block">{events.length}</span>
          </div>

          <div className="bg-white/5 p-3.5 rounded-2xl border border-white/10">
            <span className="text-slate-400 text-[11px] font-medium block">Total Registrations</span>
            <span className="text-2xl font-extrabold text-white mt-0.5 block">
              {clubStats?.registrationCount || 0}
            </span>
          </div>

          <div className="bg-white/5 p-3.5 rounded-2xl border border-white/10">
            <span className="text-slate-400 text-[11px] font-medium block">Membership Requests</span>
            <span className={`text-2xl font-extrabold mt-0.5 block ${pendingRequestsCount > 0 ? 'text-amber-400' : 'text-white'}`}>
              {pendingRequestsCount} Pending
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-2 overflow-x-auto">
        {isAdmin && (
          <button
            onClick={() => setActiveTab('credentials')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              activeTab === 'credentials'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'text-amber-800 bg-amber-50 hover:bg-amber-100'
            }`}
          >
            <Key size={15} />
            Club Logins & Passwords ({allCredentials.length})
          </button>
        )}

        <button
          onClick={() => setActiveTab('members')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            activeTab === 'members'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Users size={15} />
          Manage Members ({members.length})
        </button>

        <button
          onClick={() => setActiveTab('events')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            activeTab === 'events'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Calendar size={15} />
          Manage Events ({events.length})
        </button>

        <button
          onClick={() => setActiveTab('requests')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            activeTab === 'requests'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <UserPlus size={15} />
          Join Requests
          {pendingRequestsCount > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[10px]">
              {pendingRequestsCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('notices')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            activeTab === 'notices'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Bell size={15} />
          Announcements ({announcements.length})
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            activeTab === 'settings'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Settings size={15} />
          Club Profile & Info
        </button>
      </div>

      {/* TAB 0: ADMIN CLUB CREDENTIALS & PASSWORDS MANAGER */}
      {activeTab === 'credentials' && isAdmin && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-bold mb-1">
                <Key size={13} /> Admin Security & Credentials Hub
              </div>
              <h3 className="font-extrabold text-lg text-slate-900">
                Club Login Accounts & Distinct Passwords
              </h3>
              <p className="text-xs text-slate-500">
                Each particular club has its own distinct login name, email, and password. Logged-in presidents can only edit their designated club.
              </p>
            </div>

            <div className="flex items-center gap-2">
              {isAdmin && onResetSeed && (
                <button
                  onClick={onResetSeed}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold rounded-xl border border-rose-200 transition-colors shrink-0 shadow-xs"
                  title="Reset database to fresh default college data (Admin only)"
                >
                  <RefreshCw size={14} />
                  Reset College Data
                </button>
              )}
              <button
                onClick={() => setIsAddClubOpen(true)}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors shrink-0"
              >
                <PlusCircle size={15} />
                Add Club with Login
              </button>
            </div>
          </div>

          {/* Credentials Table */}
          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-bold uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-3 px-4">Club Name</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Club President / Lead</th>
                  <th className="py-3 px-4">Login Email / Username</th>
                  <th className="py-3 px-4">Password Access</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {allCredentials.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-900">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded border">
                          {c.code}
                        </span>
                        <span>{c.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-semibold">
                        {c.category}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-bold text-slate-800 block">{c.president_name || 'Not Assigned'}</span>
                      <span className="text-[10px] text-slate-400">{c.president_department || 'General'}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-mono text-xs font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                        {c.president_email || 'No email assigned'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-[11px] font-mono text-slate-500">
                        •••••••• (Protected)
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => {
                            setSelectedClubForCredentials(c);
                            setIsCredentialsModalOpen(true);
                          }}
                          className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 rounded-lg text-xs font-bold border border-amber-200 transition-colors flex items-center gap-1.5"
                          title="Change Login Name or Password for this Club"
                        >
                          <Key size={13} /> Edit Password & Email
                        </button>
                        {isAdmin && onDeleteClub && (
                          <button
                            type="button"
                            onClick={async () => {
                              await onDeleteClub(c);
                              loadAllCredentials();
                            }}
                            className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg text-xs font-bold border border-rose-200 transition-colors flex items-center gap-1 cursor-pointer"
                            title="Delete Club (Dean Only)"
                          >
                            <Trash2 size={13} /> Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 1: MEMBERS MANAGEMENT */}
      {activeTab === 'members' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-base text-slate-900">
                {selectedClub.name} • Members & Leadership Roster
              </h3>
              <p className="text-xs text-slate-500">
                Add new students, assign roles (President, Vice-President, Tech Lead, Volunteer), or edit details
              </p>
            </div>

            <button
              onClick={() => { setMemberToEdit(null); setIsAddMemberOpen(true); }}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors shrink-0"
            >
              <UserPlus size={15} />
              Add Member
            </button>
          </div>

          {/* Search & Filter */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="relative flex-1 sm:w-64">
              <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search member name, roll, email..."
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
              />
            </div>

            <select
              value={memberRoleFilter}
              onChange={(e) => setMemberRoleFilter(e.target.value)}
              className="px-3 py-1.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
            >
              <option value="All">All Roles</option>
              <option value="President">President</option>
              <option value="Vice President">Vice President</option>
              <option value="Tech Lead">Tech Lead</option>
              <option value="Event Coordinator">Event Coordinator</option>
              <option value="Design Lead">Design Lead</option>
              <option value="Core Member">Core Member</option>
              <option value="Volunteer">Volunteer</option>
              <option value="Member">General Member</option>
            </select>
          </div>

          {/* Members Table */}
          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-semibold uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-3 px-4">Member Name</th>
                  <th className="py-3 px-4">Roll Number</th>
                  <th className="py-3 px-4">Department & Year</th>
                  <th className="py-3 px-4">Assigned Role</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredMembers.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{m.name}</div>
                      <div className="text-[10px] text-slate-400">{m.email}</div>
                    </td>
                    <td className="py-3 px-4 font-mono font-semibold text-slate-700">
                      {m.roll_no}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      <div>{m.department}</div>
                      <div className="text-[10px] text-slate-400">{m.year}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        m.role === 'President' ? 'bg-amber-100 text-amber-900 border border-amber-200' :
                        m.role === 'Vice President' ? 'bg-indigo-100 text-indigo-900 border border-indigo-200' :
                        m.role.includes('Lead') ? 'bg-violet-100 text-violet-900 border border-violet-200' :
                        m.role === 'Core Member' ? 'bg-blue-100 text-blue-900' :
                        'bg-slate-100 text-slate-700'
                      }`}>
                        {m.role}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        m.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                      }`}>
                        {m.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => { setMemberToEdit(m); setIsAddMemberOpen(true); }}
                          className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                          title="Edit Member Details"
                        >
                          <Edit size={15} />
                        </button>
                        <button
                          onClick={() => handleDeleteMember(m)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Remove Member"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: EVENTS MANAGEMENT */}
      {activeTab === 'events' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-base text-slate-900">Events Organized by {selectedClub.name}</h3>
              <p className="text-xs text-slate-500">
                Schedule hackathons, workshops, and sports tournaments. Track registrations & check-in attendees.
              </p>
            </div>

            <button
              onClick={() => { setEventToEdit(null); setIsCreateEventOpen(true); }}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors shrink-0"
            >
              <PlusCircle size={15} />
              Create Event
            </button>
          </div>

          {events.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs">
              No events scheduled yet. Click "Create Event" to publish your club's first event!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {events.map((ev) => (
                <div key={ev.id} className="p-4 rounded-2xl border border-slate-200 bg-white hover:border-indigo-300 transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-bold">
                        {ev.category}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500">
                        {ev.event_date}
                      </span>
                    </div>

                    <h4 className="font-bold text-sm text-slate-900 mb-1">{ev.title}</h4>
                    <p className="text-xs text-slate-500 line-clamp-2 mb-3">{ev.description}</p>

                    <div className="text-[11px] text-slate-600 space-y-1 mb-3">
                      <div className="flex items-center gap-1.5">
                        <Clock size={12} className="text-slate-400" /> {ev.start_time}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin size={12} className="text-slate-400" /> {ev.venue}
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-slate-700">
                      {ev.registered_count || 0} / {ev.max_capacity} Seats
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setSelectedEventForAttendees(ev)}
                        className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold flex items-center gap-1"
                      >
                        <Users size={13} /> Attendees
                      </button>
                      <button
                        onClick={() => { setEventToEdit(ev); setIsCreateEventOpen(true); }}
                        className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-lg"
                        title="Edit Event"
                      >
                        <Edit size={14} />
                      </button>
                      <button
                        onClick={() => handleDeleteEvent(ev.id)}
                        className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                        title="Delete Event"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: JOIN REQUESTS */}
      {activeTab === 'requests' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div>
            <h3 className="font-bold text-base text-slate-900">Student Membership Applications</h3>
            <p className="text-xs text-slate-500">
              Review join requests submitted by students. Approving adds them directly to the active member list.
            </p>
          </div>

          {joinRequests.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs">
              No pending applications at this time.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
              {joinRequests.map((req) => (
                <div key={req.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 transition-colors">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-sm text-slate-900">{req.student_name}</span>
                      <span className="text-xs text-slate-500">({req.department} - {req.year})</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        req.status === 'approved' ? 'bg-emerald-100 text-emerald-800' :
                        req.status === 'rejected' ? 'bg-rose-100 text-rose-800' :
                        'bg-amber-100 text-amber-800'
                      }`}>
                        {req.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 italic mb-1">"{req.reason}"</p>
                    {req.skills && (
                      <div className="text-[11px] text-indigo-600 font-medium">
                        Skills: {req.skills}
                      </div>
                    )}
                  </div>

                  {req.status === 'pending' && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => handleProcessRequest(req.id, 'approved')}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-xs"
                      >
                        ✓ Approve
                      </button>
                      <button
                        onClick={() => handleProcessRequest(req.id, 'rejected')}
                        className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-semibold"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: ANNOUNCEMENTS */}
      {activeTab === 'notices' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-6">
          <form onSubmit={handlePostNotice} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <h4 className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
              <Bell size={14} className="text-indigo-600" /> Broadcast New Notice to Club
            </h4>
            <input
              type="text"
              required
              placeholder="Announcement Title (e.g. Weekly Meeting & Hackathon Brainstorming)"
              value={noticeTitle}
              onChange={(e) => setNoticeTitle(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden"
            />
            <textarea
              rows={2}
              required
              placeholder="Notice details, venue changes, meeting links, or prep instructions..."
              value={noticeContent}
              onChange={(e) => setNoticeContent(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={noticePosting}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-xs"
              >
                {noticePosting ? 'Posting...' : 'Publish Announcement'}
              </button>
            </div>
          </form>

          <div className="space-y-3">
            {announcements.map((a) => (
              <div key={a.id} className="p-4 rounded-2xl border border-slate-200 bg-white">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <h5 className="font-bold text-xs text-slate-900">{a.title}</h5>
                  <span className="text-[10px] text-slate-400">{new Date(a.created_at).toLocaleDateString()}</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed mb-1">{a.content}</p>
                <span className="text-[10px] text-slate-400">Author: {a.author_name}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: CLUB SETTINGS & PROFILE */}
      {activeTab === 'settings' && (
        <form onSubmit={handleSaveProfile} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="font-bold text-base text-slate-900">Club Profile & Logistics Settings</h3>
              <p className="text-xs text-slate-500">
                Update meeting venue, schedules, vision, and poster banners displayed on the college portal
              </p>
            </div>

            <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-[11px] font-bold border border-emerald-200 flex items-center gap-1">
              <ShieldCheck size={14} className="text-emerald-600" />
              Authorized for {selectedClub.name}
            </span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Club Description</label>
            <textarea
              rows={3}
              value={editProfileData.description}
              onChange={(e) => setEditProfileData({ ...editProfileData, description: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Club Vision Statement</label>
            <input
              type="text"
              value={editProfileData.vision}
              onChange={(e) => setEditProfileData({ ...editProfileData, vision: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Meeting Schedule</label>
              <input
                type="text"
                placeholder="e.g. Every Wednesday at 5:00 PM"
                value={editProfileData.meeting_schedule}
                onChange={(e) => setEditProfileData({ ...editProfileData, meeting_schedule: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Meeting Venue</label>
              <input
                type="text"
                placeholder="e.g. Turing Computer Lab, CS Block 3rd Floor"
                value={editProfileData.meeting_venue}
                onChange={(e) => setEditProfileData({ ...editProfileData, meeting_venue: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Faculty Advisor</label>
              <input
                type="text"
                value={editProfileData.faculty_advisor}
                onChange={(e) => setEditProfileData({ ...editProfileData, faculty_advisor: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Banner Image URL</label>
              <input
                type="url"
                value={editProfileData.banner}
                onChange={(e) => setEditProfileData({ ...editProfileData, banner: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
              />
            </div>
          </div>

          <div className="flex justify-end pt-3 border-t border-slate-100">
            <button
              type="submit"
              disabled={profileSaving}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md transition-all"
            >
              {profileSaving ? 'Saving Changes...' : 'Save Profile Changes'}
            </button>
          </div>

          {isAdmin && onDeleteClub && (
            <div className="mt-6 p-4 rounded-2xl bg-rose-50/70 border border-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="text-xs font-extrabold text-rose-900 uppercase tracking-wider">
                  Dean Only • Danger Zone
                </h4>
                <p className="text-[11px] text-rose-700 mt-0.5">
                  Permanently delete <strong>{selectedClub.name}</strong> along with all its events, members, and registrations.
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await onDeleteClub(selectedClub);
                  loadAllCredentials();
                }}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <Trash2 size={14} /> Delete Club
              </button>
            </div>
          )}
        </form>
      )}

      {/* Sub-Modals */}
      <AddMemberModal
        isOpen={isAddMemberOpen}
        onClose={() => setIsAddMemberOpen(false)}
        clubId={selectedClub.id}
        clubName={selectedClub.name}
        memberToEdit={memberToEdit}
        onSuccess={() => {
          loadClubDetails(selectedClub.id);
          onRefreshData && onRefreshData();
        }}
      />

      <CreateEventModal
        isOpen={isCreateEventOpen}
        onClose={() => setIsCreateEventOpen(false)}
        defaultClubId={selectedClub.id}
        clubs={[selectedClub]}
        eventToEdit={eventToEdit}
        currentUser={currentUser}
        onSuccess={() => {
          loadClubDetails(selectedClub.id);
          onRefreshData && onRefreshData();
        }}
      />

      <AttendeesModal
        isOpen={!!selectedEventForAttendees}
        onClose={() => setSelectedEventForAttendees(null)}
        event={selectedEventForAttendees}
      />

      <ClubCredentialsModal
        isOpen={isCredentialsModalOpen}
        onClose={() => setIsCredentialsModalOpen(false)}
        club={selectedClubForCredentials}
        onSuccess={() => {
          loadAllCredentials();
          onRefreshData && onRefreshData();
        }}
      />

      <AddClubModal
        isOpen={isAddClubOpen}
        onClose={() => setIsAddClubOpen(false)}
        isAdmin={isAdmin}
        onSuccess={() => {
          loadAllCredentials();
          onRefreshData && onRefreshData();
        }}
      />
    </div>
  );
}
