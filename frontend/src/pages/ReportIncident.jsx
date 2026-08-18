/**
 * ReportIncident — Enterprise Industrial Incident Reporting Form
 * Features added:
 * 2. PPE Compliance Checklist modal step before report form loads
 * 3. 5 separate report types (Incident, Near Miss, Unsafe Condition, Unsafe Act, Safety Observation)
 * 5. Disabled AI-Assisted Hazard Detection button with tooltip
 * Internationalized static text via react-i18next.
 */
import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import Navbar from "../components/Navbar";
import EmergencyButton from "../components/EmergencyButton";
import PPEChecklistModal from "../components/PPEChecklistModal";
import {
  AlertTriangle, Camera, ClipboardList, Sparkles, Upload, Save, X,
  CheckCircle2, ArrowLeft, Shield, MapPin, Building2, QrCode, Info,
  AlertOctagon, Construction, UserX, Eye, Search
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";

const DEPARTMENTS = [
  "Blast Furnace", "Steel Melting Shop", "Hot Strip Mill", "Cold Rolling Mill",
  "Coke Oven", "Sinter Plant", "Wire Rod Mill", "Utilities",
  "Maintenance", "Safety & Health", "HR & Admin", "IT",
];

const SEVERITY_LEVELS = ["Low", "Medium", "High", "Critical"];

const SEVERITY_KEYWORDS = {
  Critical: ["fire", "explosion", "collapse", "burn", "gas leak"],
  High: ["injury", "electric", "machine", "fall", "chemical"],
  Medium: ["spill", "slip", "trip", "smoke"],
};

const SEVERITY_STYLES = {
  Critical: { border: "border-red-600", bg: "bg-red-950/40", text: "text-red-400", icon: "text-red-500" },
  High: { border: "border-orange-500", bg: "bg-orange-950/40", text: "text-orange-400", icon: "text-orange-500" },
  Medium: { border: "border-amber-500", bg: "bg-amber-950/40", text: "text-amber-400", icon: "text-amber-500" },
  Low: { border: "border-emerald-600", bg: "bg-emerald-950/40", text: "text-emerald-400", icon: "text-emerald-500" },
};

// Feature 3: 5 Incident Types with distinct colors and icons
const INCIDENT_TYPES = [
  { type: "Incident",           labelKey: "incident.types.Incident",           icon: AlertOctagon,  color: "#EF4444", bg: "rgba(239,68,68,0.12)", border: "rgba(239,68,68,0.3)" },
  { type: "Near Miss",          labelKey: "incident.types.Near Miss",          icon: AlertTriangle, color: "#F59E0B", bg: "rgba(245,158,11,0.12)", border: "rgba(245,158,11,0.3)" },
  { type: "Unsafe Condition",   labelKey: "incident.types.Unsafe Condition",   icon: Construction,  color: "#F97316", bg: "rgba(249,115,22,0.12)", border: "rgba(249,115,22,0.3)" },
  { type: "Unsafe Act",         labelKey: "incident.types.Unsafe Act",         icon: UserX,         color: "#A855F7", bg: "rgba(168,85,247,0.12)", border: "rgba(168,85,247,0.3)" },
  { type: "Safety Observation", labelKey: "incident.types.Safety Observation", icon: Eye,           color: "#3B82F6", bg: "rgba(59,130,246,0.12)", border: "rgba(59,130,246,0.3)" },
];

const MAX_PHOTO_MB = 5;
const MAX_DESCRIPTION_LEN = 2000;
const DRAFT_KEY = "incidentDraft";

const EMPTY_FORM = {
  title: "", description: "", department: "", location: "",
  severity: "Low", incidentType: "Incident",
};

function detectSeverity(text) {
  const lower = text.toLowerCase();
  if (SEVERITY_KEYWORDS.Critical.some((w) => lower.includes(w))) return "Critical";
  if (SEVERITY_KEYWORDS.High.some((w) => lower.includes(w))) return "High";
  if (SEVERITY_KEYWORDS.Medium.some((w) => lower.includes(w))) return "Medium";
  return "Low";
}

export default function ReportIncident() {
  const { t } = useTranslation();
  const [showPpeModal, setShowPpeModal] = useState(true); // Feature 2: PPE checklist step
  const [ppeCompliance, setPpeCompliance] = useState({ helmet: false, shoes: false, gloves: false, goggles: false, jacket: false });
  const [showAiTooltip, setShowAiTooltip] = useState(false); // Feature 5: AI tooltip

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [lastRef, setLastRef] = useState("");
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState("");
  const previewRef = useRef("");
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [isDragging, setIsDragging] = useState(false);
  const hasRestoredDraft = useRef(false);

  // Restore draft
  useEffect(() => {
    const draft = localStorage.getItem(DRAFT_KEY);
    if (draft) {
      try {
        const parsed = JSON.parse(draft);
        setFormData((prev) => ({ ...prev, ...parsed }));
      } catch {
        localStorage.removeItem(DRAFT_KEY);
      }
    }
    hasRestoredDraft.current = true;
  }, []);

  // Save draft
  useEffect(() => {
    if (!hasRestoredDraft.current) return;
    const isEmpty = !formData.title && !formData.description && !formData.location;
    if (isEmpty) {
      localStorage.removeItem(DRAFT_KEY);
    } else {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(formData));
    }
  }, [formData]);

  const aiSeverity = detectSeverity(`${formData.title} ${formData.description}`);

  useEffect(() => {
    previewRef.current = preview;
  }, [preview]);

  useEffect(() => {
    return () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "description" && value.length > MAX_DESCRIPTION_LEN) return;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const processFile = useCallback((file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file");
      return;
    }
    if (file.size / (1024 * 1024) > MAX_PHOTO_MB) {
      toast.error(`Image must be under ${MAX_PHOTO_MB} MB`);
      return;
    }
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    setPhoto(file);
    setPreview(URL.createObjectURL(file));
  }, []);

  const handlePhoto = (e) => {
    processFile(e.target.files[0]);
    e.target.value = "";
  };

  const removePhoto = () => {
    if (preview) URL.revokeObjectURL(preview);
    setPhoto(null);
    setPreview("");
  };

  const applyAiSuggestion = () => {
    setFormData((prev) => ({ ...prev, severity: aiSeverity }));
    toast.success(`Severity set to ${aiSeverity}`);
  };

  const clearDraft = () => {
    localStorage.removeItem(DRAFT_KEY);
    setFormData(EMPTY_FORM);
    removePhoto();
    setErrors({});
    toast.success("Draft cleared");
  };

  const handlePpeProceed = (result) => {
    setPpeCompliance(result);
    setShowPpeModal(false);
  };

  const validate = () => {
    const err = {};
    if (!formData.title.trim()) err.title = "Title is required";
    else if (formData.title.trim().length < 5) err.title = "Minimum 5 characters";
    if (formData.description.trim().length < 10) err.description = "Description should be at least 10 characters";
    if (!formData.department) err.department = "Select department";
    if (!formData.location.trim()) err.location = "Enter location";
    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error("Please fix the highlighted fields");
      return;
    }

    try {
      setLoading(true);
      const data = new FormData();
      Object.entries(formData).forEach(([key, value]) => data.append(key, value));

      // Feature 2: Append PPE Compliance booleans
      Object.entries(ppeCompliance).forEach(([key, val]) => {
        data.append(`ppeCompliance.${key}`, val);
      });

      if (photo) data.append("photo", photo);

      const res = await api.post("/incidents", data);
      toast.success("Incident report submitted successfully");
      localStorage.removeItem(DRAFT_KEY);
      setLastRef(res?.data?.incident?._id || res?.data?._id || "");
      setSuccess(true);
      setFormData(EMPTY_FORM);
      removePhoto();
      setErrors({});
    } catch (err) {
      toast.error(err?.response?.data?.message || "Submission failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-[#0B1120] text-slate-100">
        <Navbar />
        <div className="max-w-2xl mx-auto px-4 py-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="card p-8 bg-[#161E2E] border border-white/10 text-center"
          >
            <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-500/30">
              <CheckCircle2 size={36} />
            </div>
            <h1 className="text-2xl font-bold text-white font-rajdhani tracking-wide">REPORT SUBMITTED SUCCESSFULLY</h1>
            <p className="text-slate-400 text-sm mt-2 max-w-md mx-auto">
              Your safety report has been dispatched to the EHS Control Room for review and response.
            </p>
            {lastRef && (
              <div className="mt-4 p-3 bg-[#0D1526] rounded-lg border border-white/5 inline-block font-mono text-xs text-blue-400">
                REF ID: {lastRef}
              </div>
            )}
            <div className="mt-8 flex justify-center gap-4">
              <button
                onClick={() => { setSuccess(false); setShowPpeModal(true); }}
                className="btn btn-primary"
              >
                Submit Another Report
              </button>
              <a href="/dashboard" className="btn btn-secondary">
                Return to Dashboard
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100">
      <Navbar />

      {/* Feature 2: PPE Compliance Modal */}
      {showPpeModal && <PPEChecklistModal onProceed={handlePpeProceed} />}

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        {/* Top Header Card */}
        <div className="card p-6 bg-[#161E2E] border border-white/10 mb-8 relative overflow-hidden">
          <div className="hazard-stripe absolute top-0 left-0 right-0" />
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-2">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Shield size={16} className="text-blue-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-blue-400">EHS Incident Reporting</span>
                <span className="badge badge-iso text-[9px]">ISO 45001</span>
              </div>
              <h1 className="text-2xl font-bold text-white font-rajdhani tracking-wide">
                {t('incident.reportPage')}
              </h1>
              <p className="text-xs text-slate-400">{t('incident.reportSubtitle')}</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setShowPpeModal(true)}
                className="text-xs text-blue-400 hover:text-blue-300 underline"
              >
                Update PPE Check ({Object.values(ppeCompliance).filter(Boolean).length}/5)
              </button>
              <button onClick={clearDraft} className="text-xs text-slate-500 hover:text-slate-300">
                {t('incident.clearDraft')}
              </button>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Feature 3: Incident Category Selector — 5 options */}
          <div className="card p-6 bg-[#161E2E] border border-white/10">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
              <Sparkles size={16} className="text-blue-400" /> {t('incident.type')}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {INCIDENT_TYPES.map(({ type, labelKey, icon: Icon, color, bg, border }) => {
                const active = formData.incidentType === type;
                return (
                  <label
                    key={type}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-center gap-3 ${
                      active ? "shadow-lg scale-[1.01]" : "hover:border-white/20"
                    }`}
                    style={{
                      background: active ? bg : "#0D1526",
                      borderColor: active ? color : "rgba(255,255,255,0.08)",
                      boxShadow: active ? `0 0 16px ${color}35` : "none",
                    }}
                  >
                    <input
                      type="radio" name="incidentType" value={type}
                      checked={formData.incidentType === type}
                      onChange={handleChange} className="hidden"
                    />
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                      style={{ background: active ? `${color}30` : "rgba(255,255,255,0.05)" }}>
                      <Icon size={18} style={{ color: active ? color : "#64748B" }} />
                    </div>
                    <div>
                      <h3 className="font-bold text-white text-xs leading-tight">{t(labelKey)}</h3>
                      <span className="text-[10px] block mt-0.5" style={{ color: active ? color : "#64748B" }}>
                        {type}
                      </span>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Incident Details Form */}
          <div className="card p-6 bg-[#161E2E] border border-white/10 space-y-4">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider mb-2">Primary Details</h2>

            <div>
              <label htmlFor="title" className="form-label text-xs">{t('incident.title')} *</label>
              <input
                id="title" type="text" name="title"
                value={formData.title} onChange={handleChange}
                className="form-input" placeholder="e.g. Chemical splash near Acid Storage Tank 4"
              />
              {errors.title && <p className="form-error">{errors.title}</p>}
            </div>

            <div>
              <label htmlFor="description" className="form-label text-xs">{t('incident.description')} *</label>
              <textarea
                id="description" rows={5} name="description"
                value={formData.description} onChange={handleChange}
                className="form-input resize-none"
                placeholder="Describe what occurred, equipment involved, personnel present, and immediate actions taken..."
              />
              <div className="flex justify-between items-center mt-1 text-[11px]">
                <span className="text-slate-400 font-mono">
                  {formData.description.length}/{MAX_DESCRIPTION_LEN} chars
                </span>
                {aiSeverity && (
                  <span className="text-blue-400 font-medium">
                    Auto-suggested severity: <strong className="text-white">{aiSeverity}</strong>
                  </span>
                )}
              </div>
              {errors.description && <p className="form-error">{errors.description}</p>}
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="department" className="form-label text-xs">{t('common.department')} Zone *</label>
                <select
                  id="department" name="department"
                  value={formData.department} onChange={handleChange}
                  className="form-input"
                >
                  <option value="">Select Department</option>
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
                {errors.department && <p className="form-error">{errors.department}</p>}
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label htmlFor="location" className="form-label text-xs mb-0">{t('incident.location')} *</label>
                  <button
                    type="button"
                    onClick={() => toast("QR Scanner ready — position camera at zone tag")}
                    className="text-[11px] text-blue-400 flex items-center gap-1 hover:underline"
                  >
                    <QrCode size={12} /> Scan Zone QR
                  </button>
                </div>
                <input
                  id="location" type="text" name="location"
                  value={formData.location} onChange={handleChange}
                  className="form-input" placeholder="e.g. Blast Furnace Area B, Bay 3"
                />
                {errors.location && <p className="form-error">{errors.location}</p>}
              </div>
            </div>
          </div>

          {/* Severity Matrix Selection */}
          <div className="card p-6 bg-[#161E2E] border border-white/10">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Risk Severity Matrix</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {SEVERITY_LEVELS.map((level) => {
                const active = formData.severity === level;
                const style = SEVERITY_STYLES[level];
                return (
                  <div
                    key={level}
                    onClick={() => setFormData((prev) => ({ ...prev, severity: level }))}
                    className={`cursor-pointer rounded-xl border p-4 transition-all text-center ${
                      active 
                        ? `${style.border} ${style.bg} shadow-lg` 
                        : "border-white/10 bg-[#0D1526] hover:border-white/20"
                    }`}
                  >
                    <AlertTriangle size={24} className={`mx-auto mb-2 ${active ? style.icon : "text-slate-500"}`} />
                    <span className={`text-xs font-bold uppercase tracking-wider ${active ? style.text : "text-slate-400"}`}>
                      {level}
                    </span>
                  </div>
                );
              })}
            </div>

            {aiSeverity && aiSeverity !== formData.severity && (
              <div className="mt-4 p-3 bg-blue-950/30 border border-blue-500/30 rounded-lg flex items-center justify-between gap-3 text-xs">
                <span className="text-blue-300">
                  Keyword analysis recommends <strong>{aiSeverity}</strong> severity for this report.
                </span>
                <button
                  type="button" onClick={applyAiSuggestion}
                  className="btn btn-secondary btn-sm text-[11px]"
                >
                  Apply {aiSeverity}
                </button>
              </div>
            )}
          </div>

          {/* Photo Evidence Upload + Feature 5: AI Hazard Detection Placeholder */}
          <div className="card p-6 bg-[#161E2E] border border-white/10 space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Camera size={16} className="text-blue-400" /> {t('incident.photo')} (Optional)
              </h2>

              {/* Feature 5: AI-Assisted Hazard Detection Placeholder Button */}
              <div className="relative">
                <button
                  type="button"
                  disabled
                  onMouseEnter={() => setShowAiTooltip(true)}
                  onMouseLeave={() => setShowAiTooltip(false)}
                  onClick={() => setShowAiTooltip(!showAiTooltip)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-not-allowed opacity-60 transition-all"
                  style={{
                    background: "rgba(100,116,139,0.15)",
                    color: "#94A3B8",
                    border: "1px solid rgba(100,116,139,0.3)",
                  }}
                >
                  <Search size={13} className="text-slate-400" />
                  <span>🔍 Analyze Photo for Hazards (Coming Soon)</span>
                </button>

                <AnimatePresence>
                  {showAiTooltip && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      className="absolute right-0 top-full mt-2 w-64 p-3 rounded-xl z-50 text-[11px] text-slate-200 leading-relaxed shadow-2xl"
                      style={{
                        background: "#0D1526",
                        border: "1px solid rgba(37,99,235,0.3)",
                        boxShadow: "0 12px 32px rgba(0,0,0,0.6)",
                      }}
                    >
                      <div className="flex items-center gap-1.5 font-bold text-blue-400 mb-1">
                        <Sparkles size={12} />
                        <span>AI Hazard Vision</span>
                      </div>
                      Future enhancement: AI image analysis for automatic hazard classification
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <label
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
              onDrop={(e) => { e.preventDefault(); setIsDragging(false); processFile(e.dataTransfer.files?.[0]); }}
              className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer transition-all ${
                isDragging ? "border-blue-500 bg-blue-950/30" : "border-white/10 bg-[#0D1526] hover:border-white/20"
              }`}
            >
              <Upload size={32} className="text-blue-400 mb-2" />
              <p className="text-xs font-semibold text-slate-200">Click or drag image file to attach</p>
              <p className="text-[10px] text-slate-500 mt-1">PNG, JPG, WEBP up to {MAX_PHOTO_MB}MB</p>
              <input type="file" accept="image/*" onChange={handlePhoto} className="hidden" />
            </label>

            {preview && (
              <div className="flex items-center gap-4 p-3 bg-[#0D1526] rounded-xl border border-white/10">
                <img src={preview} alt="Attachment preview" className="w-20 h-20 object-cover rounded-lg border border-white/10" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-white truncate">{photo?.name}</p>
                  <p className="text-[10px] text-slate-500 font-mono">{(photo?.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
                <button
                  type="button" onClick={removePhoto}
                  className="p-1.5 text-slate-400 hover:text-red-400 rounded-lg hover:bg-white/5"
                >
                  <X size={16} />
                </button>
              </div>
            )}
          </div>

          {/* Submission Bar */}
          <div className="flex items-center justify-end gap-3 pt-4">
            <button
              type="button" onClick={clearDraft}
              className="btn btn-secondary"
            >
              {t('incident.clearDraft')}
            </button>
            <button
              type="submit" disabled={loading}
              className="btn btn-primary px-8"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  {t('incident.submitting')}
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Save size={16} /> {t('incident.submit')}
                </span>
              )}
            </button>
          </div>
        </form>
      </main>
      <EmergencyButton />
    </div>
  );
}

