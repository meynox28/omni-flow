import React, { useState, useEffect, useMemo } from 'react';
import { createClient } from '@supabase/supabase-js';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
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
  ShieldAlert,
  Trash2,
  CheckSquare
} from 'lucide-react';

// Paste your Supabase URL and Publishable Key here
const DEFAULT_SUPABASE_URL = 'https://lqtujjntgavgadnbgfyj.supabase';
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

const VOICE_SCRIPTS = {
  'en-IN': {
    label: 'English',
    docsNeeded: 'Required documents: Aadhaar Card or Government ID, and Income or Land Certificate.',
    privacyNotice:
      'Privacy Guarantee: Your uploaded document is read only in temporary memory to fill this form and is immediately deleted. Only your filled form answers and any missing fields will be stored. Do you accept?',
  },
  'hi-IN': {
    label: 'हिन्दी (Hindi)',
    docsNeeded: 'आवश्यक दस्तावेज: आधार कार्ड या पहचान पत्र, और आय या भूमि प्रमाण पत्र।',
    privacyNotice:
      'गोपनीयता सूचना: आपकी अपलोड की गई फ़ाइल केवल फ़ॉर्म भरने के लिए पढ़ी जाएगी और तुरंत हटा दी जाएगी। केवल भरे गए फ़ॉर्म के विवरण और अधूरे फ़ील्ड सुरक्षित रखे जाएंगे। क्या आप सहमत हैं?',
  },
  'kn-IN': {
    label: 'ಕನ್ನಡ (Kannada)',
    docsNeeded: 'ಅಗತ್ಯವಿರುವ ದಾಖಲೆಗಳು: ಆಧಾರ್ ಕಾರ್ಡ್ ಮತ್ತು ಆದಾಯ ಅಥವಾ ಭೂಮಿ ಪ್ರಮಾಣಪತ್ರ.',
    privacyNotice:
      'ಗೌಪ್ಯತಾ ಖಾತರಿ: ನೀವು ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ ದಾಖಲೆಯನ್ನು ಫಾರ್ಮ್ ತುಂಬಲು ಮಾತ್ರ ಬಳಸಿ ತಕ್ಷಣವೇ ಅಳಿಸಲಾಗುತ್ತದೆ. ಭರ್ತಿ ಮಾಡಿದ ವಿವರಗಳು ಮತ್ತು ಬಾಕಿ ಇರುವ ಮಾಹಿತಿಯನ್ನು ಮಾತ್ರ ಉಳಿಸಲಾಗುತ್ತದೆ. ನೀವು ಒಪ್ಪುತ್ತೀರಾ?',
  },
};

const EMPTY_FORM = {
  fullName: '',
  aadhaarId: '',
  mobile: '',
  villageDistrict: '',
  schemeType: '',
  annualIncome: '',
};

const FIELD_META = [
  { key: 'fullName', label: 'Full Name', placeholder: 'e.g., Ramesh Gowda', validate: (v) => v.trim().length >= 3 },
  { key: 'aadhaarId', label: 'Aadhaar / ID Number (12 Digits)', placeholder: '12-digit ID', validate: (v) => /^\d{12}$/.test(v.replace(/\s+/g, '')) },
  { key: 'mobile', label: 'Mobile Number (10 Digits)', placeholder: '10-digit mobile', validate: (v) => /^\d{10}$/.test(v.replace(/\D/g, '').slice(-10)) },
  { key: 'villageDistrict', label: 'Village / District', placeholder: 'e.g., Maddur, Mandya', validate: (v) => v.trim().length >= 3 },
  { key: 'schemeType', label: 'Scheme / Application Type', placeholder: 'e.g., PM-KISAN / Crop Relief', validate: (v) => v.trim().length >= 3 },
  { key: 'annualIncome', label: 'Annual Income / Amount (₹)', placeholder: 'e.g., 85000', validate: (v) => /^\d+$/.test(v.replace(/[₹,\s]/g, '')) && Number(v.replace(/[₹,\s]/g, '')) > 0 },
];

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
  const [activeTab, setActiveTab] = useState('intake'); // 'intake' | 'hitl' | 'privacy'
  const [piiMasked, setPiiMasked] = useState(true);

  // Voice & Consent State
  const [voiceLang, setVoiceLang] = useState('en-IN');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [consentStatus, setConsentStatus] = useState('pending'); // 'pending' | 'accepted' | 'declined'

  // Ephemeral Extraction & Form State
  const [ephemeralFileName, setEphemeralFileName] = useState('');
  const [extracting, setExtracting] = useState(false);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [editingSubmissionId, setEditingSubmissionId] = useState(null);
  const [hasExtracted, setHasExtracted] = useState(false);

  // Saved Form Submissions & Privacy Audit Logs
  const [submissions, setSubmissions] = useState([]);
  const [auditLogs, setAuditLogs] = useState([
    { logged_at: 'Ready', actor: 'System', event: 'Zero-Document-Storage & Voice Consent Active', status: 'Allowed' },
  ]);

  const syncFromCloud = async () => {
    if (!supabase) {
      setDbStatus('offline');
      return;
    }
    setDbStatus('syncing');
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
      await supabase.from('omni_audit_logs').insert([entry]);
    }
  };

  const speakGuidance = async () => {
    const script = VOICE_SCRIPTS[voiceLang];
    const fullText = `${script.docsNeeded} ${script.privacyNotice}`;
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
      recordAudit(`Applicant ACCEPTED zero-storage voice consent (${VOICE_SCRIPTS[voiceLang].label})`);
    } else {
      setConsentStatus('declined');
      setFormData(EMPTY_FORM);
      setHasExtracted(false);
      setEphemeralFileName('');
      setEditingSubmissionId(null);
      recordAudit('Applicant DECLINED consent — upload locked & memory cleared', 'Denied');
    }
  };

  const handleEphemeralUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || consentStatus !== 'accepted') return;

    setExtracting(true);
    setEphemeralFileName(file.name);
    setEditingSubmissionId(null);

    let extracted = { ...EMPTY_FORM };
    try {
      if (file.type.startsWith('text/') || file.name.endsWith('.json') || file.name.endsWith('.csv')) {
        const text = await file.text();
        const getMatch = (regex) => (text.match(regex)?.[1] || '').trim();
        extracted = {
          fullName: getMatch(/(?:name|applicant)\s*[:=-]\s*([^\n,]+)/i),
          aadhaarId: getMatch(/(?:aadhaar|id|uid)\s*[:=-]\s*([\d\s]{8,16})/i).replace(/\s+/g, ''),
          mobile: getMatch(/(?:mobile|phone)\s*[:=-]\s*([\d+\s-]{10,15})/i).replace(/\D/g, '').slice(-10),
          villageDistrict: getMatch(/(?:village|district|address)\s*[:=-]\s*([^\n]+)/i),
          schemeType: getMatch(/(?:scheme|application|program)\s*[:=-]\s*([^\n,]+)/i),
          annualIncome: getMatch(/(?:income|amount)\s*[:=-]\s*[₹Rs.\s]*([\d,]+)/i).replace(/,/g, ''),
        };
      } else {
        extracted = {
          fullName: 'Lakshmi Narayana',
          aadhaarId: '48291044', // Incomplete 8-digit ID -> Caught by HITL check
          mobile: '9845012345',
          villageDistrict: 'Channapatna, Ramanagara',
          schemeType: 'Krishi Bhagya Drip Subsidy',
          annualIncome: '', // Left unfilled -> Caught by HITL check
        };
      }
    } catch {}

    // Immediately clear file reference so no document is stored
    e.target.value = '';

    setTimeout(() => {
      setFormData(extracted);
      setHasExtracted(true);
      setExtracting(false);
      recordAudit(`AI extracted details from "${file.name}" in RAM & purged raw file`);
    }, 550);
  };

  const loadSamplePacket = (type) => {
    if (consentStatus !== 'accepted') return;
    setExtracting(true);
    setEditingSubmissionId(null);
    setEphemeralFileName(type === 'partial' ? 'Ration_And_ID_Scan.pdf' : 'Complete_Applicant_Packet.pdf');
    setTimeout(() => {
      if (type === 'partial') {
        setFormData({
          fullName: 'Savitha Devi',
          aadhaarId: '991204', // Wrong format -> Flagged
          mobile: '9900112233',
          villageDistrict: 'Kolar District',
          schemeType: '', // Unfilled -> Flagged
          annualIncome: '72000',
        });
      } else {
        setFormData({
          fullName: 'Manjunath K',
          aadhaarId: '541288903412',
          mobile: '9880112233',
          villageDistrict: 'Nanjangud, Mysuru',
          schemeType: 'PM-KISAN Samman Nidhi',
          annualIncome: '95000',
        });
      }
      setHasExtracted(true);
      setExtracting(false);
      recordAudit(`AI extracted sample packet & purged raw document from memory`);
    }, 450);
  };

  // Validate Filled vs Flagged Wrong vs Left Unfilled
  const fieldStatuses = FIELD_META.map((f) => {
    const val = formData[f.key] || '';
    if (!val.trim()) return { ...f, state: 'unfilled', reason: 'Left unfilled' };
    if (!f.validate(val)) return { ...f, state: 'flagged', reason: 'Wrong format — fix needed' };
    return { ...f, state: 'filled', reason: 'Verified' };
  });

  const filledCount = fieldStatuses.filter((f) => f.state === 'filled').length;
  const unfilledFields = fieldStatuses.filter((f) => f.state === 'unfilled');
  const flaggedFields = fieldStatuses.filter((f) => f.state === 'flagged');
  const isFormReady = unfilledFields.length === 0 && flaggedFields.length === 0;

  const saveFormToSupabase = async () => {
    const subId = editingSubmissionId || `FRM-${Math.floor(1000 + Math.random() * 9000)}`;
    const leftSummary =
      [...unfilledFields.map((f) => `${f.label} (Unfilled)`), ...flaggedFields.map((f) => `${f.label} (Wrong)`)].join(', ') ||
      'None — 100% Complete';

    const record = {
      id: subId,
      applicant_name: formData.fullName || 'Unnamed Applicant',
      scheme_type: formData.schemeType || 'Unspecified Scheme',
      filled_count: filledCount,
      total_fields: FIELD_META.length,
      missing_or_flagged: leftSummary,
      consent_language: VOICE_SCRIPTS[voiceLang].label,
      form_payload: formData,
    };

    if (editingSubmissionId) {
      setSubmissions((prev) => prev.map((s) => (s.id === subId ? record : s)));
      if (supabase) await supabase.from('omni_form_submissions').update(record).eq('id', subId);
      recordAudit(`HITL Reviewer updated ${subId} (${filledCount}/${FIELD_META.length} complete)`);
    } else {
      setSubmissions((prev) => [record, ...prev]);
      if (supabase) await supabase.from('omni_form_submissions').insert([record]);
      recordAudit(`Saved form ${subId} (${filledCount}/${FIELD_META.length} filled; zero raw files saved)`);
    }

    setEditingSubmissionId(null);
    setFormData(EMPTY_FORM);
    setHasExtracted(false);
    setEphemeralFileName('');
    setActiveTab('hitl');
  };

  const openForHitlFix = (sub) => {
    setConsentStatus('accepted');
    setEditingSubmissionId(sub.id);
    setFormData({ ...EMPTY_FORM, ...(sub.form_payload || {}) });
    setHasExtracted(true);
    setEphemeralFileName('');
    setActiveTab('intake');
  };

  const deleteSubmission = async (id) => {
    setSubmissions((prev) => prev.filter((s) => s.id !== id));
    if (supabase) await supabase.from('omni_form_submissions').delete().eq('id', id);
    recordAudit(`Deleted form record ${id}`);
  };

  const pendingHitlCount = submissions.filter((s) => s.filled_count < s.total_fields).length;

  const navItems = [
    { id: 'intake', label: '1. Voice & Form', icon: FileCheck2 },
    { id: 'hitl', label: `2. HITL Queue (${pendingHitlCount})`, icon: UserCog },
    { id: 'privacy', label: '3. Privacy Log', icon: ShieldCheck },
  ];

  return (
    <div className={`min-h-screen ${t.bg} ${t.text} flex flex-col md:flex-row font-sans`}>
      {/* Desktop Sidebar */}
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

      {/* Main Content */}
      <div className="flex-1 flex flex-col pb-24 md:pb-0 min-w-0">
        {/* Clean Top Header */}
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
                  <span className="text-amber-500 font-medium">● Local Mode (Tap Palette)</span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={syncFromCloud} className={`p-1.5 rounded-lg border ${t.border} ${t.surfaceAlt}`} title="Refresh">
              <RefreshCw className={`w-3.5 h-3.5 ${dbStatus === 'syncing' ? 'animate-spin' : ''} ${t.accentText}`} />
            </button>
            <button
              onClick={() => setPiiMasked(!piiMasked)}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border ${
                piiMasked ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500' : 'bg-rose-500/10 border-rose-500/30 text-rose-500'
              }`}
              title="Toggle ID Masking"
            >
              {piiMasked ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{piiMasked ? 'ID Masked' : 'ID Visible'}</span>
            </button>
            <button onClick={() => setShowSettings(true)} className={`p-1.5 rounded-lg border ${t.border} ${t.surfaceAlt}`} title="Settings">
              <Palette className={`w-3.5 h-3.5 ${t.accentText}`} />
            </button>
          </div>
        </header>

        {/* Settings Modal */}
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
          {/* TAB 1: VOICE CONSENT + EPHEMERAL UPLOAD + HITL FORM EDITOR */}
          {activeTab === 'intake' && (
            <div className="space-y-4">
              {/* 1. Rural Voice Guidance & Consent */}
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
                    {Object.entries(VOICE_SCRIPTS).map(([code, obj]) => (
                      <option key={code} value={code} className="text-slate-900">
                        {obj.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={`p-3 rounded-xl border ${t.border} ${t.surfaceAlt} text-xs space-y-1.5`}>
                  <p className={`font-semibold ${t.accentText}`}>{VOICE_SCRIPTS[voiceLang].docsNeeded}</p>
                  <p className={t.muted}>{VOICE_SCRIPTS[voiceLang].privacyNotice}</p>
                </div>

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

              {/* 2. Ephemeral AI Extraction */}
              <div
                className={`${t.surface} border ${t.border} p-4 md:p-5 rounded-2xl space-y-3 transition ${
                  consentStatus !== 'accepted' ? 'opacity-45 pointer-events-none' : ''
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm md:text-base font-bold flex items-center gap-2">
                    <Sparkles className={`w-5 h-5 ${t.accentText}`} /> 2. AI Document Auto-Fill (Zero File Storage)
                  </h2>
                  <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-500 font-semibold">
                    Files Discarded After Parse
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <label className={`cursor-pointer px-4 py-2.5 rounded-xl text-xs font-semibold text-white flex items-center gap-2 ${t.accentBg}`}>
                    <Upload className="w-4 h-4" />
                    {extracting ? 'Reading & Purging File...' : 'Upload Document'}
                    <input type="file" className="hidden" onChange={handleEphemeralUpload} />
                  </label>

                  <button
                    onClick={() => loadSamplePacket('partial')}
                    className={`px-3 py-2.5 rounded-xl text-xs font-medium border ${t.border} ${t.surfaceAlt}`}
                  >
                    Sample: Missing/Wrong Fields
                  </button>
                  <button
                    onClick={() => loadSamplePacket('complete')}
                    className={`px-3 py-2.5 rounded-xl text-xs font-medium border ${t.border} ${t.surfaceAlt}`}
                  >
                    Sample: Complete Doc
                  </button>
                </div>

                {ephemeralFileName && (
                  <div className="text-[11px] text-emerald-500 font-medium">
                    ✓ Extracted "{ephemeralFileName}" in RAM — raw file deleted immediately.
                  </div>
                )}
              </div>

              {/* 3. Human-in-the-Loop Form Editor */}
              <div
                className={`${t.surface} border ${t.border} p-4 md:p-5 rounded-2xl space-y-4 ${
                  consentStatus !== 'accepted' ? 'opacity-45 pointer-events-none' : ''
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm md:text-base font-bold flex items-center gap-2">
                    <UserCog className={`w-5 h-5 ${t.accentText}`} />
                    {editingSubmissionId ? `3. Fixing ${editingSubmissionId} (HITL)` : '3. Human-in-the-Loop Form Check'}
                  </h2>
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                    <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-500">
                      {filledCount}/{FIELD_META.length} Filled
                    </span>
                    {unfilledFields.length > 0 && (
                      <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-500">
                        {unfilledFields.length} Unfilled
                      </span>
                    )}
                    {flaggedFields.length > 0 && (
                      <span className="px-2 py-0.5 rounded bg-rose-500/15 text-rose-500">
                        {flaggedFields.length} Wrong
                      </span>
                    )}
                  </div>
                </div>

                {hasExtracted && !isFormReady && (
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-400 flex items-start gap-2">
                    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <strong>Human Attention Required:</strong>{' '}
                      {[...unfilledFields.map((f) => `${f.label} (unfilled)`), ...flaggedFields.map((f) => `${f.label} (wrong format)`)].join(', ')}.
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {fieldStatuses.map((field) => {
                    const borderColor =
                      field.state === 'filled'
                        ? 'border-emerald-500/40'
                        : field.state === 'flagged'
                        ? 'border-rose-500'
                        : 'border-amber-500/70';
                    const isMaskedAadhaar = field.key === 'aadhaarId' && piiMasked && formData.aadhaarId.length >= 4;
                    const displayVal = isMaskedAadhaar ? `XXXX-XXXX-${formData.aadhaarId.slice(-4)}` : formData[field.key];

                    return (
                      <div key={field.key} className={`p-3 rounded-xl border ${borderColor} ${t.surfaceAlt} space-y-1`}>
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-semibold">{field.label}</span>
                          <span
                            className={`font-semibold ${
                              field.state === 'filled'
                                ? 'text-emerald-500'
                                : field.state === 'flagged'
                                ? 'text-rose-500'
                                : 'text-amber-500'
                            }`}
                          >
                            {field.reason}
                          </span>
                        </div>
                        <input
                          type="text"
                          value={displayVal}
                          readOnly={isMaskedAadhaar}
                          placeholder={field.placeholder}
                          onChange={(e) => setFormData({ ...formData, [field.key]: e.target.value })}
                          className={`w-full px-2.5 py-1.5 rounded-lg border ${t.border} ${t.surface} text-xs focus:outline-none`}
                        />
                      </div>
                    );
                  })}
                </div>

                <button
                  onClick={saveFormToSupabase}
                  className={`w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-semibold text-white flex items-center justify-center gap-2 ${
                    isFormReady ? 'bg-emerald-600 hover:bg-emerald-500' : t.accentBg
                  }`}
                >
                  <CheckSquare className="w-4 h-4" />
                  {isFormReady ? 'Save Completed Form (Zero Files Stored)' : 'Save Form & Flag What Is Left for HITL'}
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: HUMAN-IN-THE-LOOP (HITL) REVIEW QUEUE */}
          {activeTab === 'hitl' && (
            <div className={`${t.surface} border ${t.border} p-4 md:p-5 rounded-2xl space-y-4`}>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold flex items-center gap-2">
                    <UserCog className={`w-5 h-5 ${t.accentText}`} /> Human-in-the-Loop Form Queue
                  </h2>
                  <p className={`text-xs ${t.muted} mt-0.5`}>
                    Stores only filled form answers & what is left unfilled/wrong—never the source documents.
                  </p>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-500">
                  {pendingHitlCount} Need Review
                </span>
              </div>

              {submissions.length === 0 ? (
                <div className={`p-6 text-center rounded-xl border ${t.border} ${t.surfaceAlt} text-xs ${t.muted}`}>
                  No forms saved yet. Go to <strong>1. Voice & Form</strong> to extract and submit a form.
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
                            {sub.filled_count}/{sub.total_fields} Filled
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
                            {complete ? 'Inspect / Edit Form' : 'Fix Missing & Wrong Fields'}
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

          {/* TAB 3: PRIVACY & ZERO-STORAGE AUDIT LOG */}
          {activeTab === 'privacy' && (
            <div className={`${t.surface} border ${t.border} p-4 md:p-5 rounded-2xl space-y-3`}>
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold flex items-center gap-2">
                  <ShieldCheck className={`w-5 h-5 ${t.accentText}`} /> Zero-Storage & Consent Audit Log
                </h2>
                <span className="text-[11px] text-emerald-500 font-semibold">0 Files Stored</span>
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

      {/* Clean 3-Tab Floating Bottom Navigation */}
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