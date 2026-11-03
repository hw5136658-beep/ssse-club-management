import React, { useState, useEffect } from 'react';
import { X, Users, Search, Download, CheckCircle, Clock, UserCheck, AlertCircle } from 'lucide-react';
import { api } from '../services/api';

export default function AttendeesModal({ isOpen, onClose, event }) {
  const [attendees, setAttendees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    if (isOpen && event) {
      fetchAttendees();
    }
  }, [isOpen, event]);

  const fetchAttendees = async () => {
    setLoading(true);
    try {
      const data = await api.events.getAttendees(event.id);
      setAttendees(data.attendees || []);
    } catch (err) {
      console.error('Failed to fetch attendees:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !event) return null;

  const handleToggleCheckIn = async (reg) => {
    const newStatus = reg.attendance_status === 'attended' ? 'registered' : 'attended';
    setUpdatingId(reg.id);
    try {
      await api.events.checkInAttendee(event.id, reg.id, newStatus);
      setAttendees(prev => prev.map(a => a.id === reg.id ? { ...a, attendance_status: newStatus } : a));
    } catch (err) {
      alert('Failed to update attendance status');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleExportCSV = () => {
    if (attendees.length === 0) return;

    const headers = ['Ticket Code', 'Student Name', 'Email', 'Roll No', 'Department', 'Year', 'Phone', 'Attendance Status', 'Registration Date'];
    const rows = attendees.map(a => [
      `"${a.ticket_code}"`,
      `"${a.student_name}"`,
      `"${a.student_email}"`,
      `"${a.roll_no}"`,
      `"${a.department}"`,
      `"${a.year}"`,
      `"${a.phone || ''}"`,
      `"${a.attendance_status}"`,
      `"${a.registered_at}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${event.title.replace(/[^a-zA-Z0-9]/g, '_')}_Attendees.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredAttendees = attendees.filter(a => {
    const matchesSearch = 
      a.student_name.toLowerCase().includes(search.toLowerCase()) ||
      a.student_email.toLowerCase().includes(search.toLowerCase()) ||
      a.roll_no.toLowerCase().includes(search.toLowerCase()) ||
      a.ticket_code.toLowerCase().includes(search.toLowerCase());

    const matchesFilter = filter === 'All' || a.attendance_status === filter;
    return matchesSearch && matchesFilter;
  });

  const attendedCount = attendees.filter(a => a.attendance_status === 'attended').length;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100 flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-slate-900 text-white p-6 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-[11px] font-semibold border border-indigo-400/30">
                Attendee & Check-In Roster
              </span>
              <span className="text-slate-400 text-xs">• {event.event_date}</span>
            </div>
            <h3 className="text-lg font-bold text-white tracking-tight">{event.title}</h3>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleExportCSV}
              disabled={attendees.length === 0}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/20 disabled:opacity-50 text-white text-xs font-semibold rounded-xl transition-colors"
            >
              <Download size={14} /> Export CSV
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Stats & Search Bar */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-slate-500 font-medium">Total Registered:</span>
              <span className="font-bold text-slate-900 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                {attendees.length} / {event.max_capacity}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-500 font-medium">Checked In / Attended:</span>
              <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                {attendedCount}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search name, roll, ticket..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-hidden w-56"
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
            >
              <option value="All">All Status</option>
              <option value="registered">Registered Only</option>
              <option value="attended">Attended Only</option>
            </select>
          </div>
        </div>

        {/* Attendees Table */}
        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="text-center py-12 text-slate-400 text-xs">Loading attendee list...</div>
          ) : filteredAttendees.length === 0 ? (
            <div className="text-center py-12">
              <Users size={32} className="mx-auto text-slate-300 mb-2" />
              <p className="text-xs text-slate-500">No attendees match your current filters</p>
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-600 uppercase font-semibold text-[10px] tracking-wider rounded-lg">
                <tr>
                  <th className="py-2.5 px-3">Student Name</th>
                  <th className="py-2.5 px-3">Roll No & Dept</th>
                  <th className="py-2.5 px-3">Ticket Pass Code</th>
                  <th className="py-2.5 px-3">Registered On</th>
                  <th className="py-2.5 px-3">Attendance</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAttendees.map((reg) => (
                  <tr key={reg.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-2.5 px-3 font-semibold text-slate-900">
                      <div>{reg.student_name}</div>
                      <div className="text-[10px] font-normal text-slate-400">{reg.student_email}</div>
                    </td>
                    <td className="py-2.5 px-3 text-slate-600">
                      <span className="font-medium text-slate-800">{reg.roll_no}</span>
                      <div className="text-[10px] text-slate-400">{reg.department} ({reg.year})</div>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="font-mono text-[11px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                        {reg.ticket_code}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-500 text-[11px]">
                      {new Date(reg.registered_at).toLocaleDateString()}
                    </td>
                    <td className="py-2.5 px-3">
                      {reg.attendance_status === 'attended' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          <CheckCircle size={11} /> Attended
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                          <Clock size={11} /> Registered
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        onClick={() => handleToggleCheckIn(reg)}
                        disabled={updatingId === reg.id}
                        className={`px-3 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                          reg.attendance_status === 'attended'
                            ? 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                            : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                        }`}
                      >
                        {reg.attendance_status === 'attended' ? 'Mark Absent' : '✓ Check In'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
