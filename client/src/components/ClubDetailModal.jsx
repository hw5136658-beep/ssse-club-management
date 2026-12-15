import React, { useState, useEffect } from 'react';
import { 
  X, 
  Users, 
  Calendar, 
  Bell, 
  UserPlus, 
  ShieldCheck, 
  MapPin, 
  Clock, 
  Mail, 
  Edit, 
  Trash2, 
  Check, 
  CheckCircle,
  ExternalLink,
  Crown,
  Sparkles,
  PlusCircle,
  AlertCircle
} from 'lucide-react';
import { api } from '../services/api';
import AddMemberModal from './AddMemberModal';
import CreateEventModal from './CreateEventModal';
import AttendeesModal from './AttendeesModal';

export default function ClubDetailModal({ 
  isOpen, 
  onClose, 
  clubId, 
  currentUser, 
  onRegisterEvent,
  onOpenStudio,
  onDeleteClub
}) {
  const [club, setClub] = useState(null);
  const [members, setMembers] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [joinRequests, setJoinRequests] = useState([]);
  const [activeTab, setActiveTab] = useState('about');
  const [loading, setLoading] = useState(true);

  // Sub-modals
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [memberToEdit, setMemberToEdit] = useState(null);
  const [isCreateEventOpen, setIsCreateEventOpen] = useState(false);
  const [selectedEventForAttendees, setSelectedEventForAttendees] = useState(null);

  // Join application form
  const [showJoinForm, setShowJoinForm] = useState(false);
  const [joinReason, setJoinReason] = useState('');
  const [joinSkills, setJoinSkills] = useState('');
  const [joinSubmitting, setJoinSubmitting] = useState(false);
  const [joinMessage, setJoinMessage] = useState('');

  // New announcement form
  const [newNoticeTitle, setNewNoticeTitle] = useState('');
  const [newNoticeContent, setNewNoticeContent] = useState('');
  const [noticeSubmitting, setNoticeSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen && clubId) {
      loadClubData();
    }
  }, [isOpen, clubId]);

  const loadClubData = async () => {
    setLoading(true);
    try {
      const [clubData, membersData, announcementsData] = await Promise.all([
        api.clubs.getById(clubId),
        api.members.getAll(clubId),
        api.announcements.getAll(clubId)
      ]);
      setClub(clubData);
      setMembers(membersData);
      setAnnouncements(announcementsData);

      // If user is manager, fetch join requests
      if (clubData.isPresidentOrAdmin) {
        const requests = await api.joinRequests.getAll(clubId).catch(() => []);
        setJoinRequests(requests);
      }
    } catch (err) {
      console.error('Failed to load club details:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !club) return null;

  const isAdmin = currentUser?.role === 'admin';
  const isManager = club.isPresidentOrAdmin;
  const isMember = !!club.userMembership;

  const handleApplyJoin = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      alert('Please sign in to join clubs');
      return;
    }
    setJoinSubmitting(true);
    try {
      await api.joinRequests.submit(clubId, {
        reason: joinReason,
        skills: joinSkills
      });
      setJoinMessage('Application submitted successfully! The Club President will review your request.');
      setShowJoinForm(false);
    } catch (err) {
      alert(err.message || 'Failed to submit application');
    } finally {
      setJoinSubmitting(false);
    }
  };

  const handleProcessJoinRequest = async (requestId, status) => {
    try {
      await api.joinRequests.process(clubId, requestId, status, 'Member');
      loadClubData();
    } catch (err) {
      alert('Failed to process join request');
    }
  };

  const handleDeleteMember = async (member) => {
    if (window.confirm(`Are you sure you want to remove ${member.name} from this club?`)) {
      try {
        await api.members.remove(clubId, member.id);
        setMembers(prev => prev.filter(m => m.id !== member.id));
      } catch (err) {
        alert('Failed to remove member');
      }
    }
  };

  const handlePostNotice = async (e) => {
    e.preventDefault();
    if (!newNoticeTitle || !newNoticeContent) return;
    setNoticeSubmitting(true);
    try {
      await api.announcements.post(clubId, {
        title: newNoticeTitle,
        content: newNoticeContent,
        is_pinned: 1
      });
      setNewNoticeTitle('');
      setNewNoticeContent('');
      const updated = await api.announcements.getAll(clubId);
      setAnnouncements(updated);
    } catch (err) {
      alert('Failed to post announcement');
    } finally {
      setNoticeSubmitting(false);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs animate-fade-in overflow-y-auto"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100 my-6 max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Banner & Header */}
        <div className="relative h-48 sm:h-56 bg-slate-800 shrink-0">
          <img 
            src={club.banner || 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&auto=format&fit=crop&q=80'} 
            alt={club.name}
            className="w-full h-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/40 to-transparent"></div>
          
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-black/40 hover:bg-black/60 text-white transition-colors z-10"
          >
            <X size={18} />
          </button>

          {/* Floating Logo & Quick Badges */}
          <div className="absolute bottom-4 left-6 right-6 flex flex-wrap items-end justify-between gap-4">
            <div className="flex items-center gap-4">
              <img 
                src={club.logo || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=150&auto=format&fit=crop&q=80'} 
                alt={club.name}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover ring-4 ring-white shadow-xl bg-white"
              />
              <div className="text-white">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/80 text-white text-[10px] font-bold uppercase tracking-wider">
                    {club.category}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-white/20 text-white text-[10px] font-semibold">
                    {club.code}
                  </span>
                  {isManager && (
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-amber-950 text-[10px] font-bold flex items-center gap-1">
                      <Crown size={11} /> You Manage This Club
                    </span>
                  )}
                  {isMember && !isManager && (
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-400 text-emerald-950 text-[10px] font-bold flex items-center gap-1">
                      <CheckCircle size={11} /> Joined Member
                    </span>
                  )}
                </div>
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white drop-shadow-xs">
                  {club.name}
                </h2>
              </div>
            </div>

            {/* Quick Action Button */}
            <div className="flex items-center gap-2 flex-wrap">
              {isManager ? (
                <button
                  onClick={() => {
                    onClose();
                    onOpenStudio && onOpenStudio(club.id);
                  }}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-lg transition-all"
                >
                  <Crown size={14} /> Open in President Studio
                </button>
              ) : !isMember ? (
                <button
                  onClick={() => setShowJoinForm(!showJoinForm)}
                  className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-900 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-lg transition-all"
                >
                  <UserPlus size={14} className="text-indigo-600" /> Apply to Join Club
                </button>
              ) : null}

              {isAdmin && onDeleteClub && (
                <button
                  type="button"
                  onClick={() => onDeleteClub(club)}
                  title="Delete Club (Dean Only)"
                  className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-lg transition-all cursor-pointer"
                >
                  <Trash2 size={14} /> Delete Club
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Join Application Drawer if clicked */}
        {showJoinForm && (
          <form onSubmit={handleApplyJoin} className="bg-indigo-50 border-b border-indigo-100 p-4 animate-fade-in">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-indigo-900 flex items-center gap-1.5">
                <Sparkles size={14} className="text-indigo-600" /> Membership Application for {club.name}
              </span>
              <button 
                type="button" 
                onClick={() => setShowJoinForm(false)}
                className="text-slate-400 hover:text-slate-600 text-xs"
              >
                Cancel
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Why do you want to join?</label>
                <input 
                  type="text"
                  required
                  placeholder="e.g. Passionate about software and building web projects"
                  value={joinReason}
                  onChange={(e) => setJoinReason(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-indigo-200 rounded-lg focus:outline-hidden"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Relevant Skills / Interests</label>
                <input 
                  type="text"
                  placeholder="e.g. React, Python, UI Design, Video Editing"
                  value={joinSkills}
                  onChange={(e) => setJoinSkills(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-indigo-200 rounded-lg focus:outline-hidden"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={joinSubmitting}
                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-xs"
              >
                {joinSubmitting ? 'Submitting...' : 'Submit Application'}
              </button>
            </div>
          </form>
        )}

        {joinMessage && (
          <div className="p-3 bg-emerald-50 border-b border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
            <CheckCircle size={15} className="text-emerald-600" /> {joinMessage}
          </div>
        )}

        {/* Modal Navigation Tabs */}
        <div className="border-b border-slate-200 bg-slate-50 px-6 flex items-center gap-6 text-xs font-semibold text-slate-600">
          <button
            onClick={() => setActiveTab('about')}
            className={`py-3 border-b-2 transition-colors ${
              activeTab === 'about' ? 'border-indigo-600 text-indigo-600 font-bold' : 'border-transparent hover:text-slate-900'
            }`}
          >
            About & Overview
          </button>
          <button
            onClick={() => setActiveTab('members')}
            className={`py-3 border-b-2 flex items-center gap-1.5 transition-colors ${
              activeTab === 'members' ? 'border-indigo-600 text-indigo-600 font-bold' : 'border-transparent hover:text-slate-900'
            }`}
          >
            Members & Team ({members.length})
          </button>
          <button
            onClick={() => setActiveTab('events')}
            className={`py-3 border-b-2 flex items-center gap-1.5 transition-colors ${
              activeTab === 'events' ? 'border-indigo-600 text-indigo-600 font-bold' : 'border-transparent hover:text-slate-900'
            }`}
          >
            Events ({club.events?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab('announcements')}
            className={`py-3 border-b-2 flex items-center gap-1.5 transition-colors ${
              activeTab === 'announcements' ? 'border-indigo-600 text-indigo-600 font-bold' : 'border-transparent hover:text-slate-900'
            }`}
          >
            Announcements ({announcements.length})
          </button>
          {isManager && (
            <button
              onClick={() => setActiveTab('requests')}
              className={`py-3 border-b-2 flex items-center gap-1.5 transition-colors ${
                activeTab === 'requests' ? 'border-indigo-600 text-indigo-600 font-bold' : 'border-transparent hover:text-slate-900'
              }`}
            >
              Join Requests
              {joinRequests.filter(r => r.status === 'pending').length > 0 && (
                <span className="w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] flex items-center justify-center">
                  {joinRequests.filter(r => r.status === 'pending').length}
                </span>
              )}
            </button>
          )}
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* TAB 1: ABOUT */}
          {activeTab === 'about' && (
            <div className="space-y-6">
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">About the Club</h4>
                <p className="text-slate-700 text-sm leading-relaxed">{club.description}</p>
              </div>

              {club.vision && (
                <div className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100">
                  <h4 className="text-xs font-bold text-indigo-900 uppercase tracking-wider mb-1">Our Vision & Mission</h4>
                  <p className="text-slate-700 text-xs italic">"{club.vision}"</p>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-3">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Meeting & Venue</span>
                  <div className="flex items-center gap-2 text-xs text-slate-700 font-medium">
                    <Clock size={16} className="text-indigo-600 shrink-0" />
                    <span>{club.meeting_schedule || 'Check announcements for meeting times'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-700 font-medium">
                    <MapPin size={16} className="text-indigo-600 shrink-0" />
                    <span>{club.meeting_venue || 'College Campus'}</span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-3">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Leadership & Mentorship</span>
                  <div className="flex items-center gap-2 text-xs text-slate-700">
                    <Crown size={16} className="text-amber-500 shrink-0" />
                    <div>
                      <span className="font-bold text-slate-900 block">{club.president_name || 'Aryan Sharma'}</span>
                      <span className="text-[10px] text-slate-500">Club President ({club.president_email})</span>
                    </div>
                  </div>
                  {club.faculty_advisor && (
                    <div className="flex items-center gap-2 text-xs text-slate-700">
                      <ShieldCheck size={16} className="text-indigo-600 shrink-0" />
                      <div>
                        <span className="font-bold text-slate-900 block">{club.faculty_advisor}</span>
                        <span className="text-[10px] text-slate-500">Faculty Advisor</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: MEMBERS & TEAM */}
          {activeTab === 'members' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-sm text-slate-900">Club Roster & Core Team</h4>
                  <p className="text-xs text-slate-500">Leaders, department leads, and active student members</p>
                </div>
                {isManager && (
                  <button
                    onClick={() => { setMemberToEdit(null); setIsAddMemberOpen(true); }}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
                  >
                    <UserPlus size={14} /> Add Member
                  </button>
                )}
              </div>

              <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden bg-white">
                {members.map((m) => (
                  <div key={m.id} className="p-3.5 flex items-center justify-between hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-slate-200 to-slate-100 flex items-center justify-center font-bold text-xs text-slate-700">
                        {m.name.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-xs text-slate-900">{m.name}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            m.role === 'President' ? 'bg-amber-100 text-amber-900' :
                            m.role === 'Vice President' ? 'bg-indigo-100 text-indigo-900' :
                            m.role.includes('Lead') ? 'bg-violet-100 text-violet-900' :
                            'bg-slate-100 text-slate-700'
                          }`}>
                            {m.role}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                          <span>{m.email}</span>
                          <span>•</span>
                          <span>{m.roll_no}</span>
                          <span>•</span>
                          <span>{m.department} ({m.year})</span>
                        </div>
                      </div>
                    </div>

                    {isManager && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => { setMemberToEdit(m); setIsAddMemberOpen(true); }}
                          className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                          title="Edit Member Role"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          onClick={() => handleDeleteMember(m)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Remove Member"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: EVENTS */}
          {activeTab === 'events' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-sm text-slate-900">Events Organized by {club.name}</h4>
                  <p className="text-xs text-slate-500">Upcoming hackathons, competitions, workshops & fests</p>
                </div>
                {isManager && (
                  <button
                    onClick={() => setIsCreateEventOpen(true)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
                  >
                    <PlusCircle size={14} /> Create Event
                  </button>
                )}
              </div>

              {club.events && club.events.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {club.events.map((ev) => (
                    <div key={ev.id} className="p-4 rounded-2xl border border-slate-200 bg-white shadow-xs hover:border-indigo-300 transition-all flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-bold">
                            {ev.category}
                          </span>
                          <span className="text-[11px] font-semibold text-slate-500">
                            {ev.event_date}
                          </span>
                        </div>
                        <h5 className="font-bold text-sm text-slate-900 mb-1">{ev.title}</h5>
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

                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                        <span className="text-[11px] font-medium text-slate-500">
                          {ev.registered_count || 0} / {ev.max_capacity} registered
                        </span>
                        
                        <div className="flex items-center gap-2">
                          {isManager && (
                            <button
                              onClick={() => setSelectedEventForAttendees(ev)}
                              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg"
                            >
                              Attendees
                            </button>
                          )}
                          <button
                            onClick={() => onRegisterEvent && onRegisterEvent(ev)}
                            className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-xs"
                          >
                            Register
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-10 text-slate-400 text-xs">
                  No upcoming events scheduled yet for this club.
                </div>
              )}
            </div>
          )}

          {/* TAB 4: ANNOUNCEMENTS */}
          {activeTab === 'announcements' && (
            <div className="space-y-4">
              {isManager && (
                <form onSubmit={handlePostNotice} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <h5 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Bell size={14} className="text-indigo-600" /> Post Notice to Club Members
                  </h5>
                  <input
                    type="text"
                    required
                    placeholder="Notice title..."
                    value={newNoticeTitle}
                    onChange={(e) => setNewNoticeTitle(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-hidden"
                  />
                  <textarea
                    rows={2}
                    required
                    placeholder="Announcement details, links, or meeting instructions..."
                    value={newNoticeContent}
                    onChange={(e) => setNewNoticeContent(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-hidden"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={noticeSubmitting}
                      className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-xs"
                    >
                      {noticeSubmitting ? 'Posting...' : 'Broadcast Notice'}
                    </button>
                  </div>
                </form>
              )}

              {announcements.length > 0 ? (
                <div className="space-y-3">
                  {announcements.map((a) => (
                    <div key={a.id} className="p-4 rounded-2xl border border-slate-100 bg-white shadow-xs">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-bold text-xs text-slate-900">{a.title}</span>
                        <span className="text-[10px] text-slate-400">{new Date(a.created_at).toLocaleDateString()}</span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed mb-2">{a.content}</p>
                      <span className="text-[10px] text-slate-400 italic">Posted by {a.author_name}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-slate-400 text-xs">
                  No announcements posted yet.
                </div>
              )}
            </div>
          )}

          {/* TAB 5: JOIN REQUESTS (President/Admin Only) */}
          {activeTab === 'requests' && isManager && (
            <div className="space-y-3">
              <h4 className="font-bold text-xs text-slate-900 uppercase tracking-wider">
                Pending Student Applications ({joinRequests.filter(r => r.status === 'pending').length})
              </h4>
              
              {joinRequests.length > 0 ? (
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden bg-white">
                  {joinRequests.map((req) => (
                    <div key={req.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50 transition-colors">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-bold text-xs text-slate-900">{req.student_name}</span>
                          <span className="text-[10px] text-slate-500">({req.department} - {req.year})</span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            req.status === 'approved' ? 'bg-emerald-100 text-emerald-800' :
                            req.status === 'rejected' ? 'bg-rose-100 text-rose-800' :
                            'bg-amber-100 text-amber-800'
                          }`}>
                            {req.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-700 italic">"{req.reason}"</p>
                        {req.skills && (
                          <div className="text-[11px] text-indigo-600 mt-1">
                            Skills: {req.skills}
                          </div>
                        )}
                      </div>

                      {req.status === 'pending' && (
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => handleProcessJoinRequest(req.id, 'approved')}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold transition-colors"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleProcessJoinRequest(req.id, 'rejected')}
                            className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg text-xs font-semibold transition-colors"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-slate-400 text-xs">
                  No membership applications submitted yet.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sub Modals */}
        <AddMemberModal
          isOpen={isAddMemberOpen}
          onClose={() => setIsAddMemberOpen(false)}
          clubId={clubId}
          clubName={club.name}
          memberToEdit={memberToEdit}
          onSuccess={loadClubData}
        />

        <CreateEventModal
          isOpen={isCreateEventOpen}
          onClose={() => setIsCreateEventOpen(false)}
          defaultClubId={clubId}
          clubs={[club]}
          onSuccess={loadClubData}
        />

        <AttendeesModal
          isOpen={!!selectedEventForAttendees}
          onClose={() => setSelectedEventForAttendees(null)}
          event={selectedEventForAttendees}
        />
      </div>
    </div>
  );
}
