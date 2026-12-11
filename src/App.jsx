import React, { useState, useEffect, useMemo } from 'react';
import { createClient } from '@supabase/supabase-js';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { createWorker } from 'tesseract.js';
import {
  FileCheck2,
  UserCog,
  ShieldCheck,
  Eye,
  EyeOff,
  Sparkles,
  Palette,
  X,
  Database,
  RefreshCw,
  Volume2,
  VolumeX,
  CheckCircle2,
  XCircle,
  Upload,
  Camera,
  RotateCcw,
  Trash2,
  CheckSquare,
  Plus,
  Flag,
  WifiOff,
  CloudUpload
} from 'lucide-react';

const DEFAULT_SUPABASE_URL = 'https://lqtujjntgavgadnbgfyj.supabase.co';
const DEFAULT_SUPABASE_KEY = 'sb_publishable_JNdRj7FV34qyEDkj4FDSqA_aUu-jRgu';

const THEMES = {
  obsidian: {
    name: 'Obsidian Glass',
    bg: 'bg-slate-950',
    surface: 'bg-slate-900/90 backdrop-blur-md',
    surfaceAlt: 'bg-slate-950/80',
    border: 'border-slate-800/90',
    text: 'text-slate-100',
    muted: 'text-slate-400',
    accentBg: 'bg-indigo-600',
    accentHover: 'hover:bg-indigo-500',
    accentText: 'text-indigo-400',
    accentSoft: 'bg-indigo-500/15 border-indigo-500/30 text-indigo-300',
  },
  emerald: {
    name: 'Cyber Emerald',
    bg: 'bg-zinc-950',
    surface: 'bg-zinc-900/90 backdrop-blur-md',
    surfaceAlt: 'bg-zinc-950/80',
    border: 'border-zinc-800/90',
    text: 'text-zinc-100',
    muted: 'text-zinc-400',
    accentBg: 'bg-emerald-600',
    accentHover: 'hover:bg-emerald-500',
    accentText: 'text-emerald-400',
    accentSoft: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300',
  },
  daylight: {
    name: 'Daylight Clean',
    bg: 'bg-slate-100',
    surface: 'bg-white',
    surfaceAlt: 'bg-slate-50',
    border: 'border-slate-200',
    text: 'text-slate-900',
    muted: 'text-slate-500',
    accentBg: 'bg-blue-600',
    accentHover: 'hover:bg-blue-500',
    accentText: 'text-blue-600',
    accentSoft: 'bg-blue-50 border-blue-200 text-blue-700',
  },
};

const PRIVACY_SCRIPTS = {
  'en-IN': {
    label: 'English',
    guidanceText:
      'Please hold your document clearly or upload the file. Privacy Guarantee: Your photo or document is read only in temporary memory to create form fields and is immediately deleted. Only the extracted text details are saved. Do you accept?',
  },
  'hi-IN': {
    label: 'हिन्दी (Hindi)',
    guidanceText:
      'कृपया अपना दस्तावेज़ स्पष्ट रूप से दिखाएं या फ़ाइल अपलोड करें। गोपनीयता सूचना: आपकी फ़ोटो या दस्तावेज़ केवल फ़ॉर्म भरने के लिए पढ़े जाएंगे और तुरंत हटा दिए जाएंगे। केवल निकाले गए विवरण सहेजे जाएंगे। क्या आप सहमत हैं?',
  },
  'kn-IN': {
    label: 'ಕನ್ನಡ (Kannada)',
    guidanceText:
      'ದಯವಿಟ್ಟು ನಿಮ್ಮ ದಾಖಲೆಯ ಸ್ಪಷ್ಟ ಫೋಟೋ ತೆಗೆಯಿರಿ ಅಥವಾ ಫೈಲ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ. ಗೌಪ್ಯತಾ ಖಾತರಿ: ನಿಮ್ಮ ಫೋಟೋ ಅಥವಾ ದಾಖಲೆಯನ್ನು ಫಾರ್ಮ್ ತುಂಬಲು ಮಾತ್ರ ಬಳಸಿ ತಕ್ಷಣವೇ ಅಳಿಸಲಾಗುತ್ತದೆ. ವಿವರಗಳನ್ನು ಮಾತ್ರ ಉಳಿಸಲಾಗುತ್ತದೆ. ನೀವು ಒಪ್ಪುತ್ತೀರಾ?',
  },
};

export default function App() {
  const [workspaceName, setWorkspaceName] = useState(() => localStorage.getItem('of_name') || 'OMNI FLOW');
  const [reviewerName, setReviewerName] = useState(() => localStorage.getItem('of_op') || 'HITL Reviewer');
  const [themeKey, setThemeKey] = useState(() => localStorage.getItem('of_theme') || 'obsidian');
  const [sbUrl, setSbUrl] = useState(() => localStorage.getItem('of_sb_url') || DEFAULT_SUPABASE_URL);
  const [sbKey, setSbKey] = useState(() => localStorage.getItem('of_sb_key') || DEFAULT_SUPABASE_KEY);
  const [showSettings, setShowSettings] = useState(false);

  const t = THEMES[themeKey] || THEMES.obsidian;

  useEffect(() => {
    localStorage.setItem('of_name', workspaceName);
    localStorage.setItem('of_op', reviewerName);
    localStorage.setItem('of_theme', themeKey);
    localStorage.setItem('of_sb_url', sbUrl);
    localStorage.setItem('of_sb_key', sbKey);
  }, [workspaceName, reviewerName, themeKey, sbUrl, sbKey]);

  const isConfigured = sbUrl.startsWith('https://') && !sbUrl.includes('YOUR-PROJECT-ID') && sbKey.length > 20;
  const supabase = useMemo(() => {
    if (!isConfigured) return null;
    try {
      return createClient(sbUrl.trim(), sbKey.trim());
    } catch {
      return null;
    }
  }, [sbUrl, sbKey, isConfigured]);

  const [dbStatus, setDbStatus] = useState('offline');
  const [activeTab, setActiveTab] = useState('intake');
  const [piiMasked, setPiiMasked] = useState(true);

  // Voice & Consent State
  const [voiceLang, setVoiceLang] = useState('en-IN');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [consentStatus, setConsentStatus] = useState('pending');

  // Dynamic Form Fields Allocated From Document/Photo
  // Each item: { id, label, value, status: 'verified' | 'flagged', isSensitive }
  const [dynamicFields, setDynamicFields] = useState([]);
  const [detectedDocTitle, setDetectedDocTitle] = useState('');
  const [newFieldLabel, setNewFieldLabel] = useState('');
  const [newFieldValue, setNewFieldValue] = useState('');

  // Ephemeral Capture State
  const [captureSource, setCaptureSource] = useState('');
  const [ephemeralFileName, setEphemeralFileName] = useState('');
  const [cameraPreviewUrl, setCameraPreviewUrl] = useState('');
  const [extracting, setExtracting] = useState(false);
  const [editingSubmissionId, setEditingSubmissionId] = useState(null);

  // Saved Submissions, Offline Queue & Audit Logs
  const [submissions, setSubmissions] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('of_cached_subs') || '[]');
    } catch {
      return [];
    }
  });
  const [offlineQueue, setOfflineQueue] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('of_offline_queue') || '[]');
    } catch {
      return [];
    }
  });
  const [auditLogs, setAuditLogs] = useState([
    { logged_at: 'Ready', actor: 'System', event: 'Dynamic Zero-Storage OCR & Form Allocator Ready', status: 'Allowed' },
  ]);

  useEffect(() => {
    localStorage.setItem('of_cached_subs', JSON.stringify(submissions));
  }, [submissions]);

  useEffect(() => {
    localStorage.setItem('of_offline_queue', JSON.stringify(offlineQueue));
  }, [offlineQueue]);

  useEffect(() => {
    return () => {
      if (cameraPreviewUrl) URL.revokeObjectURL(cameraPreviewUrl);
    };
  }, [cameraPreviewUrl]);

  const clearEphemeralMedia = () => {
    if (cameraPreviewUrl) {
      URL.revokeObjectURL(cameraPreviewUrl);
      setCameraPreviewUrl('');
    }
    setEphemeralFileName('');
    setCaptureSource('');
  };

  const syncFromCloud = async () => {
    if (!supabase) {
      setDbStatus('offline');
      return;
    }
    setDbStatus('syncing');

    if (offlineQueue.length > 0) {
      const { error: pushErr } = await supabase.from('omni_form_submissions').upsert(offlineQueue);
      if (!pushErr) {
        setOfflineQueue([]);
      }
    }

    const [subRes, logRes] = await Promise.all([
      supabase.from('omni_form_submissions').select('*').order('created_at', { ascending: false }).limit(30),
      supabase.from('omni_audit_logs').select('*').order('created_at', { ascending: false }).limit(25),
    ]);

    if (!subRes.error && subRes.data) {
      setSubmissions(subRes.data);
      setDbStatus('live');
    } else {
      setDbStatus('offline');
    }
    if (!logRes.error && logRes.data?.length) setAuditLogs(logRes.data);
  };

  useEffect(() => {
    syncFromCloud();
  }, [supabase]);

  const recordAudit = async (event, status = 'Allowed') => {
    const logged_at = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const entry = { logged_at, actor: reviewerName, event, status };
    setAuditLogs((prev) => [entry, ...prev]);
    if (supabase) {
      try {
        await supabase.from('omni_audit_logs').insert([entry]);
      } catch {}
    }
  };

  const speakGuidance = async () => {
    const fullText = PRIVACY_SCRIPTS[voiceLang].guidanceText;
    setIsSpeaking(true);
    try {
      await TextToSpeech.speak({ text: fullText, lang: voiceLang, rate: 0.95, pitch: 1.0 });
    } catch {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(fullText);
        utter.lang = voiceLang;
        utter.onend = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utter);
        return;
      }
    }
    setIsSpeaking(false);
  };

  const stopGuidance = async () => {
    setIsSpeaking(false);
    try {
      await TextToSpeech.stop();
    } catch {}
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  };

  const handleConsent = (accepted) => {
    stopGuidance();
    if (accepted) {
      setConsentStatus('accepted');
      recordAudit(`Applicant ACCEPTED zero-storage voice consent (${PRIVACY_SCRIPTS[voiceLang].label})`);
    } else {
      setConsentStatus('declined');
      setDynamicFields([]);
      setDetectedDocTitle('');
      setEditingSubmissionId(null);
      clearEphemeralMedia();
      recordAudit('Applicant DECLINED consent — camera/upload locked & RAM cleared', 'Denied');
    }
  };

  // Dynamically builds form boxes based ONLY on what is found in the scanned photo or document
  const allocateDynamicFieldsFromText = (rawText) => {
    const lines = rawText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length >= 2);

    const allocated = [];
    const seenLabels = new Set();

    const pushField = (label, value, isSensitive = false) => {
      const cleanLabel = label.replace(/[:=-]+$/, '').trim();
      const cleanVal = value.trim();
      if (!cleanLabel || !cleanVal) return;
      const key = cleanLabel.toLowerCase();
      if (seenLabels.has(key)) return;
      seenLabels.add(key);

      allocated.push({
        id: `fld_${Date.now()}_${allocated.length}`,
        label: cleanLabel,
        value: cleanVal,
        status: cleanVal.length < 2 ? 'flagged' : 'verified',
        isSensitive,
      });
    };

    // 1. Parse explicit "Key: Value" or "Key - Value" lines present in the document
    for (const line of lines) {
      const kvMatch = line.match(/^([A-Za-z][A-Za-z0-9\s/().-]{1,32})\s*[:=-]\s*(.+)$/);
      if (kvMatch) {
        const lbl = kvMatch[1].trim();
        const val = kvMatch[2].trim();
        const sensitive = /id|aadhaar|uid|pan|account|passport/i.test(lbl);
        pushField(lbl, val, sensitive);
      }
    }

    // 2. Detect structured entities anywhere in the photo even if labels were cut off
    const twelveDigitMatch = rawText.match(/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/);
    if (twelveDigitMatch && !seenLabels.has('12-digit id number')) {
      pushField('12-Digit ID Number', twelveDigitMatch[0].replace(/[\s-]/g, ''), true);
    }

    const phoneMatch = rawText.match(/(?:\+91[\s-]?)?\b[6-9]\d{9}\b/);
    if (phoneMatch && !seenLabels.has('mobile number')) {
      pushField('Mobile Number', phoneMatch[0].replace(/\D/g, '').slice(-10), false);
    }

    const dobMatch = rawText.match(/\b\d{2}[/-]\d{2}[/-]\d{4}\b/);
    if (dobMatch && !seenLabels.has('date / dob')) {
      pushField('Date / DOB', dobMatch[0], false);
    }

    const ifscMatch = rawText.match(/\b[A-Z]{4}0[A-Z0-9]{6}\b/);
    if (ifscMatch && !seenLabels.has('ifsc code')) {
      pushField('IFSC Code', ifscMatch[0], false);
    }

    // 3. If OCR read lines without colons (e.g., printed ID card lines), allocate each readable line as a field box
    if (allocated.length === 0 && lines.length > 0) {
      lines.slice(0, 8).forEach((line, idx) => {
        const isNumId = /^\d{8,16}$/.test(line.replace(/\s+/g, ''));
        pushField(`Extracted Field ${idx + 1}`, line, isNumId);
      });
    }

    // Infer document title from the top header line if available
    const firstHeader = lines.find((l) => !l.includes(':') && l.length >= 4 && l.length <= 45);
    setDetectedDocTitle(firstHeader || 'Scanned Document Record');

    return allocated;
  };

  const handleDocumentOrCameraInput = async (e, mode) => {
    const file = e.target.files?.[0];
    if (!file || consentStatus !== 'accepted') return;

    clearEphemeralMedia();
    setExtracting(true);
    setCaptureSource(mode);
    setEphemeralFileName(
      mode === 'camera'
        ? `Camera_Scan_${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.jpg`
        : file.name
    );
    setEditingSubmissionId(null);

    let tempUrl = '';
    if (mode === 'camera' || file.type.startsWith('image/')) {
      tempUrl = URL.createObjectURL(file);
      setCameraPreviewUrl(tempUrl);
    }

    let rawText = '';
    try {
      if (file.type.startsWith('text/') || file.name.endsWith('.json') || file.name.endsWith('.csv')) {
        rawText = await file.text();
      } else if (mode === 'camera' || file.type.startsWith('image/')) {
        const worker = await createWorker('eng');
        const {
          data: { text },
        } = await worker.recognize(file);
        await worker.terminate();
        rawText = text || '';
      }
    } catch (err) {
      console.error('OCR extraction error:', err);
    }

    // Immediately purge file handle & preview URL from RAM
    e.target.value = '';
    if (tempUrl) {
      URL.revokeObjectURL(tempUrl);
      setCameraPreviewUrl('');
    }

    const generatedFields = allocateDynamicFieldsFromText(rawText);
    setDynamicFields(generatedFields);
    setExtracting(false);

    recordAudit(
      mode === 'camera'
        ? `Camera photo OCR allocated ${generatedFields.length} dynamic fields & purged photo`
        : `Uploaded "${file.name}" allocated ${generatedFields.length} dynamic fields & purged file`
    );
  };

  const updateFieldValue = (id, newVal) => {
    setDynamicFields((prev) =>
      prev.map((f) => (f.id === id ? { ...f, value: newVal, status: newVal.trim() ? 'verified' : 'flagged' } : f))
    );
  };

  const updateFieldLabel = (id, newLbl) => {
    setDynamicFields((prev) => prev.map((f) => (f.id === id ? { ...f, label: newLbl } : f)));
  };

  const toggleFieldFlag = (id) => {
    setDynamicFields((prev) =>
      prev.map((f) => (f.id === id ? { ...f, status: f.status === 'flagged' ? 'verified' : 'flagged' } : f))
    );
  };

  const removeDynamicField = (id) => {
    setDynamicFields((prev) => prev.filter((f) => f.id !== id));
  };

  const handleAddCustomField = (e) => {
    e.preventDefault();
    if (!newFieldLabel.trim()) return;
    const isSensitive = /id|aadhaar|uid|pan|account/i.test(newFieldLabel);
    setDynamicFields((prev) => [
      ...prev,
      {
        id: `fld_${Date.now()}`,
        label: newFieldLabel.trim(),
        value: newFieldValue.trim(),
        status: newFieldValue.trim() ? 'verified' : 'flagged',
        isSensitive,
      },
    ]);
    if (!detectedDocTitle) setDetectedDocTitle('Assisted Citizen Form');
    setNewFieldLabel('');
    setNewFieldValue('');
  };

  const verifiedCount = dynamicFields.filter((f) => f.status === 'verified' && f.value.trim()).length;
  const flaggedOrEmptyFields = dynamicFields.filter((f) => f.status === 'flagged' || !f.value.trim());
  const isAllVerified = dynamicFields.length > 0 && flaggedOrEmptyFields.length === 0;

  const saveFormToSupabase = async () => {
    if (dynamicFields.length === 0) return;

    const subId = editingSubmissionId || `FRM-${Math.floor(1000 + Math.random() * 9000)}`;
    const primaryNameField = dynamicFields.find((f) => /name|applicant|student|beneficiary/i.test(f.label));
    const applicantName = primaryNameField?.value || dynamicFields[0]?.value || 'Scanned Applicant';

    const leftSummary =
      flaggedOrEmptyFields.map((f) => `${f.label} (${!f.value.trim() ? 'Empty' : 'Flagged'})`).join(', ') ||
      'All Extracted Fields Verified';

    const payloadObj = {};
    dynamicFields.forEach((f) => {
      payloadObj[f.label] = f.value;
    });

    const record = {
      id: subId,
      applicant_name: applicantName,
      scheme_type: detectedDocTitle || 'Dynamic Document Form',
      filled_count: verifiedCount,
      total_fields: dynamicFields.length,
      missing_or_flagged: leftSummary,
      consent_language: PRIVACY_SCRIPTS[voiceLang].label,
      form_payload: { fields: dynamicFields, summary: payloadObj },
    };

    if (editingSubmissionId) {
      setSubmissions((prev) => prev.map((s) => (s.id === subId ? record : s)));
      if (supabase) {
        const { error } = await supabase.from('omni_form_submissions').update(record).eq('id', subId);
        if (error) setOfflineQueue((prev) => [...prev.filter((x) => x.id !== subId), record]);
      } else {
        setOfflineQueue((prev) => [...prev.filter((x) => x.id !== subId), record]);
      }
      recordAudit(`HITL Reviewer updated ${subId} (${verifiedCount}/${dynamicFields.length} verified)`);
    } else {
      setSubmissions((prev) => [record, ...prev]);
      if (supabase) {
        const { error } = await supabase.from('omni_form_submissions').insert([record]);
        if (error) setOfflineQueue((prev) => [record, ...prev]);
      } else {
        setOfflineQueue((prev) => [record, ...prev]);
      }
      recordAudit(`Saved ${subId} with ${dynamicFields.length} dynamic fields (0 photos/files stored)`);
    }

    setEditingSubmissionId(null);
    setDynamicFields([]);
    setDetectedDocTitle('');
    clearEphemeralMedia();
    setActiveTab('hitl');
  };

  const openForHitlFix = (sub) => {
    setConsentStatus('accepted');
    setEditingSubmissionId(sub.id);
    setDetectedDocTitle(sub.scheme_type || 'Dynamic Document Form');

    if (Array.isArray(sub.form_payload?.fields)) {
      setDynamicFields(sub.form_payload.fields);
    } else {
      const rebuilt = Object.entries(sub.form_payload || {})
        .filter(([k]) => !k.startsWith('_'))
        .map(([k, v], idx) => ({
          id: `rebuilt_${idx}`,
          label: k,
          value: String(v || ''),
          status: v ? 'verified' : 'flagged',
          isSensitive: /id|aadhaar|uid/i.test(k),
        }));
      setDynamicFields(rebuilt);
    }

    clearEphemeralMedia();
    setActiveTab('intake');
  };

  const deleteSubmission = async (id) => {
    setSubmissions((prev) => prev.filter((s) => s.id !== id));
    setOfflineQueue((prev) => prev.filter((s) => s.id !== id));
    if (supabase) await supabase.from('omni_form_submissions').delete().eq('id', id);
    recordAudit(`Deleted form record ${id}`);
  };

  const pendingHitlCount = submissions.filter((s) => s.filled_count < s.total_fields).length;

  const navItems = [
    { id: 'intake', label: '1. Scan & Form', icon: FileCheck2 },
    { id: 'hitl', label: `2. HITL Queue (${pendingHitlCount})`, icon: UserCog },
    { id: 'privacy', label: '3. Privacy Log', icon: ShieldCheck },
  ];

  return (
    <div className={`min-h-screen ${t.bg} ${t.text} flex flex-col md:flex-row font-sans`}>
      <aside className={`hidden md:flex md:w-64 md:flex-col ${t.surface} border-r ${t.border} p-4 justify-between`}>
        <div>
          <div className="flex items-center gap-2.5 px-2 py-3 mb-5">
            <div className={`h-9 w-9 rounded-xl ${t.accentBg} flex items-center justify-center font-bold text-white`}>
              {workspaceName.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <h1 className="font-bold text-base leading-none truncate">{workspaceName}</h1>
              <span className={`text-[11px] ${t.muted}`}>{reviewerName}</span>
            </div>
          </div>

          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                    active ? `${t.accentBg} text-white` : `${t.muted} hover:opacity-90`
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <button
          onClick={() => setShowSettings(true)}
          className={`w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold border ${t.border} ${t.surfaceAlt}`}
        >
          <Palette className={`w-4 h-4 ${t.accentText}`} /> UI & Supabase Settings
        </button>
      </aside>

      <div className="flex-1 flex flex-col pb-24 md:pb-0 min-w-0">
        <header className={`sticky top-0 z-20 ${t.surface} border-b ${t.border} px-4 py-3 flex items-center justify-between gap-2`}>
          <div className="flex items-center gap-2 min-w-0">
            <div className={`h-8 w-8 rounded-lg ${t.accentBg} flex items-center justify-center font-bold text-xs text-white shrink-0`}>
              {workspaceName.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="font-bold text-sm leading-tight truncate">{workspaceName}</div>
              <div className="text-[10px]">
                {dbStatus === 'live' ? (
                  <span className="text-emerald-500 font-semibold">● Supabase Live • Zero-Doc-Storage</span>
                ) : (
                  <span className="text-amber-500 font-medium">● Offline Cache Mode</span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {offlineQueue.length > 0 && (
              <button
                onClick={syncFromCloud}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-amber-500/15 border border-amber-500/30 text-amber-400"
              >
                <CloudUpload className="w-3.5 h-3.5" /> Sync ({offlineQueue.length})
              </button>
            )}
            <button onClick={syncFromCloud} className={`p-1.5 rounded-lg border ${t.border} ${t.surfaceAlt}`} title="Refresh">
              <RefreshCw className={`w-3.5 h-3.5 ${dbStatus === 'syncing' ? 'animate-spin' : ''} ${t.accentText}`} />
            </button>
            <button
              onClick={() => setPiiMasked(!piiMasked)}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border ${
                piiMasked ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500' : 'bg-rose-500/10 border-rose-500/30 text-rose-500'
              }`}
            >
              {piiMasked ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{piiMasked ? 'Verified ID Masked' : 'ID Visible'}</span>
            </button>
            <button onClick={() => setShowSettings(true)} className={`p-1.5 rounded-lg border ${t.border} ${t.surfaceAlt}`} title="Settings">
              <Palette className={`w-3.5 h-3.5 ${t.accentText}`} />
            </button>
          </div>
        </header>

        {showSettings && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
            <div className={`${t.surface} border ${t.border} rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl`}>
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-base flex items-center gap-2">
                  <Database className={`w-4 h-4 ${t.accentText}`} /> UI & Supabase Settings
                </h3>
                <button onClick={() => setShowSettings(false)} className={`p-1 rounded-lg ${t.muted}`}>
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={workspaceName}
                    onChange={(e) => setWorkspaceName(e.target.value || 'OMNI FLOW')}
                    placeholder="App Name"
                    className={`px-3 py-2 rounded-lg border ${t.border} ${t.surfaceAlt}`}
                  />
                  <input
                    type="text"
                    value={reviewerName}
                    onChange={(e) => setReviewerName(e.target.value || 'Reviewer')}
                    placeholder="Reviewer Name"
                    className={`px-3 py-2 rounded-lg border ${t.border} ${t.surfaceAlt}`}
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {Object.entries(THEMES).map(([key, val]) => (
                    <button
                      key={key}
                      onClick={() => setThemeKey(key)}
                      className={`p-2 rounded-xl border text-[11px] ${
                        themeKey === key ? `${t.accentSoft} font-semibold` : `${t.border} ${t.surfaceAlt}`
                      }`}
                    >
                      {val.name}
                    </button>
                  ))}
                </div>
                <div className={`p-3 rounded-xl border ${t.border} ${t.surfaceAlt} space-y-2`}>
                  <div className="font-semibold">Supabase Credentials</div>
                  <input
                    type="text"
                    placeholder="https://xxxx.supabase.co"
                    value={sbUrl}
                    onChange={(e) => setSbUrl(e.target.value)}
                    className={`w-full px-2.5 py-1.5 rounded-lg border ${t.border} ${t.surface} font-mono text-[11px]`}
                  />
                  <input
                    type="text"
                    placeholder="sb_publishable_..."
                    value={sbKey}
                    onChange={(e) => setSbKey(e.target.value)}
                    className={`w-full px-2.5 py-1.5 rounded-lg border ${t.border} ${t.surface} font-mono text-[11px]`}
                  />
                </div>
              </div>
              <button
                onClick={() => {
                  syncFromCloud();
                  setShowSettings(false);
                }}
                className={`w-full py-2.5 rounded-xl font-semibold text-xs text-white ${t.accentBg}`}
              >
                Save & Connect
              </button>
            </div>
          </div>
        )}

        <main className="flex-1 p-4 md:p-6 max-w-4xl w-full mx-auto space-y-4">
          {activeTab === 'intake' && (
            <div className="space-y-4">
              {/* 1. Voice Guidance & Consent */}
              <div className={`${t.surface} border ${t.border} p-4 md:p-5 rounded-2xl space-y-3`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm md:text-base font-bold flex items-center gap-2">
                    <Volume2 className={`w-5 h-5 ${t.accentText}`} /> 1. Voice Guidance & Consent
                  </h2>
                  <select
                    value={voiceLang}
                    onChange={(e) => setVoiceLang(e.target.value)}
                    className={`px-2.5 py-1 rounded-lg text-xs border ${t.border} ${t.surfaceAlt}`}
                  >
                    {Object.entries(PRIVACY_SCRIPTS).map(([code, obj]) => (
                      <option key={code} value={code} className="text-slate-900">
                        {obj.label}
                      </option>
                    ))}
                  </select>
                </div>

                <p className={`p-3 rounded-xl border ${t.border} ${t.surfaceAlt} text-xs ${t.muted}`}>
                  {PRIVACY_SCRIPTS[voiceLang].guidanceText}
                </p>

                <div className="flex flex-wrap items-center gap-2">
                  {!isSpeaking ? (
                    <button
                      onClick={speakGuidance}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold text-white flex items-center gap-1.5 ${t.accentBg}`}
                    >
                      <Volume2 className="w-4 h-4" /> Listen Aloud
                    </button>
                  ) : (
                    <button
                      onClick={stopGuidance}
                      className="px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-amber-600 flex items-center gap-1.5"
                    >
                      <VolumeX className="w-4 h-4" /> Stop Audio
                    </button>
                  )}

                  <button
                    onClick={() => handleConsent(true)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition ${
                      consentStatus === 'accepted'
                        ? 'bg-emerald-600 text-white border-emerald-500'
                        : 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" /> Accept
                  </button>

                  <button
                    onClick={() => handleConsent(false)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition ${
                      consentStatus === 'declined'
                        ? 'bg-rose-600 text-white border-rose-500'
                        : 'bg-rose-500/15 text-rose-500 border-rose-500/30'
                    }`}
                  >
                    <XCircle className="w-4 h-4" /> Decline
                  </button>
                </div>
              </div>

              {/* 2. Choose: Upload Document OR Take Picture (Camera) */}
              <div
                className={`${t.surface} border ${t.border} p-4 md:p-5 rounded-2xl space-y-3 transition ${
                  consentStatus !== 'accepted' ? 'opacity-45 pointer-events-none' : ''
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm md:text-base font-bold flex items-center gap-2">
                    <Sparkles className={`w-5 h-5 ${t.accentText}`} /> 2. Take Picture or Upload Document
                  </h2>
                  <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-500 font-semibold">
                    Zero File/Photo Storage
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label
                    className={`cursor-pointer p-4 rounded-xl border-2 border-dashed ${t.border} hover:border-indigo-500 ${t.surfaceAlt} flex flex-col items-center justify-center text-center gap-1.5 transition`}
                  >
                    <div className={`h-10 w-10 rounded-full ${t.accentBg} text-white flex items-center justify-center`}>
                      <Camera className="w-5 h-5" />
                    </div>
                    <div className="text-xs font-bold">
                      {extracting && captureSource === 'camera' ? 'Reading Photo via OCR...' : 'Take Picture (Camera)'}
                    </div>
                    <div className={`text-[11px] ${t.muted}`}>Allocates form boxes directly from photo</div>
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      className="hidden"
                      onChange={(e) => handleDocumentOrCameraInput(e, 'camera')}
                    />
                  </label>

                  <label
                    className={`cursor-pointer p-4 rounded-xl border-2 border-dashed ${t.border} hover:border-indigo-500 ${t.surfaceAlt} flex flex-col items-center justify-center text-center gap-1.5 transition`}
                  >
                    <div className={`h-10 w-10 rounded-full ${t.accentSoft} border flex items-center justify-center`}>
                      <Upload className="w-5 h-5" />
                    </div>
                    <div className="text-xs font-bold">
                      {extracting && captureSource === 'file' ? 'Reading Document...' : 'Upload Document'}
                    </div>
                    <div className={`text-[11px] ${t.muted}`}>Allocates form boxes from image, text, or CSV</div>
                    <input
                      type="file"
                      accept="image/*,.txt,.csv,.json"
                      className="hidden"
                      onChange={(e) => handleDocumentOrCameraInput(e, 'file')}
                    />
                  </label>
                </div>

                {cameraPreviewUrl && (
                  <div className={`p-2.5 rounded-xl border ${t.border} ${t.surfaceAlt} flex items-center justify-between gap-3`}>
                    <div className="flex items-center gap-2.5">
                      <img src={cameraPreviewUrl} alt="Ephemeral scan" className="h-12 w-12 object-cover rounded-lg border border-slate-700" />
                      <div className="text-[11px]">
                        <div className="font-semibold text-amber-400">Extracting text from photo in RAM...</div>
                        <div className={t.muted}>Image will be purged immediately once boxes populate</div>
                      </div>
                    </div>
                    <label className="cursor-pointer px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-slate-800 text-slate-200 flex items-center gap-1">
                      <RotateCcw className="w-3 h-3" /> Retake
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        className="hidden"
                        onChange={(e) => handleDocumentOrCameraInput(e, 'camera')}
                      />
                    </label>
                  </div>
                )}

                {ephemeralFileName && !extracting && (
                  <div className="text-[11px] text-emerald-500 font-medium">
                    ✓ Allocated {dynamicFields.length} form boxes from "{ephemeralFileName}" — source image/file deleted.
                  </div>
                )}
              </div>

              {/* 3. Dynamically Allocated Form Boxes (No Compulsory Fields) */}
              <div
                className={`${t.surface} border ${t.border} p-4 md:p-5 rounded-2xl space-y-4 ${
                  consentStatus !== 'accepted' ? 'opacity-45 pointer-events-none' : ''
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm md:text-base font-bold flex items-center gap-2">
                      <UserCog className={`w-5 h-5 ${t.accentText}`} />
                      {editingSubmissionId ? `3. Fixing ${editingSubmissionId} (HITL)` : '3. Document-Allocated Form & HITL Review'}
                    </h2>
                    {detectedDocTitle && (
                      <div className={`text-[11px] ${t.muted} mt-0.5`}>Detected Record: {detectedDocTitle}</div>
                    )}
                  </div>

                  {dynamicFields.length > 0 && (
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                      <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-500">
                        {verifiedCount}/{dynamicFields.length} Verified
                      </span>
                      {flaggedOrEmptyFields.length > 0 && (
                        <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-500">
                          {flaggedOrEmptyFields.length} Needs Attention
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {dynamicFields.length === 0 ? (
                  <div className={`p-5 rounded-xl border border-dashed ${t.border} ${t.surfaceAlt} text-center text-xs ${t.muted}`}>
                    No compulsory boxes shown. Take a photo or upload a document above to automatically allocate form boxes from its contents—or add a custom field below.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {dynamicFields.map((field) => {
                      const isFlagged = field.status === 'flagged' || !field.value.trim();
                      const shouldMask = Boolean(field.isSensitive && piiMasked && !isFlagged && field.value.length >= 4);
                      const displayVal = shouldMask ? `XXXX-XXXX-${field.value.slice(-4)}` : field.value;

                      return (
                        <div
                          key={field.id}
                          className={`p-3 rounded-xl border ${
                            isFlagged ? 'border-amber-500' : 'border-emerald-500/40'
                          } ${t.surfaceAlt} space-y-1.5`}
                        >
                          <div className="flex items-center justify-between gap-1 text-[11px]">
                            <input
                              type="text"
                              value={field.label}
                              onChange={(e) => updateFieldLabel(field.id, e.target.value)}
                              className="font-semibold bg-transparent focus:outline-none w-full"
                            />
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => toggleFieldFlag(field.id)}
                                className={`px-1.5 py-0.5 rounded text-[10px] font-semibold flex items-center gap-0.5 ${
                                  isFlagged ? 'bg-amber-500/20 text-amber-400' : 'bg-emerald-500/15 text-emerald-500'
                                }`}
                                title="Toggle Flagged / Verified"
                              >
                                <Flag className="w-2.5 h-2.5" />
                                {isFlagged ? 'Flagged' : 'OK'}
                              </button>
                              <button
                                type="button"
                                onClick={() => removeDynamicField(field.id)}
                                className={`p-0.5 ${t.muted} hover:text-rose-500`}
                                title="Remove Box"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          </div>

                          <input
                            type="text"
                            value={displayVal}
                            readOnly={shouldMask}
                            placeholder="Enter or fix extracted detail..."
                            onChange={(e) => updateFieldValue(field.id, e.target.value)}
                            className={`w-full px-2.5 py-1.5 rounded-lg border ${t.border} ${t.surface} text-xs focus:outline-none`}
                          />
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Add Missing Field Bar for HITL Reviewer */}
                <form onSubmit={handleAddCustomField} className="flex flex-col sm:flex-row gap-2 pt-1">
                  <input
                    type="text"
                    value={newFieldLabel}
                    onChange={(e) => setNewFieldLabel(e.target.value)}
                    placeholder="Add missing field name (e.g., Village)"
                    className={`flex-1 px-3 py-2 rounded-xl border ${t.border} ${t.surfaceAlt} text-xs`}
                  />
                  <input
                    type="text"
                    value={newFieldValue}
                    onChange={(e) => setNewFieldValue(e.target.value)}
                    placeholder="Value (leave blank to flag as missing)"
                    className={`flex-1 px-3 py-2 rounded-xl border ${t.border} ${t.surfaceAlt} text-xs`}
                  />
                  <button
                    type="submit"
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold border ${t.border} ${t.surfaceAlt} flex items-center justify-center gap-1`}
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Box
                  </button>
                </form>

                {dynamicFields.length > 0 && (
                  <button
                    onClick={saveFormToSupabase}
                    className={`w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-semibold text-white flex items-center justify-center gap-2 ${
                      isAllVerified ? 'bg-emerald-600 hover:bg-emerald-500' : t.accentBg
                    }`}
                  >
                    <CheckSquare className="w-4 h-4" />
                    {isAllVerified ? 'Save Verified Form (Zero Photos Stored)' : 'Save Form & Send Flagged Boxes to HITL'}
                  </button>
                )}
              </div>
            </div>
          )}

          {activeTab === 'hitl' && (
            <div className={`${t.surface} border ${t.border} p-4 md:p-5 rounded-2xl space-y-4`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold flex items-center gap-2">
                    <UserCog className={`w-5 h-5 ${t.accentText}`} /> Human-in-the-Loop Form Queue
                  </h2>
                  <p className={`text-xs ${t.muted} mt-0.5`}>
                    Stores only the dynamically extracted fields & what is left flagged/empty—never the source photo.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {offlineQueue.length > 0 && (
                    <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-rose-500/15 text-rose-400 flex items-center gap-1">
                      <WifiOff className="w-3 h-3" /> {offlineQueue.length} Queued Offline
                    </span>
                  )}
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-500">
                    {pendingHitlCount} Need Review
                  </span>
                </div>
              </div>

              {submissions.length === 0 ? (
                <div className={`p-6 text-center rounded-xl border ${t.border} ${t.surfaceAlt} text-xs ${t.muted}`}>
                  No forms saved yet. Go to <strong>1. Scan & Form</strong> to take a picture or upload a document.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {submissions.map((sub) => {
                    const complete = sub.filled_count >= sub.total_fields;
                    return (
                      <div key={sub.id} className={`p-3.5 rounded-xl border ${t.border} ${t.surfaceAlt} space-y-2`}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className={`font-mono text-xs mr-2 ${t.accentText}`}>{sub.id}</span>
                            <span className="text-sm font-bold">{sub.applicant_name}</span>
                            <span className={`text-xs ml-2 ${t.muted}`}>({sub.scheme_type})</span>
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                              complete ? 'bg-emerald-500/15 text-emerald-500' : 'bg-amber-500/15 text-amber-500'
                            }`}
                          >
                            {sub.filled_count}/{sub.total_fields} Verified
                          </span>
                        </div>

                        <div className="text-xs">
                          <span className={t.muted}>Status / What Is Left: </span>
                          <span className={complete ? 'text-emerald-500 font-medium' : 'text-amber-400 font-medium'}>
                            {sub.missing_or_flagged}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 pt-1">
                          <button
                            onClick={() => openForHitlFix(sub)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold text-white ${t.accentBg}`}
                          >
                            {complete ? 'Inspect / Edit Boxes' : 'Fix Flagged & Missing Boxes'}
                          </button>
                          <button
                            onClick={() => deleteSubmission(sub.id)}
                            className={`p-1.5 rounded-lg border ${t.border} ${t.muted} hover:text-rose-500`}
                            title="Delete Record"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'privacy' && (
            <div className={`${t.surface} border ${t.border} p-4 md:p-5 rounded-2xl space-y-3`}>
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold flex items-center gap-2">
                  <ShieldCheck className={`w-5 h-5 ${t.accentText}`} /> Zero-Storage & Consent Audit Log
                </h2>
                <span className="text-[11px] text-emerald-500 font-semibold">0 Files/Photos Stored</span>
              </div>

              <div className="space-y-2">
                {auditLogs.map((log, i) => (
                  <div key={i} className={`flex justify-between gap-2 p-2.5 rounded-xl border ${t.border} ${t.surfaceAlt} text-xs`}>
                    <div>
                      <span className={`font-mono mr-2 ${t.muted}`}>{log.logged_at}</span>
                      <strong>{log.actor}:</strong> {log.event}
                    </div>
                    <span className={log.status === 'Denied' ? 'text-rose-500 font-semibold' : 'text-emerald-500 font-semibold'}>
                      {log.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>

      <nav className={`md:hidden fixed bottom-3 inset-x-3 z-30 ${t.surface} border ${t.border} rounded-2xl shadow-2xl grid grid-cols-3 py-2 px-1`}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center py-1 rounded-xl text-[11px] font-medium ${
                active ? t.accentText : t.muted
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span className="truncate max-w-full px-1">{item.label.replace(/^\d+\.\s/, '')}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}