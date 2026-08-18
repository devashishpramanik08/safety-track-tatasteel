/**
 * IncidentDetailEmployee — Dark Industrial Detail Page for Employees
 * Displays report metadata, description, photo evidence, admin remarks, and progress timeline.
 * Preserves backend GET /api/incidents/:id endpoint 100%.
 */
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { StatusBadge, SeverityBadge } from '../components/StatusBadge';
import IncidentTimeline from '../components/IncidentTimeline';
import EmergencyButton from '../components/EmergencyButton';
import api from '../api/axios';
import { getPhotoUrl } from '../utils/image';
import {
  ArrowLeft, MapPin, Building2, Calendar, User,
  MessageSquare, Image as ImageIcon, Shield, AlertTriangle
} from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function IncidentDetailEmployee() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [incident, setIncident] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchIncident = async () => {
      try {
        const { data } = await api.get(`/incidents/${id}`);
        setIncident(data.incident);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load incident details.');
        toast.error('Could not load incident details.');
      } finally {
        setLoading(false);
      }
    };
    fetchIncident();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B1120] text-slate-100 flex items-center justify-center">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-medium text-slate-400">Loading incident data...</span>
        </div>
      </div>
    );
  }

  if (error || !incident) {
    return (
      <div className="min-h-screen bg-[#0B1120] text-slate-100">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-16 text-center">
          <AlertTriangle size={48} className="text-amber-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">{error || 'Incident Not Found'}</h2>
          <button onClick={() => navigate('/dashboard')} className="btn btn-primary mt-4">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {/* Top Navigation */}
        <button
          onClick={() => navigate('/dashboard')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft size={16} /> Back to My Incidents
        </button>

        {/* Title & Status Header */}
        <div className="card p-6 bg-[#161E2E] border border-white/10 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <StatusBadge status={incident.status} />
                <SeverityBadge severity={incident.severity} />
                <span className="text-xs text-slate-400 font-mono">ID: {incident._id}</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-white font-rajdhani">{incident.title}</h1>
            </div>
            <div className="text-right text-xs text-slate-400">
              Reported on: <span className="text-slate-200 font-mono">{format(new Date(incident.createdAt), 'PPP p')}</span>
            </div>
          </div>
        </div>

        {/* Main Content (2 cols) */}
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            {/* Description */}
            <div className="card p-6 bg-[#161E2E] border border-white/10">
              <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Incident Description</h2>
              <p className="text-slate-200 text-sm leading-relaxed whitespace-pre-wrap">{incident.description}</p>
            </div>

            {/* Photo Evidence */}
            {incident.photoUrl && (
              <div className="card p-6 bg-[#161E2E] border border-white/10">
                <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <ImageIcon size={14} className="text-blue-400" /> Photo Evidence
                </h2>
                <div className="rounded-lg overflow-hidden border border-white/10 bg-[#0D1526]">
                  <img src={getPhotoUrl(incident.photoUrl)} alt="Incident attachment" className="max-h-80 object-contain mx-auto w-full" />
                </div>
              </div>
            )}

            {/* Admin Remarks */}
            {incident.adminRemarks && (
              <div className="card p-6 bg-[#161E2E] border border-white/10">
                <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <MessageSquare size={14} className="text-blue-400" /> Safety Officer Remarks
                </h2>
                <div className="bg-blue-950/30 border border-blue-500/30 rounded-xl p-4 text-xs text-blue-200 leading-relaxed">
                  {incident.adminRemarks}
                </div>
              </div>
            )}
          </div>

          {/* Timeline & Actions (1 col) */}
          <div className="space-y-6">
            <div className="card p-6 bg-[#161E2E] border border-white/10">
              <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Lifecycle Progress</h2>
              <IncidentTimeline incident={incident} />
            </div>

            {/* Compliance Tag */}
            <div className="p-4 rounded-xl bg-[#0D1526] border border-white/5 text-center text-xs text-slate-400">
              <Shield size={16} className="mx-auto text-blue-400 mb-1" />
              <span>ISO 45001 Corrective Action Protocol Active</span>
            </div>
          </div>
        </div>
      </main>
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
