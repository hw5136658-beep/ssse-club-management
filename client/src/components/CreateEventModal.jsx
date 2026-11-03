import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, MapPin, Users, Tag, Image, DollarSign, AlertCircle, Building2, Crown } from 'lucide-react';
import { api } from '../services/api';

export default function CreateEventModal({ 
  isOpen, 
  onClose, 
  defaultClubId, 
  clubs = [], 
  eventToEdit = null, 
  currentUser = null,
  onSuccess 
}) {
  // Determine clubs that this user can organize for
  const isAdmin = currentUser?.role === 'admin';
  const availableClubs = isAdmin
    ? clubs
    : clubs.filter(c => 
        (c.president_id && Number(c.president_id) === Number(currentUser?.id)) || 
        currentUser?.managedClubs?.some(mc => mc.id === c.id) ||
        (c.code && currentUser?.email && c.code.toLowerCase().includes(currentUser.email.split('@')[0].toLowerCase()))
      );

  const finalClubList = (isAdmin || availableClubs.length > 0) ? availableClubs : clubs;

  const [formData, setFormData] = useState({
    club_id: '',
    title: '',
    category: 'Hackathon',
    description: '',
    event_date: '',
    start_time: '10:00 AM',
    end_time: '04:00 PM',
    venue: '',
    banner_image: '',
    max_capacity: 100,
    registration_fee: 0,
    registration_deadline: '',
    contact_email: '',
    contact_phone: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const sampleBanners = [
    { label: 'Tech & Hackathon', url: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=1200&auto=format&fit=crop&q=80' },
    { label: 'Workshop & Code', url: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&auto=format&fit=crop&q=80' },
    { label: 'Robotics & Hardware', url: 'https://images.unsplash.com/photo-1563770660941-20978e870e26?w=1200&auto=format&fit=crop&q=80' },
    { label: 'Music & Cultural', url: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1200&auto=format&fit=crop&q=80' },
    { label: 'Sports & Games', url: 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=1200&auto=format&fit=crop&q=80' },
    { label: 'Startup Pitch & Business', url: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=1200&auto=format&fit=crop&q=80' },
  ];

  useEffect(() => {
    if (!isOpen) return;

    // For a president, ensure the default club is ALWAYS one of their managed clubs!
    const targetPresidentClub = availableClubs.find(c => c.id === parseInt(defaultClubId))?.id
      || availableClubs[0]?.id
      || clubs[0]?.id;

    const initialClubId = eventToEdit 
      ? eventToEdit.club_id 
      : (isAdmin ? (defaultClubId || clubs[0]?.id || '') : targetPresidentClub);

    if (eventToEdit) {
      setFormData({
        club_id: eventToEdit.club_id,
        title: eventToEdit.title || '',
        category: eventToEdit.category || 'Workshop',
        description: eventToEdit.description || '',
        event_date: eventToEdit.event_date || '',
        start_time: eventToEdit.start_time || '10:00 AM',
        end_time: eventToEdit.end_time || '',
        venue: eventToEdit.venue || '',
        banner_image: eventToEdit.banner_image || '',
        max_capacity: eventToEdit.max_capacity || 100,
        registration_fee: eventToEdit.registration_fee || 0,
        registration_deadline: eventToEdit.registration_deadline || '',
        contact_email: eventToEdit.contact_email || '',
        contact_phone: eventToEdit.contact_phone || ''
      });
    } else {
      setFormData({
        club_id: initialClubId,
        title: '',
        category: 'Hackathon',
        description: '',
        event_date: '',
        start_time: '10:00 AM',
        end_time: '04:00 PM',
        venue: '',
        banner_image: sampleBanners[0].url,
        max_capacity: 100,
        registration_fee: 0,
        registration_deadline: '',
        contact_email: currentUser?.email || '',
        contact_phone: currentUser?.phone || ''
      });
    }
    setError('');
  }, [eventToEdit, defaultClubId, isOpen, clubs.length, currentUser?.id]);

  if (!isOpen) return null;

  const categories = [
    'Hackathon',
    'Workshop',
    'Cultural Fest',
    'Competition',
    'Seminar',
    'Sports Tournament',
    'Webinar',
    'Meetup'
  ];

  const selectedClub = finalClubList.find(c => c.id === parseInt(formData.club_id)) || finalClubList[0];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const targetClubId = parseInt(formData.club_id);
    if (!targetClubId || isNaN(targetClubId)) {
      setError('Please select an organizing club for this event.');
      return;
    }

    if (!formData.title.trim()) {
      setError('Event title is required.');
      return;
    }

    if (!formData.event_date || !formData.start_time || !formData.venue.trim()) {
      setError('Event date, start time, and venue are required.');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        ...formData,
        club_id: targetClubId,
        max_capacity: parseInt(formData.max_capacity) || 100,
        registration_fee: parseInt(formData.registration_fee) || 0
      };

      if (eventToEdit) {
        await api.events.update(eventToEdit.id, payload);
      } else {
        await api.events.create(payload);
      }
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save event');
    } finally {
      setLoading(false);
    }
  };

  const isLockedPresidentClub = !isAdmin && finalClubList.length <= 1 && !eventToEdit;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in overflow-y-auto"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100 my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-800 text-white p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center text-white border border-white/20">
              <Calendar size={20} />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">
                {eventToEdit ? 'Edit Event Details' : 'Create New Club Event'}
              </h3>
              <p className="text-xs text-indigo-200">
                {isLockedPresidentClub ? `Publishing on behalf of ${selectedClub?.name}` : 'Set date, venue, category & ticket passes for students'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/10 text-white transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
              <AlertCircle size={16} className="shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {/* Organizing Club & Category Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                <span>Organizing Club *</span>
                {isAdmin && <span className="text-[10px] text-indigo-600 font-semibold">Admin Access (All Clubs)</span>}
              </label>

              {isLockedPresidentClub ? (
                /* Locked club card for president */
                <div className="p-2.5 bg-indigo-50/80 border border-indigo-200 rounded-xl flex items-center gap-2.5">
                  <img 
                    src={selectedClub?.logo || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=150&auto=format&fit=crop&q=80'} 
                    alt={selectedClub?.name}
                    className="w-8 h-8 rounded-lg object-cover ring-1 ring-indigo-200 bg-white"
                  />
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-extrabold uppercase tracking-wide text-indigo-700 block">
                      Your Managed Club
                    </span>
                    <span className="font-bold text-xs text-slate-900 truncate block">
                      {selectedClub?.name}
                    </span>
                  </div>
                  <Crown size={15} className="text-amber-500 shrink-0" />
                </div>
              ) : (
                /* Selectable dropdown for admin or multi-club president */
                <select
                  disabled={!!eventToEdit}
                  value={formData.club_id || ''}
                  onChange={(e) => {
                    const val = e.target.value ? parseInt(e.target.value) : '';
                    setFormData({ ...formData, club_id: val });
                  }}
                  className="w-full px-3 py-2.5 text-xs bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-hidden font-medium text-slate-800 shadow-xs cursor-pointer disabled:bg-slate-100"
                >
                  <option value="" disabled>-- Select Organizing Club --</option>
                  {finalClubList.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.category})
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Event Category *</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3 py-2.5 text-xs bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-hidden font-medium text-slate-800 shadow-xs cursor-pointer"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Event Title *</label>
            <input
              type="text"
              required
              placeholder="e.g. HackCollege 2026: 24hr Campus Hackathon"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-hidden font-medium"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Event Date *</label>
              <input
                type="date"
                required
                value={formData.event_date}
                onChange={(e) => setFormData({ ...formData, event_date: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-hidden font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Start Time *</label>
              <input
                type="text"
                required
                placeholder="10:00 AM"
                value={formData.start_time}
                onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">End Time</label>
              <input
                type="text"
                placeholder="05:00 PM"
                value={formData.end_time}
                onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Campus Venue *</label>
              <input
                type="text"
                required
                placeholder="e.g. Main Auditorium & Computer Science Lab 2"
                value={formData.venue}
                onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-hidden font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Max Capacity (Seats)</label>
              <input
                type="number"
                min="10"
                value={formData.max_capacity}
                onChange={(e) => setFormData({ ...formData, max_capacity: parseInt(e.target.value) || 100 })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-hidden font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Event Description & Agenda</label>
            <textarea
              rows={3}
              placeholder="Provide track details, competition rules, certificates, prizes, and schedule..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
            />
          </div>

          {/* Banner Preset Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Event Banner Poster Image</label>
            <div className="flex flex-wrap gap-2 mb-2">
              {sampleBanners.map((b) => (
                <button
                  type="button"
                  key={b.label}
                  onClick={() => setFormData({ ...formData, banner_image: b.url })}
                  className={`text-[11px] px-2.5 py-1 rounded-lg border transition-all ${
                    formData.banner_image === b.url
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700 font-bold shadow-2xs'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
            <input
              type="url"
              placeholder="Or paste custom image URL"
              value={formData.banner_image}
              onChange={(e) => setFormData({ ...formData, banner_image: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
            />
          </div>

          <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 rounded-xl shadow-md shadow-indigo-600/20 transition-all flex items-center gap-1.5"
            >
              {loading ? 'Publishing Event...' : eventToEdit ? 'Save Changes' : 'Publish Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
