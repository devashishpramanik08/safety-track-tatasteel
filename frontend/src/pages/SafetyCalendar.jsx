/**
 * SafetyCalendar — Feature 6: Safety Calendar
 * Displays month-view calendar with fire drills, audits, toolbox talks, and training events.
 * Admin can create/edit/delete events; employees have read-only view.
 */
import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import api from '../api/axios';
import toast from 'react-hot-toast';
import {
  format, startOfMonth, endOfMonth, startOfWeek, endOfWeek,
  eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths
} from 'date-fns';
import {
  Calendar as CalendarIcon, Flame, FileSearch, MessageSquare, GraduationCap,
  Plus, X, Trash2, Edit2, ChevronLeft, ChevronRight, Clock, Building2
} from 'lucide-react';

const DEPARTMENTS = [
  'All Departments', 'Blast Furnace', 'Steel Melting Shop', 'Hot Strip Mill',
  'Cold Rolling Mill', 'Coke Oven', 'Sinter Plant', 'Wire Rod Mill',
  'Utilities', 'Maintenance', 'Safety & Health', 'HR & Admin', 'IT',
];

const EVENT_TYPE_META = {
  'Fire Drill':    { icon: Flame,          color: '#EF4444', bg: 'rgba(239,68,68,0.15)',  border: 'rgba(239,68,68,0.3)' },
  'Audit':         { icon: FileSearch,     color: '#3B82F6', bg: 'rgba(59,130,246,0.15)',  border: 'rgba(59,130,246,0.3)' },
  'Toolbox Talk':  { icon: MessageSquare,  color: '#10B981', bg: 'rgba(16,185,129,0.15)', border: 'rgba(16,185,129,0.3)' },
  'Training':      { icon: GraduationCap,  color: '#8B5CF6', bg: 'rgba(139,92,246,0.15)', border: 'rgba(139,92,246,0.3)' },
};

export default function SafetyCalendar() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const isAdmin = user?.role === 'admin';

  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState(new Date());
  const [showModal, setShowModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    title: '',
    type: 'Toolbox Talk',
    department: 'All Departments',
    date: format(new Date(), 'yyyy-MM-dd'),
    description: '',
  });

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const month = currentDate.getMonth() + 1;
      const year = currentDate.getFullYear();
      const { data } = await api.get(`/safety-events?month=${month}&year=${year}`);
      setEvents(data.events || []);
    } catch {
      toast.error('Failed to load safety events');
    } finally {
      setLoading(false);
    }
  }, [currentDate]);

  useEffect(() => { fetchEvents(); }, [fetchEvents]);

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const daysGrid = eachDayOfInterval({ start: startDate, end: endDate });

  const openAddModal = (date = new Date()) => {
    setEditingEvent(null);
    setForm({
      title: '',
      type: 'Toolbox Talk',
      department: 'All Departments',
      date: format(date, 'yyyy-MM-dd'),
      description: '',
    });
    setShowModal(true);
  };

  const openEditModal = (ev) => {
    setEditingEvent(ev);
    setForm({
      title: ev.title,
      type: ev.type,
      department: ev.department,
      date: format(new Date(ev.date), 'yyyy-MM-dd'),
      description: ev.description || '',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return toast.error('Event title is required');

    try {
      setSubmitting(true);
      if (editingEvent) {
        await api.patch(`/safety-events/${editingEvent._id}`, form);
        toast.success('Event updated!');
      } else {
        await api.post('/safety-events', form);
        toast.success('Safety event created!');
      }
      setShowModal(false);
      fetchEvents();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to save event');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this event?')) return;
    try {
      await api.delete(`/safety-events/${id}`);
      toast.success('Event deleted');
      fetchEvents();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Delete failed');
    }
  };

  const selectedDayEvents = events.filter((ev) => isSameDay(new Date(ev.date), selectedDay));

  const Wrapper = isAdmin
    ? ({ children }) => (
        <div className="flex bg-[#0B1120] min-h-screen text-slate-100">
          <Sidebar />
          <div className="main-with-sidebar flex-1 flex flex-col min-w-0">{children}</div>
        </div>
      )
    : ({ children }) => (
        <div className="min-h-screen bg-[#0B1120] text-slate-100">
          <Navbar />
          <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">{children}</main>
        </div>
      );

  return (
    <Wrapper>
      {/* Header */}
      <div className={`${isAdmin ? 'page-header sticky top-0 z-20 bg-[#161E2E]/90 backdrop-blur border-b border-white/10 px-6 py-4' : 'mb-8'} flex items-center justify-between`}>
        <div>
          <div className="flex items-center gap-2">
            <CalendarIcon size={20} className="text-blue-400" />
            <h1 className="text-xl font-bold text-white font-rajdhani tracking-wide">
              {t('calendar.title').toUpperCase()}
            </h1>
            <span className="badge badge-iso text-[9px]">ISO 45001</span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">EHS Drills, Audits & Training Schedule</p>
        </div>

        {isAdmin && (
          <button onClick={() => openAddModal(selectedDay)} className="btn btn-primary btn-sm">
            <Plus size={14} />
            {t('calendar.addEvent')}
          </button>
        )}
      </div>

      <div className={isAdmin ? 'p-6 space-y-6 flex-1' : 'space-y-6'}>
        {/* Legend */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {Object.entries(EVENT_TYPE_META).map(([type, meta]) => {
            const Icon = meta.icon;
            const count = events.filter(e => e.type === type).length;
            return (
              <div key={type} className="rounded-xl p-3 border flex items-center gap-3"
                style={{ background: meta.bg, border: `1px solid ${meta.border}` }}>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                  style={{ background: `${meta.color}25` }}>
                  <Icon size={16} style={{ color: meta.color }} />
                </div>
                <div>
                  <p className="text-xs font-bold text-white leading-tight">{t(`calendar.eventTypes.${type}`)}</p>
                  <p className="text-[10px] text-slate-400">{count} scheduled</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Main Grid: Calendar + Day Drawer */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Month Calendar Grid */}
          <div className="lg:col-span-2 card p-5 bg-[#161E2E] border border-white/10">
            {/* Month Header controls */}
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-white font-mono">
                {format(currentDate, 'MMMM yyyy')}
              </h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentDate(subMonths(currentDate, 1))}
                  className="btn btn-secondary btn-sm p-1.5"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  onClick={() => setCurrentDate(new Date())}
                  className="btn btn-secondary btn-sm text-xs px-2.5"
                >
                  {t('calendar.today')}
                </button>
                <button
                  onClick={() => setCurrentDate(addMonths(currentDate, 1))}
                  className="btn btn-secondary btn-sm p-1.5"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

            {/* Days of week header */}
            <div className="grid grid-cols-7 gap-1 mb-2 text-center text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => (
                <div key={d} className="py-1">{d}</div>
              ))}
            </div>

            {/* Days Grid */}
            <div className="grid grid-cols-7 gap-1">
              {daysGrid.map((day) => {
                const isCurrentMonth = isSameMonth(day, monthStart);
                const isToday = isSameDay(day, new Date());
                const isSelected = isSameDay(day, selectedDay);
                const dayEvents = events.filter((ev) => isSameDay(new Date(ev.date), day));

                return (
                  <div
                    key={day.toISOString()}
                    onClick={() => setSelectedDay(day)}
                    className={`min-h-[76px] p-1.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                      !isCurrentMonth ? 'opacity-30 bg-transparent border-transparent' : 'bg-[#0D1526]'
                    }`}
                    style={{
                      borderColor: isSelected ? '#3B82F6' : isToday ? 'rgba(74,222,128,0.4)' : 'rgba(255,255,255,0.05)',
                      boxShadow: isSelected ? '0 0 12px rgba(59,130,246,0.3)' : 'none',
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-mono font-bold ${
                        isToday ? 'w-5 h-5 rounded-full bg-green-500 text-black flex items-center justify-center text-[11px]' : isSelected ? 'text-blue-400' : 'text-slate-300'
                      }`}>
                        {format(day, 'd')}
                      </span>
                    </div>

                    {/* Colored dots for events */}
                    <div className="space-y-1 mt-1">
                      {dayEvents.slice(0, 2).map((ev) => {
                        const meta = EVENT_TYPE_META[ev.type] || {};
                        return (
                          <div
                            key={ev._id}
                            className="text-[9px] px-1.5 py-0.5 rounded truncate font-medium flex items-center gap-1"
                            style={{ background: meta.bg, color: meta.color, border: `1px solid ${meta.border}` }}
                          >
                            <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: meta.color }} />
                            <span className="truncate">{ev.title}</span>
                          </div>
                        );
                      })}
                      {dayEvents.length > 2 && (
                        <p className="text-[9px] text-slate-500 font-mono pl-1">
                          +{dayEvents.length - 2} more
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Selected Day Agenda Drawer */}
          <div className="card p-5 bg-[#161E2E] border border-white/10 flex flex-col">
            <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
              <div>
                <p className="text-xs text-slate-400 font-mono">SELECTED DATE</p>
                <h3 className="text-base font-bold text-white font-rajdhani">
                  {format(selectedDay, 'EEEE, dd MMMM yyyy')}
                </h3>
              </div>
              {isAdmin && (
                <button onClick={() => openAddModal(selectedDay)} className="btn btn-secondary btn-sm">
                  <Plus size={14} /> Add
                </button>
              )}
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto max-h-[420px]">
              {selectedDayEvents.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-slate-500 text-center">
                  <CalendarIcon size={32} className="mb-2 opacity-30" />
                  <p className="text-xs">No safety events scheduled for this day.</p>
                </div>
              ) : (
                selectedDayEvents.map((ev) => {
                  const meta = EVENT_TYPE_META[ev.type] || {};
                  const Icon = meta.icon || CalendarIcon;
                  return (
                    <div
                      key={ev._id}
                      className="p-3.5 rounded-xl border transition-all"
                      style={{ background: meta.bg, border: `1px solid ${meta.border}` }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                            style={{ background: `${meta.color}25` }}>
                            <Icon size={14} style={{ color: meta.color }} />
                          </div>
                          <div>
                            <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded"
                              style={{ color: meta.color, background: `${meta.color}20` }}>
                              {ev.type}
                            </span>
                            <h4 className="text-sm font-bold text-white mt-1 leading-tight">{ev.title}</h4>
                          </div>
                        </div>

                        {isAdmin && (
                          <div className="flex gap-1">
                            <button onClick={() => openEditModal(ev)} className="p-1 text-slate-400 hover:text-white">
                              <Edit2 size={12} />
                            </button>
                            <button onClick={() => handleDelete(ev._id)} className="p-1 text-slate-400 hover:text-red-400">
                              <Trash2 size={12} />
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-400 border-t border-white/5 pt-2">
                        <span className="flex items-center gap-1">
                          <Building2 size={11} className="text-slate-500" />
                          {ev.department}
                        </span>
                        {ev.description && (
                          <span className="truncate max-w-[150px]">{ev.description}</span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal: Add/Edit Event */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(4px)' }}>
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md rounded-2xl overflow-hidden"
              style={{ background: '#161E2E', border: '1px solid rgba(255,255,255,0.1)' }}>
              <div className="h-1 bg-blue-600" />
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
                <h3 className="text-base font-bold text-white font-rajdhani">
                  {editingEvent ? 'EDIT SAFETY EVENT' : 'SCHEDULE SAFETY EVENT'}
                </h3>
                <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white"><X size={18} /></button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div>
                  <label className="form-label text-xs">Event Title *</label>
                  <input type="text" value={form.title} onChange={(e) => setForm(p => ({ ...p, title: e.target.value }))}
                    className="form-input text-sm" placeholder="e.g. Q3 Plant-wide Fire Drill" />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="form-label text-xs">Event Type *</label>
                    <select value={form.type} onChange={(e) => setForm(p => ({ ...p, type: e.target.value }))}
                      className="form-input text-sm">
                      {Object.keys(EVENT_TYPE_META).map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="form-label text-xs">Department *</label>
                    <select value={form.department} onChange={(e) => setForm(p => ({ ...p, department: e.target.value }))}
                      className="form-input text-sm">
                      {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="form-label text-xs">Scheduled Date *</label>
                  <input type="date" value={form.date} onChange={(e) => setForm(p => ({ ...p, date: e.target.value }))}
                    className="form-input text-sm" />
                </div>

                <div>
                  <label className="form-label text-xs">Description</label>
                  <textarea rows={3} value={form.description} onChange={(e) => setForm(p => ({ ...p, description: e.target.value }))}
                    className="form-input resize-none text-sm" placeholder="Location, organizer, mandatory safety gear..." />
                </div>

                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary flex-1">
                    {t('common.cancel')}
                  </button>
                  <button type="submit" disabled={submitting} className="btn btn-primary flex-1">
                    {submitting ? 'Saving...' : editingEvent ? 'Update Event' : 'Schedule Event'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </Wrapper>
  );
}
