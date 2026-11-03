import React, { useState, useEffect } from 'react';
import { X, Building2, User, MapPin, Calendar, Globe, AlertCircle, Key, Lock, Mail } from 'lucide-react';
import { api } from '../services/api';

export default function AddClubModal({ isOpen, onClose, clubToEdit = null, users = [], onSuccess, isAdmin = false }) {
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    category: 'Technical',
    description: '',
    vision: '',
    logo: '',
    banner: '',
    president_id: '',
    president_name: '',
    president_email: '',
    president_password: 'president123',
    faculty_advisor: '',
    meeting_schedule: '',
    meeting_venue: '',
    social_links: {
      website: '',
      instagram: '',
      github: '',
      linkedin: ''
    },
    status: 'active'
  });

  const [useExistingPresident, setUseExistingPresident] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const sampleBanners = [
    { label: 'Technical & CS', banner: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&auto=format&fit=crop&q=80', logo: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=150&auto=format&fit=crop&q=80' },
    { label: 'Robotics & Hardware', banner: 'https://images.unsplash.com/photo-1563770660941-20978e870e26?w=1200&auto=format&fit=crop&q=80', logo: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=150&auto=format&fit=crop&q=80' },
    { label: 'Cultural & Arts', banner: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1200&auto=format&fit=crop&q=80', logo: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=150&auto=format&fit=crop&q=80' },
    { label: 'Sports & Athletics', banner: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1200&auto=format&fit=crop&q=80', logo: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=150&auto=format&fit=crop&q=80' },
    { label: 'Startup & Incubation', banner: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&auto=format&fit=crop&q=80', logo: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=150&auto=format&fit=crop&q=80' }
  ];

  useEffect(() => {
    if (clubToEdit) {
      setFormData({
        name: clubToEdit.name || '',
        code: clubToEdit.code || '',
        category: clubToEdit.category || 'Technical',
        description: clubToEdit.description || '',
        vision: clubToEdit.vision || '',
        logo: clubToEdit.logo || '',
        banner: clubToEdit.banner || '',
        president_id: clubToEdit.president_id || '',
        president_name: clubToEdit.president_name || '',
        president_email: clubToEdit.president_email || '',
        president_password: '',
        faculty_advisor: clubToEdit.faculty_advisor || '',
        meeting_schedule: clubToEdit.meeting_schedule || '',
        meeting_venue: clubToEdit.meeting_venue || '',
        social_links: typeof clubToEdit.social_links === 'object' ? clubToEdit.social_links : {},
        status: clubToEdit.status || 'active'
      });
      setUseExistingPresident(true);
    } else {
      setFormData({
        name: '',
        code: '',
        category: 'Technical',
        description: '',
        vision: '',
        logo: sampleBanners[0].logo,
        banner: sampleBanners[0].banner,
        president_id: '',
        president_name: '',
        president_email: '',
        president_password: 'president123',
        faculty_advisor: '',
        meeting_schedule: '',
        meeting_venue: '',
        social_links: { website: '', instagram: '', github: '', linkedin: '' },
        status: 'active'
      });
      setUseExistingPresident(false);
    }
  }, [clubToEdit, isOpen, users]);

  if (!isOpen) return null;

  const categories = [
    'Technical',
    'Cultural',
    'Sports',
    'Social & Welfare',
    'Academic',
    'Innovation & E-Cell'
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = {
        ...formData,
        president_id: useExistingPresident && formData.president_id ? parseInt(formData.president_id) : null
      };

      if (!useExistingPresident && (!formData.president_name || !formData.president_email)) {
        setError('Please provide the President Full Name and Login Email/Username for this club.');
        setLoading(false);
        return;
      }

      if (clubToEdit) {
        await api.clubs.update(clubToEdit.id, payload);
      } else {
        await api.clubs.create(payload);
      }
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save club');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in overflow-y-auto"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100 my-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-gradient-to-r from-indigo-700 to-indigo-900 text-white p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white p-0.5 flex items-center justify-center text-white border border-white/20 shrink-0">
              <img src="/college-logo.png" alt="Logo" className="w-full h-full object-contain" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">
                {clubToEdit ? 'Edit Club Profile & Details' : 'Register New College Club'}
              </h3>
              <p className="text-xs text-indigo-200">
                {clubToEdit ? 'Update club leadership, schedule & info' : 'Add official club and configure dedicated login credentials'}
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Club Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. CodeCraft - Computer Science Club"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-hidden font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Short Code *</label>
              <input
                type="text"
                required
                disabled={!!clubToEdit}
                placeholder="CODE_CRAFT"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-hidden disabled:bg-slate-50 uppercase font-mono font-bold"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Domain / Category *</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-hidden font-medium"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {isAdmin && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Club Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-hidden font-medium"
                >
                  <option value="active">Active (Visible)</option>
                  <option value="inactive">Inactive / Archived</option>
                </select>
              </div>
            )}
          </div>

          {/* Dedicated Club President & Login Credentials Section */}
          {isAdmin && !clubToEdit && (
            <div className="p-4 bg-indigo-50/70 border border-indigo-200 rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-indigo-900 flex items-center gap-1.5">
                  <Key size={14} className="text-indigo-600" />
                  Dedicated Club Login & President Account
                </span>
                <button
                  type="button"
                  onClick={() => setUseExistingPresident(!useExistingPresident)}
                  className="text-[11px] text-indigo-600 hover:text-indigo-800 font-semibold underline"
                >
                  {useExistingPresident ? 'Create New Login Instead' : 'Or Pick Existing User'}
                </button>
              </div>

              {useExistingPresident ? (
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Select Existing User</label>
                  <select
                    value={formData.president_id}
                    onChange={(e) => setFormData({ ...formData, president_id: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-white border border-indigo-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-hidden font-medium"
                  >
                    <option value="">-- Select Student / Lead --</option>
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.email} - {u.role.toUpperCase()})
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">President Full Name *</label>
                    <input
                      type="text"
                      placeholder="e.g. Karan Kapoor"
                      value={formData.president_name}
                      onChange={(e) => setFormData({ ...formData, president_name: e.target.value })}
                      className="w-full px-3 py-1.5 text-xs bg-white border border-indigo-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-hidden font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">Club Login Email *</label>
                    <input
                      type="email"
                      placeholder="clubname@college.edu"
                      value={formData.president_email}
                      onChange={(e) => setFormData({ ...formData, president_email: e.target.value })}
                      className="w-full px-3 py-1.5 text-xs bg-white border border-indigo-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-hidden font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">Login Password *</label>
                    <input
                      type="text"
                      placeholder="password123"
                      value={formData.president_password}
                      onChange={(e) => setFormData({ ...formData, president_password: e.target.value })}
                      className="w-full px-3 py-1.5 text-xs bg-white border border-indigo-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-hidden font-medium"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Club Description *</label>
            <textarea
              rows={3}
              required
              placeholder="What does the club do? Focus areas, annual projects, member benefits..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-hidden font-medium"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Faculty Advisor / Mentor</label>
              <input
                type="text"
                placeholder="e.g. Prof. S. K. Nair"
                value={formData.faculty_advisor}
                onChange={(e) => setFormData({ ...formData, faculty_advisor: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-hidden font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Meeting Venue</label>
              <input
                type="text"
                placeholder="e.g. Turing Lab, CS Block 3rd Floor"
                value={formData.meeting_venue}
                onChange={(e) => setFormData({ ...formData, meeting_venue: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-hidden font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Meeting Schedule</label>
              <input
                type="text"
                placeholder="e.g. Every Wednesday at 5:00 PM"
                value={formData.meeting_schedule}
                onChange={(e) => setFormData({ ...formData, meeting_schedule: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-hidden font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Club Vision Statement</label>
              <input
                type="text"
                placeholder="e.g. To foster tech innovation across campus"
                value={formData.vision}
                onChange={(e) => setFormData({ ...formData, vision: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-hidden font-medium"
              />
            </div>
          </div>

          {/* Quick Preset Theme / Visuals */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Preset Theme Media</label>
            <div className="flex flex-wrap gap-2 mb-2">
              {sampleBanners.map((sb) => (
                <button
                  type="button"
                  key={sb.label}
                  onClick={() => setFormData({ ...formData, banner: sb.banner, logo: sb.logo })}
                  className="px-2.5 py-1 text-[11px] font-semibold rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700"
                >
                  {sb.label}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="url"
                placeholder="Logo URL"
                value={formData.logo}
                onChange={(e) => setFormData({ ...formData, logo: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
              />
              <input
                type="url"
                placeholder="Banner Image URL"
                value={formData.banner}
                onChange={(e) => setFormData({ ...formData, banner: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
              />
            </div>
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
              className="px-5 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 rounded-xl shadow-md shadow-indigo-600/20 transition-all"
            >
              {loading ? 'Saving...' : clubToEdit ? 'Save Changes' : 'Create Club & Login'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
