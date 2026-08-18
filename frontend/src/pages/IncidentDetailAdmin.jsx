/**
 * IncidentDetailAdmin — Dark Industrial Admin Incident Investigation & Status Management
 * Displays complete incident record, reported evidence, timeline, and interactive update form.
 * Preserves PATCH /api/incidents/:id status and adminRemarks update endpoint 100%.
 */
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { StatusBadge, SeverityBadge } from '../components/StatusBadge';
import IncidentTimeline from '../components/IncidentTimeline';
import EmergencyButton from '../components/EmergencyButton';
import api from '../api/axios';
import { getPhotoUrl } from '../utils/image';
import {
  ArrowLeft, MapPin, Building2, Calendar, User,
  CheckCircle2, MessageSquare, Image as ImageIcon, Save,
  Shield, AlertTriangle, Clock
} from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const STATUS_OPTIONS = ['Open', 'In Progress', 'Resolved'];

export default function IncidentDetailAdmin() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [incident, setIncident] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ status: '', adminRemarks: '' });
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    api.get(`/incidents/${id}`)
      .then(({ data }) => {
        setIncident(data.incident);
        setForm({ status: data.incident.status, adminRemarks: data.incident.adminRemarks || '' });
      })
      .catch(() => { toast.error('Incident not found'); navigate('/admin/incidents'); })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setDirty(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await api.patch(`/incidents/${id}`, form);
      setIncident(data.incident);
      setForm({ status: data.incident.status, adminRemarks: data.incident.adminRemarks || '' });
      setDirty(false);
      toast.success('Incident updated successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update incident');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex bg-[#0B1120] min-h-screen text-slate-100">
        <Sidebar />
        <div className="main-with-sidebar flex-1 flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (!incident) return null;

  return (
    <div className="flex bg-[#0B1120] min-h-screen text-slate-100">
      <Sidebar />
      <div className="main-with-sidebar flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div className="page-header sticky top-0 z-20 bg-[#161E2E]/90 backdrop-blur border-b border-white/10 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => navigate(-1)} 
              className="p-1.5 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <h1 className="text-base font-bold text-white font-rajdhani truncate max-w-md">{incident.title}</h1>
              <p className="text-xs text-slate-400 font-mono">INCIDENT ID: {incident._id}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={incident.status} />
            <SeverityBadge severity={incident.severity} />
          </div>
        </div>

        <div className="p-6 max-w-6xl mx-auto w-full space-y-6">
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Left: Incident info & evidence (2 cols) */}
            <div className="lg:col-span-2 space-y-6">
              {/* Meta Card */}
              <div className="card p-6 bg-[#161E2E] border border-white/10">
                <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Incident Metadata</h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  <Detail icon={Building2} label="Department" value={incident.department} />
                  <Detail icon={MapPin} label="Location" value={incident.location} />
                  <Detail icon={Calendar} label="Reported On" value={format(new Date(incident.createdAt), 'dd MMM yyyy, HH:mm')} />
                  <Detail icon={User} label="Reported By" value={`${incident.reportedBy?.name || 'Unknown'} (${incident.reportedBy?.employeeId || incident.reportedBy?.email || 'N/A'})`} />
                  {incident.resolvedAt && (
                    <Detail icon={CheckCircle2} label="Resolved Date" value={format(new Date(incident.resolvedAt), 'dd MMM yyyy, HH:mm')} />
                  )}
                </div>
              </div>

              {/* Description Card */}
              <div className="card p-6 bg-[#161E2E] border border-white/10">
                <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Reported Description</h2>
                <p className="text-slate-200 text-sm leading-relaxed whitespace-pre-wrap">{incident.description}</p>
              </div>

              {/* Photo Evidence */}
              {incident.photoUrl && (
                <div className="card p-6 bg-[#161E2E] border border-white/10">
                  <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <ImageIcon size={14} className="text-blue-400" /> Photo Evidence
                  </h2>
                  <div className="rounded-lg overflow-hidden border border-white/10 bg-[#0D1526]">
                    <img src={getPhotoUrl(incident.photoUrl)} alt="Incident evidence" className="max-h-96 object-contain mx-auto w-full" />
                  </div>
                </div>
              )}

              {/* Audit Timeline */}
              <div className="card p-6 bg-[#161E2E] border border-white/10">
                <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Audit Lifecycle Timeline</h2>
                <IncidentTimeline incident={incident} />
              </div>
            </div>

            {/* Right: Admin Update Panel (1 col) */}
            <div className="space-y-6">
              <div className="card p-6 bg-[#161E2E] border border-white/10">
                <h2 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
                  Investigation & Status Action
                </h2>

                {/* Status Radio Choices */}
                <div className="mb-5">
                  <label className="form-label text-xs">Update Status</label>
                  <div className="space-y-2">
                    {STATUS_OPTIONS.map((s) => (
                      <label 
                        key={s} 
                        className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all ${
                          form.status === s
                            ? 'border-blue-500 bg-blue-950/30'
                            : 'border-white/10 bg-[#0D1526] hover:border-white/20'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input 
                            type="radio" name="status" value={s} 
                            checked={form.status === s}
                            onChange={handleChange} 
                            className="accent-blue-600" 
                          />
                          <span className="text-xs font-semibold text-white">{s}</span>
                        </div>
                        <StatusBadge status={s} />
                      </label>
                    ))}
                  </div>
                </div>

                {/* Admin Remarks */}
                <div className="mb-5">
                  <label className="form-label text-xs flex items-center gap-1.5">
                    <MessageSquare size={13} className="text-blue-400" /> Administrative Remarks
                  </label>
                  <textarea
                    name="adminRemarks"
                    value={form.adminRemarks}
                    onChange={handleChange}
                    rows={6}
                    className="form-input text-xs resize-none"
                    placeholder="Add CAPA notes, root cause analysis, or resolution remarks..."
                  />
                  <p className="text-[10px] text-slate-500 font-mono mt-1 text-right">
                    {form.adminRemarks.length}/1000 chars
                  </p>
                </div>

                <button
                  onClick={handleSave}
                  disabled={saving || !dirty}
                  className="btn btn-primary w-full"
                >
                  {saving ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Updating Record...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Save size={15} /> Save Changes
                    </span>
                  )}
                </button>
              </div>

              {/* System Timestamps Card */}
              <div className="card p-6 bg-[#161E2E] border border-white/10 space-y-2 text-xs">
                <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">System Timestamps</h2>
                <div className="flex justify-between py-1 border-b border-white/5">
                  <span className="text-slate-500">Created</span>
                  <span className="font-mono text-slate-300">{format(new Date(incident.createdAt), 'dd MMM yyyy, HH:mm')}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-white/5">
                  <span className="text-slate-500">Last Modified</span>
                  <span className="font-mono text-slate-300">{format(new Date(incident.updatedAt), 'dd MMM yyyy, HH:mm')}</span>
                </div>
                {incident.resolvedAt && (
                  <div className="flex justify-between py-1">
                    <span className="text-slate-500">Resolved Date</span>
                    <span className="font-mono text-emerald-400">{format(new Date(incident.resolvedAt), 'dd MMM yyyy, HH:mm')}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <EmergencyButton />
    </div>
  );
}

function Detail({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-2.5 p-2.5 bg-[#0D1526] rounded-lg border border-white/5">
      <Icon size={14} className="text-blue-400 mt-0.5 shrink-0" />
      <div className="min-w-0">
        <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">{label}</p>
        <p className="text-xs text-white font-semibold truncate">{value || '—'}</p>
      </div>
    </div>
  );
}
