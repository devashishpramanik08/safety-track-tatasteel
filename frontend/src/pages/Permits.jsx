/**
 * Permits — Feature 1: Permit to Work (PTW) Module
 * Demo page for permit request and approval workflow.
 * Both employees and admins can access this page.
 * Employees: request permits, view their own.
 * Admins: view all permits, approve or reject pending ones.
 *
 * ⚠️ DEMO MODULE — simulated workflow for prototype purposes
 */
import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { StatusBadge } from '../components/StatusBadge';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import {
  FlameKindling, Zap, HardHat, ArrowUpFromLine,
  Plus, X, CheckCircle2, XCircle, Clock, Shield,
  ChevronRight, AlertTriangle, Beaker
} from 'lucide-react';

const DEPARTMENTS = [
  'Blast Furnace', 'Steel Melting Shop', 'Hot Strip Mill', 'Cold Rolling Mill',
  'Coke Oven', 'Sinter Plant', 'Wire Rod Mill', 'Utilities',
  'Maintenance', 'Safety & Health', 'HR & Admin', 'IT',
];

const PERMIT_TYPE_META = {
  'Hot Work':           { icon: FlameKindling, color: '#EF4444', bg: 'rgba(239,68,68,0.15)',  label: 'Hot Work' },
  'Confined Space':     { icon: Beaker,        color: '#8B5CF6', bg: 'rgba(139,92,246,0.15)', label: 'Confined Space' },
  'Electrical':         { icon: Zap,           color: '#F59E0B', bg: 'rgba(245,158,11,0.15)', label: 'Electrical' },
  'Working at Height':  { icon: ArrowUpFromLine, color: '#3B82F6', bg: 'rgba(59,130,246,0.15)', label: 'Working at Height' },
};

const STATUS_META = {
  'Pending':  { color: '#F59E0B', bg: 'rgba(245,158,11,0.15)',  icon: Clock },
  'Approved': { color: '#4ADE80', bg: 'rgba(74,222,128,0.12)',  icon: CheckCircle2 },
  'Rejected': { color: '#F87171', bg: 'rgba(248,113,113,0.15)', icon: XCircle },
  'Expired':  { color: '#64748B', bg: 'rgba(100,116,139,0.12)', icon: Clock },
};

const DEFAULT_PRECAUTIONS = {
  'Hot Work':          ['Ensure fire extinguisher nearby', 'Clear combustible materials', 'Hot work supervisor present'],
  'Confined Space':    ['Test atmosphere before entry', 'Rescue team on standby', 'Continuous ventilation required'],
  'Electrical':        ['Isolate and lock out power', 'Test for dead circuit', 'Use insulated tools only'],
  'Working at Height': ['Wear full-body harness', 'Inspect scaffolding before use', 'Establish exclusion zone below'],
};

export default function Permits() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const isAdmin = user?.role === 'admin';

  const [permits, setPermits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [rejectModal, setRejectModal] = useState(null); // permit id being rejected
  const [rejectReason, setRejectReason] = useState('');

  const [form, setForm] = useState({
    permitType: 'Hot Work',
    department: '',
    validFrom: '',
    validTo: '',
    workDescription: '',
    precautions: DEFAULT_PRECAUTIONS['Hot Work'],
  });

  const fetchPermits = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/permits');
      setPermits(data.permits);
    } catch {
      toast.error('Failed to load permits');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchPermits(); }, [fetchPermits]);

  const handleTypeChange = (type) => {
    setForm((prev) => ({
      ...prev,
      permitType: type,
      precautions: DEFAULT_PRECAUTIONS[type] || [],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.department) return toast.error('Please select a department');
    if (!form.validFrom || !form.validTo) return toast.error('Please set valid dates');
    if (new Date(form.validTo) <= new Date(form.validFrom)) {
      return toast.error('Valid To must be after Valid From');
    }

    try {
      setSubmitting(true);
      await api.post('/permits', form);
      toast.success('Permit request submitted!');
      setShowForm(false);
      fetchPermits();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleApprove = async (id) => {
    try {
      await api.patch(`/permits/${id}/approve`);
      toast.success('Permit approved');
      fetchPermits();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Approval failed');
    }
  };

  const handleReject = async () => {
    try {
      await api.patch(`/permits/${rejectModal}/reject`, { rejectionReason: rejectReason });
      toast.success('Permit rejected');
      setRejectModal(null);
      setRejectReason('');
      fetchPermits();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Rejection failed');
    }
  };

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
          <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">{children}</main>
        </div>
      );

  const content = (
    <>
      {/* Page Header */}
      <div className={`${isAdmin ? 'page-header sticky top-0 z-20 bg-[#161E2E]/90 backdrop-blur border-b border-white/10 px-6 py-4' : 'mb-8'} flex items-center justify-between`}>
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl font-bold text-white font-rajdhani tracking-wide">
              {t('permit.title').toUpperCase()}
            </h1>
            <span className="text-[9px] font-bold px-2 py-1 rounded-full uppercase tracking-wider"
              style={{ background: 'rgba(245,158,11,0.15)', color: '#F59E0B', border: '1px solid rgba(245,158,11,0.3)' }}>
              {t('permit.demoLabel')}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">ISO 45001 — Work Authorization System (Prototype)</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="btn btn-primary btn-sm"
        >
          <Plus size={14} />
          {t('permit.requestNew')}
        </button>
      </div>

      <div className={isAdmin ? 'p-6 space-y-6 flex-1' : 'space-y-6'}>
        {/* Permit type legend cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {Object.entries(PERMIT_TYPE_META).map(([type, meta]) => {
            const Icon = meta.icon;
            const count = permits.filter(p => p.permitType === type).length;
            return (
              <motion.div key={type} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                className="rounded-xl p-3 border text-center"
                style={{ background: meta.bg, border: `1px solid ${meta.color}30` }}>
                <Icon size={20} className="mx-auto mb-1.5" style={{ color: meta.color }} />
                <p className="text-[11px] font-bold text-white">{meta.label}</p>
                <p className="text-xs font-mono" style={{ color: meta.color }}>{count} permits</p>
              </motion.div>
            );
          })}
        </div>

        {/* Permits list */}
        <div className="card overflow-hidden bg-[#161E2E] border border-white/10">
          <div className="px-6 py-4 border-b border-white/10 flex items-center gap-2">
            <Shield size={16} className="text-blue-400" />
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              {isAdmin ? 'All Permit Requests' : 'My Permit Requests'}
            </h2>
            <span className="ml-auto text-xs text-slate-500 font-mono">{permits.length} total</span>
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-40">
              <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : permits.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-slate-500">
              <Shield size={32} className="mb-2 opacity-30" />
              <p className="text-sm">No permits found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Permit Type</th>
                    {isAdmin && <th>Requested By</th>}
                    <th>Department</th>
                    <th>Valid Period</th>
                    <th>Status</th>
                    {isAdmin && <th className="text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {permits.map((permit) => {
                    const meta = PERMIT_TYPE_META[permit.permitType] || {};
                    const Icon = meta.icon || Shield;
                    const statusMeta = STATUS_META[permit.status] || {};
                    const StatusIcon = statusMeta.icon || Clock;
                    return (
                      <tr key={permit._id}>
                        <td>
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-lg flex items-center justify-center"
                              style={{ background: meta.bg }}>
                              <Icon size={14} style={{ color: meta.color }} />
                            </div>
                            <span className="font-semibold text-white text-sm">{permit.permitType}</span>
                          </div>
                        </td>
                        {isAdmin && (
                          <td>
                            <p className="text-sm text-slate-200">{permit.requestedBy?.name}</p>
                            <p className="text-xs text-slate-500">{permit.requestedBy?.employeeId || permit.requestedBy?.email}</p>
                          </td>
                        )}
                        <td className="text-sm text-slate-300">{permit.department}</td>
                        <td>
                          <p className="text-xs text-slate-300 font-mono">
                            {format(new Date(permit.validFrom), 'dd MMM yyyy')}
                          </p>
                          <p className="text-xs text-slate-500 font-mono">
                            → {format(new Date(permit.validTo), 'dd MMM yyyy')}
                          </p>
                        </td>
                        <td>
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider"
                            style={{ background: statusMeta.bg, color: statusMeta.color, border: `1px solid ${statusMeta.color}40` }}>
                            <StatusIcon size={10} />
                            {t(`permit.status.${permit.status}`)}
                          </span>
                        </td>
                        {isAdmin && (
                          <td className="text-right">
                            {permit.status === 'Pending' && (
                              <div className="flex justify-end gap-2">
                                <button onClick={() => handleApprove(permit._id)}
                                  className="text-xs px-2.5 py-1.5 rounded-lg font-semibold transition-all"
                                  style={{ background: 'rgba(74,222,128,0.15)', color: '#4ADE80', border: '1px solid rgba(74,222,128,0.3)' }}>
                                  ✓ {t('common.approve')}
                                </button>
                                <button onClick={() => { setRejectModal(permit._id); setRejectReason(''); }}
                                  className="text-xs px-2.5 py-1.5 rounded-lg font-semibold transition-all"
                                  style={{ background: 'rgba(248,113,113,0.15)', color: '#F87171', border: '1px solid rgba(248,113,113,0.3)' }}>
                                  ✗ {t('common.reject')}
                                </button>
                              </div>
                            )}
                            {permit.status !== 'Pending' && (
                              <span className="text-xs text-slate-500">
                                {permit.approvedBy ? `By: ${permit.approvedBy.name}` : '—'}
                              </span>
                            )}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Request Permit Modal */}
      <AnimatePresence>
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(4px)' }}>
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-xl rounded-2xl overflow-hidden"
              style={{ background: '#161E2E', border: '1px solid rgba(255,255,255,0.1)' }}>
              <div className="h-1" style={{ backgroundImage: 'repeating-linear-gradient(135deg, #F6C343 0 10px, #091322 10px 20px)' }} />
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
                <h3 className="text-base font-bold text-white font-rajdhani tracking-wide">REQUEST NEW PERMIT</h3>
                <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-white"><X size={18} /></button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto scroll-area">
                {/* Permit type selector */}
                <div>
                  <label className="form-label text-xs mb-2 block">{t('permit.title')} Type</label>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(PERMIT_TYPE_META).map(([type, meta]) => {
                      const Icon = meta.icon;
                      return (
                        <button key={type} type="button" onClick={() => handleTypeChange(type)}
                          className="p-3 rounded-xl border flex items-center gap-2 transition-all text-left"
                          style={{
                            background: form.permitType === type ? meta.bg : 'rgba(13,21,38,0.6)',
                            border: `1px solid ${form.permitType === type ? meta.color + '60' : 'rgba(255,255,255,0.08)'}`,
                          }}>
                          <Icon size={16} style={{ color: meta.color }} />
                          <span className="text-xs font-semibold text-white">{meta.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="form-label text-xs">{t('common.department')}</label>
                  <select value={form.department} onChange={(e) => setForm(p => ({ ...p, department: e.target.value }))}
                    className="form-input text-sm">
                    <option value="">Select Department</option>
                    {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="form-label text-xs">{t('permit.validFrom')}</label>
                    <input type="datetime-local" value={form.validFrom}
                      onChange={(e) => setForm(p => ({ ...p, validFrom: e.target.value }))}
                      className="form-input text-sm" />
                  </div>
                  <div>
                    <label className="form-label text-xs">{t('permit.validTo')}</label>
                    <input type="datetime-local" value={form.validTo}
                      onChange={(e) => setForm(p => ({ ...p, validTo: e.target.value }))}
                      className="form-input text-sm" />
                  </div>
                </div>

                <div>
                  <label className="form-label text-xs">{t('permit.workDescription')}</label>
                  <textarea rows={3} value={form.workDescription}
                    onChange={(e) => setForm(p => ({ ...p, workDescription: e.target.value }))}
                    className="form-input resize-none text-sm"
                    placeholder="Describe the work to be performed..." />
                </div>

                <div>
                  <label className="form-label text-xs mb-2 block">{t('permit.precautions')}</label>
                  <div className="space-y-1.5">
                    {form.precautions.map((prec, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs text-slate-300 px-3 py-2 rounded-lg"
                        style={{ background: 'rgba(37,99,235,0.1)', border: '1px solid rgba(37,99,235,0.2)' }}>
                        <CheckCircle2 size={12} className="text-blue-400 shrink-0" />
                        {prec}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowForm(false)} className="btn btn-secondary flex-1">
                    {t('common.cancel')}
                  </button>
                  <button type="submit" disabled={submitting} className="btn btn-primary flex-1">
                    {submitting ? 'Submitting...' : 'Submit Permit Request'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Reject reason modal */}
      <AnimatePresence>
        {rejectModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.8)' }}>
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-sm rounded-2xl p-6"
              style={{ background: '#161E2E', border: '1px solid rgba(248,113,113,0.3)' }}>
              <h3 className="text-base font-bold text-white mb-3">Reject Permit</h3>
              <textarea rows={3} value={rejectReason} onChange={(e) => setRejectReason(e.target.value)}
                className="form-input resize-none text-sm w-full mb-4"
                placeholder="Reason for rejection (optional)..." />
              <div className="flex gap-3">
                <button onClick={() => setRejectModal(null)} className="btn btn-secondary flex-1 text-sm">
                  {t('common.cancel')}
                </button>
                <button onClick={handleReject}
                  className="flex-1 btn text-sm"
                  style={{ background: 'rgba(248,113,113,0.2)', color: '#F87171', border: '1px solid rgba(248,113,113,0.4)' }}>
                  Confirm Reject
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );

  return <Wrapper>{content}</Wrapper>;
}
