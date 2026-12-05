import React, { useState, useEffect, useMemo } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  LayoutDashboard,
  Inbox,
  FileText,
  PhoneCall,
  Workflow,
  ShieldCheck,
  AlertTriangle,
  Eye,
  EyeOff,
  UserCheck,
  Sparkles,
  CheckSquare,
  Palette,
  Plus,
  Terminal,
  PhoneOff,
  FileCheck2,
  X,
  Database,
  RefreshCw,
  Wifi,
  WifiOff,
  Trash2
} from 'lucide-react';

// Optional: Hardcode your Supabase credentials here so every APK build connects automatically
const DEFAULT_SUPABASE_URL = 'NEXT_PUBLIC_SUPABASE_URL=https://lqtujjntgavgadnbgfyj.supabase.co';
const DEFAULT_SUPABASE_KEY = 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_JNdRj7FV34qyEDkj4FDSqA_aUu-jRgu';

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
    badge: 'bg-indigo-600 text-white',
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
    badge: 'bg-emerald-600 text-white',
  },
  crimson: {
    name: 'Crimson Carbon',
    bg: 'bg-neutral-950',
    surface: 'bg-neutral-900/90 backdrop-blur-md',
    surfaceAlt: 'bg-neutral-950/80',
    border: 'border-neutral-800/90',
    text: 'text-neutral-100',
    muted: 'text-neutral-400',
    accentBg: 'bg-rose-600',
    accentHover: 'hover:bg-rose-500',
    accentText: 'text-rose-400',
    accentSoft: 'bg-rose-500/15 border-rose-500/30 text-rose-300',
    badge: 'bg-rose-600 text-white',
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
    badge: 'bg-blue-600 text-white',
  },
};

const FALLBACK_TASKS = [
  { id: 'TSK-104', title: 'Verify Vendor KYC Packet #882', module: 'Doc Intel', status: 'In Progress', priority: 'High', assignee: 'A. Sharma' },
  { id: 'TSK-105', title: 'Route Enterprise Escalation Call', module: 'Voice Comms', status: 'Pending', priority: 'Critical', assignee: 'R. Verma' },
  { id: 'TSK-106', title: 'Approve Q4 Compliance Audit Log', module: 'Audit Vault', status: 'Completed', priority: 'Normal', assignee: 'S. Iyer' },
];

export default function App() {
  // Persistent UI & Backend Config
  const [workspaceName, setWorkspaceName] = useState(() => localStorage.getItem('of_name') || 'OMNI FLOW');
  const [operatorName, setOperatorName] = useState(() => localStorage.getItem('of_op') || 'Lead Architect');
  const [themeKey, setThemeKey] = useState(() => localStorage.getItem('of_theme') || 'obsidian');
  const [compactCards, setCompactCards] = useState(() => localStorage.getItem('of_compact') === 'true');
  const [sbUrl, setSbUrl] = useState(() => localStorage.getItem('of_sb_url') || DEFAULT_SUPABASE_URL);
  const [sbKey, setSbKey] = useState(() => localStorage.getItem('of_sb_key') || DEFAULT_SUPABASE_KEY);
  const [showSettings, setShowSettings] = useState(false);

  const t = THEMES[themeKey] || THEMES.obsidian;

  // Save preferences locally
  useEffect(() => {
    localStorage.setItem('of_name', workspaceName);
    localStorage.setItem('of_op', operatorName);
    localStorage.setItem('of_theme', themeKey);
    localStorage.setItem('of_compact', String(compactCards));
    localStorage.setItem('of_sb_url', sbUrl);
    localStorage.setItem('of_sb_key', sbKey);
  }, [workspaceName, operatorName, themeKey, compactCards, sbUrl, sbKey]);

  // Supabase Client
  const isConfigured = sbUrl.startsWith('https://') && !sbUrl.includes('YOUR-PROJECT-ID') && sbKey.length > 20;
  const supabase = useMemo(() => {
    if (!isConfigured) return null;
    try {
      return createClient(sbUrl.trim(), sbKey.trim());
    } catch {
      return null;
    }
  }, [sbUrl, sbKey, isConfigured]);

  const [dbStatus, setDbStatus] = useState('offline'); // 'live' | 'syncing' | 'offline'
  const [activeTab, setActiveTab] = useState('dashboard');
  const [role, setRole] = useState('Admin');
  const [piiMasked, setPiiMasked] = useState(true);
  const [tasks, setTasks] = useState(FALLBACK_TASKS);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [taskFilter, setTaskFilter] = useState('All');

  // Module 1: Intake
  const [intakeChannel, setIntakeChannel] = useState('Enterprise Portal');
  const [intakeInput, setIntakeInput] = useState('Client ID: 9482-IND | Urgent SLA breach review on invoice #INV-2026-89.');
  const [triageResult, setTriageResult] = useState(null);

  // Module 2: Doc OCR
  const [selectedDoc, setSelectedDoc] = useState('MSA_Apex_Logistics_2026.pdf');
  const [ocrScanning, setOcrScanning] = useState(false);
  const [ocrOutput, setOcrOutput] = useState(null);

  // Module 3: Voice
  const [dialNumber, setDialNumber] = useState('+91 80 4129 8840');
  const [callState, setCallState] = useState('idle');

  // Module 4: Workflows
  const [rules, setRules] = useState([
    { id: 'R-01', name: 'Auto-escalate Critical SLA Tickets > 30m', active: true },
    { id: 'R-02', name: 'Sync Verified OCR JSON to Supabase Tasks', active: true },
    { id: 'R-03', name: 'Redact GSTIN/PAN before Audit Vault Export', active: true },
  ]);
  const [workflowLog, setWorkflowLog] = useState([
    '09:42 AM — Triggered SLA Escalation Rule #R-01',
    '10:15 AM — Connected Supabase Task Sync Bridge',
  ]);

  // Module 5: Audit Logs
  const [auditLogs, setAuditLogs] = useState([
    { logged_at: '10:22 AM', actor: 'System', event: 'Initialized OMNI FLOW v2.0 Security Core', status: 'Allowed' },
  ]);

  // Sync from Supabase on mount or credential change
  const syncFromCloud = async () => {
    if (!supabase) {
      setDbStatus('offline');
      return;
    }
    setDbStatus('syncing');
    const [taskRes, logRes] = await Promise.all([
      supabase.from('omni_tasks').select('*').order('created_at', { ascending: false }),
      supabase.from('omni_audit_logs').select('*').order('created_at', { ascending: false }).limit(25),
    ]);

    if (!taskRes.error && taskRes.data) {
      setTasks(taskRes.data);
      setDbStatus('live');
    } else {
      setDbStatus('offline');
    }

    if (!logRes.error && logRes.data && logRes.data.length > 0) {
      setAuditLogs(logRes.data);
    }
  };

  useEffect(() => {
    syncFromCloud();
  }, [supabase]);

  const recordAudit = async (event, status = 'Allowed') => {
    const logged_at = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const actor = `${operatorName} (${role})`;
    const entry = { logged_at, actor, event, status };
    setAuditLogs((prev) => [entry, ...prev]);
    if (supabase) {
      await supabase.from('omni_audit_logs').insert([entry]);
    }
  };

  const maskData = (raw, masked) => (piiMasked ? masked : raw);

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim() || role === 'Auditor') return;
    const created = {
      id: `TSK-${Math.floor(108 + Math.random() * 890)}`,
      title: newTaskTitle.trim(),
      module: 'Manual',
      status: 'Pending',
      priority: 'High',
      assignee: operatorName,
    };
    setTasks((prev) => [created, ...prev]);
    setNewTaskTitle('');
    if (supabase) {
      await supabase.from('omni_tasks').insert([created]);
    }
    recordAudit(`Created task ${created.id}: ${created.title}`);
  };

  const toggleTaskStatus = async (task) => {
    if (role === 'Auditor') {
      recordAudit(`Blocked status update on ${task.id} (Auditor read-only)`, 'Denied');
      return;
    }
    const next =
      task.status === 'Pending'
        ? 'In Progress'
        : task.status === 'In Progress'
        ? 'Completed'
        : 'Pending';

    setTasks((prev) => prev.map((item) => (item.id === task.id ? { ...item, status: next } : item)));
    if (supabase) {
      await supabase.from('omni_tasks').update({ status: next }).eq('id', task.id);
    }
    recordAudit(`Updated ${task.id} -> ${next}`);
  };

  const deleteTask = async (id) => {
    if (role !== 'Admin') {
      recordAudit(`Blocked delete on ${id} (Admin required)`, 'Denied');
      return;
    }
    setTasks((prev) => prev.filter((item) => item.id !== id));
    if (supabase) {
      await supabase.from('omni_tasks').delete().eq('id', id);
    }
    recordAudit(`Deleted task ${id}`);
  };

  const runTriageDemo = async () => {
    if (role === 'Auditor') {
      recordAudit('Blocked Intake Triage (Auditor role)', 'Denied');
      return;
    }
    setTriageResult({
      channel: intakeChannel,
      intent: 'SLA Dispute & Billing Escalation',
      confidence: '94.2% (Simulated Classifier)',
      routedTo: 'Tier-2 Finance Ops',
      slaWindow: '2 Hours',
    });
    const newTask = {
      id: `TSK-${Math.floor(200 + Math.random() * 700)}`,
      title: `[${intakeChannel}] SLA Escalation Review`,
      module: 'Intake',
      status: 'Pending',
      priority: 'Critical',
      assignee: 'Tier-2 Ops',
    };
    setTasks((prev) => [newTask, ...prev]);
    if (supabase) {
      await supabase.from('omni_tasks').insert([newTask]);
    }
    recordAudit(`Simulated Intake Triage -> Synced ${newTask.id}`);
  };

  const runOcrDemo = () => {
    if (role === 'Auditor') {
      recordAudit('Blocked OCR Scan (Auditor role)', 'Denied');
      return;
    }
    setOcrScanning(true);
    setOcrOutput(null);
    setTimeout(() => {
      setOcrScanning(false);
      setOcrOutput({
        docType: 'Master Service Agreement (Simulated OCR)',
        entity: 'Apex Logistics Pvt Ltd',
        taxId: maskData('29AABCU9603R1ZM', '29AABCU****R1ZM'),
        totalValue: '₹14,80,000',
        anomalies: '0 Clause Conflicts Detected',
      });
      recordAudit(`Simulated OCR scan on ${selectedDoc}`);
    }, 700);
  };

  const triggerCallDemo = () => {
    if (role === 'Auditor') {
      recordAudit('Blocked SIP Dialer (Auditor role)', 'Denied');
      return;
    }
    setCallState('dialing');
    setTimeout(() => setCallState('connected'), 800);
    recordAudit(`Initiated simulated SIP bridge to ${maskData(dialNumber, '+91 80 **** 8840')}`);
  };

  const endCallDemo = () => {
    setCallState('logged');
    const stamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setWorkflowLog((prev) => [`${stamp} — Simulated SIP Call logged to Audit Vault`, ...prev]);
    recordAudit('Ended simulated SIP call & saved disposition');
  };

  const toggleRule = (ruleId) => {
    if (role !== 'Admin') {
      recordAudit(`Blocked Rule ${ruleId} toggle (Admin required)`, 'Denied');
      return;
    }
    setRules((prev) => prev.map((r) => (r.id === ruleId ? { ...r, active: !r.active } : r)));
    recordAudit(`Toggled workflow rule ${ruleId}`);
  };

  const filteredTasks = tasks.filter((item) => (taskFilter === 'All' ? true : item.status === taskFilter));
  const completedCount = tasks.filter((item) => item.status === 'Completed').length;
  const completionPct = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0;

  const navItems = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'intake', label: '1. Intake', icon: Inbox },
    { id: 'ocr', label: '2. Doc OCR', icon: FileText },
    { id: 'voice', label: '3. Voice', icon: PhoneCall },
    { id: 'workflow', label: '4. Flows', icon: Workflow },
    { id: 'security', label: '5. Security', icon: ShieldCheck },
  ];

  const pad = compactCards ? 'p-3' : 'p-4 md:p-5';

  return (
    <div className={`min-h-screen ${t.bg} ${t.text} flex flex-col md:flex-row font-sans transition-colors duration-200`}>
      {/* Desktop Sidebar */}
      <aside className={`hidden md:flex md:w-64 md:flex-col ${t.surface} border-r ${t.border} p-4 justify-between`}>
        <div>
          <div className="flex items-center gap-2.5 px-2 py-3 mb-5">
            <div className={`h-9 w-9 rounded-xl ${t.accentBg} flex items-center justify-center font-bold text-white shadow-md`}>
              {workspaceName.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <h1 className="font-bold tracking-tight text-base leading-none truncate">{workspaceName}</h1>
              <span className={`text-[11px] ${t.muted}`}>{operatorName}</span>
            </div>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                    active ? `${t.accentBg} text-white shadow-sm` : `${t.muted} hover:opacity-90`
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3">
          <button
            onClick={() => setShowSettings(true)}
            className={`w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold border ${t.border} ${t.surfaceAlt} hover:opacity-90 transition`}
          >
            <Palette className={`w-4 h-4 ${t.accentText}`} />
            UI & Supabase Setup
          </button>

          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-500 space-y-1">
            <div className="font-semibold flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" /> External Bridges
            </div>
            <p className="opacity-85 leading-relaxed text-[11px]">
              DB: {dbStatus === 'live' ? 'Supabase Live' : 'Local Fallback'} • AI/OCR/SIP: Simulated
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col pb-24 md:pb-0 min-w-0">
        {/* Top Bar */}
        <header className={`sticky top-0 z-20 ${t.surface} border-b ${t.border} px-4 py-3 flex flex-wrap items-center justify-between gap-2`}>
          <div className="flex items-center gap-2 md:hidden min-w-0">
            <div className={`h-8 w-8 rounded-lg ${t.accentBg} flex items-center justify-center font-bold text-xs text-white shrink-0`}>
              {workspaceName.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="font-bold text-sm leading-tight truncate">{workspaceName}</div>
              <div className="text-[10px] flex items-center gap-1">
                {dbStatus === 'live' ? (
                  <span className="text-emerald-500 font-semibold">● Supabase Live</span>
                ) : (
                  <span className="text-amber-500 font-medium">● Local Mode (Tap Gear)</span>
                )}
              </div>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2 text-xs">
            <span
              className={`px-2.5 py-1 rounded-full border font-medium flex items-center gap-1.5 ${
                dbStatus === 'live'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500'
                  : 'bg-amber-500/10 border-amber-500/30 text-amber-500'
              }`}
            >
              {dbStatus === 'live' ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
              {dbStatus === 'live' ? 'PostgreSQL Connected' : 'Local Fallback (AI/OCR/SIP Simulated)'}
            </span>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <button
              onClick={syncFromCloud}
              className={`p-1.5 rounded-lg border ${t.border} ${t.surfaceAlt}`}
              title="Refresh from Supabase"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${dbStatus === 'syncing' ? 'animate-spin' : ''} ${t.accentText}`} />
            </button>

            <button
              onClick={() => setShowSettings(true)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border ${t.border} ${t.surfaceAlt}`}
              title="Customize UI & Connect Supabase"
            >
              <Palette className={`w-3.5 h-3.5 ${t.accentText}`} />
              <span className="hidden sm:inline">Customize</span>
            </button>

            <button
              onClick={() => setPiiMasked(!piiMasked)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition ${
                piiMasked
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-500'
              }`}
            >
              {piiMasked ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{piiMasked ? 'PII Masked' : 'PII Exposed'}</span>
            </button>

            <div className={`flex items-center gap-1.5 ${t.surfaceAlt} border ${t.border} rounded-lg px-2 py-1`}>
              <UserCheck className={`w-3.5 h-3.5 ${t.accentText}`} />
              <select
                value={role}
                onChange={(e) => {
                  setRole(e.target.value);
                  recordAudit(`Switched RBAC role -> ${e.target.value}`);
                }}
                className="bg-transparent text-xs font-medium focus:outline-none"
              >
                <option value="Admin" className="text-slate-900">Admin</option>
                <option value="Operator" className="text-slate-900">Operator</option>
                <option value="Auditor" className="text-slate-900">Auditor</option>
              </select>
            </div>
          </div>
        </header>

        {/* UI & Supabase Backend Settings Modal */}
        {showSettings && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
            <div className={`${t.surface} border ${t.border} rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl my-auto`}>
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-base flex items-center gap-2">
                  <Database className={`w-4 h-4 ${t.accentText}`} /> UI & Supabase Backend
                </h3>
                <button onClick={() => setShowSettings(false)} className={`p-1 rounded-lg ${t.muted}`}>
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className={`block font-medium mb-1 ${t.muted}`}>App Title</label>
                    <input
                      type="text"
                      value={workspaceName}
                      onChange={(e) => setWorkspaceName(e.target.value || 'OMNI FLOW')}
                      className={`w-full px-3 py-2 rounded-lg border ${t.border} ${t.surfaceAlt} focus:outline-none`}
                    />
                  </div>
                  <div>
                    <label className={`block font-medium mb-1 ${t.muted}`}>Operator Name</label>
                    <input
                      type="text"
                      value={operatorName}
                      onChange={(e) => setOperatorName(e.target.value || 'Operator')}
                      className={`w-full px-3 py-2 rounded-lg border ${t.border} ${t.surfaceAlt} focus:outline-none`}
                    />
                  </div>
                </div>

                <div>
                  <label className={`block font-medium mb-1.5 ${t.muted}`}>Color Theme</label>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(THEMES).map(([key, val]) => (
                      <button
                        key={key}
                        onClick={() => setThemeKey(key)}
                        className={`p-2 rounded-xl border text-left transition ${
                          themeKey === key ? `${t.accentSoft} font-semibold` : `${t.border} ${t.surfaceAlt}`
                        }`}
                      >
                        <div className="text-[11px]">{val.name}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className={`p-3 rounded-xl border ${t.border} ${t.surfaceAlt} space-y-2`}>
                  <div className="font-semibold flex items-center justify-between">
                    <span>Supabase Cloud Connection</span>
                    <span className={dbStatus === 'live' ? 'text-emerald-500' : 'text-amber-500'}>
                      {dbStatus === 'live' ? 'Connected' : 'Not Connected'}
                    </span>
                  </div>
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

                <div className="flex items-center justify-between">
                  <span className="font-medium">Compact Card Density</span>
                  <button
                    onClick={() => setCompactCards(!compactCards)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                      compactCards ? t.badge : `${t.surfaceAlt} border ${t.border}`
                    }`}
                  >
                    {compactCards ? 'Compact ON' : 'Standard'}
                  </button>
                </div>
              </div>

              <button
                onClick={() => {
                  syncFromCloud();
                  setShowSettings(false);
                }}
                className={`w-full py-2.5 rounded-xl font-semibold text-xs text-white ${t.accentBg} ${t.accentHover}`}
              >
                Save & Connect
              </button>
            </div>
          </div>
        )}

        {/* Main Workspace */}
        <main className="flex-1 p-4 md:p-6 max-w-5xl w-full mx-auto space-y-5">
          {activeTab === 'dashboard' && (
            <>
              {/* KPI Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className={`${t.surface} border ${t.border} ${pad} rounded-2xl`}>
                  <div className={`text-xs ${t.muted}`}>Task Completion</div>
                  <div className="text-2xl font-bold mt-1">{completionPct}%</div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full mt-2 overflow-hidden">
                    <div className={`h-full ${t.accentBg}`} style={{ width: `${completionPct}%` }} />
                  </div>
                </div>
                <div className={`${t.surface} border ${t.border} ${pad} rounded-2xl`}>
                  <div className={`text-xs ${t.muted}`}>Total Queue</div>
                  <div className="text-2xl font-bold mt-1">{tasks.length}</div>
                  <div className={`text-[11px] ${t.accentText} mt-1`}>
                    {tasks.filter((i) => i.status !== 'Completed').length} Open Items
                  </div>
                </div>
                <div className={`${t.surface} border ${t.border} ${pad} rounded-2xl`}>
                  <div className={`text-xs ${t.muted}`}>Database Sync</div>
                  <div className={`text-2xl font-bold mt-1 ${dbStatus === 'live' ? 'text-emerald-500' : 'text-amber-500'}`}>
                    {dbStatus === 'live' ? 'Live' : 'Local'}
                  </div>
                  <div className={`text-[11px] ${t.muted} mt-1`}>Supabase Postgres</div>
                </div>
                <div className={`${t.surface} border ${t.border} ${pad} rounded-2xl`}>
                  <div className={`text-xs ${t.muted}`}>RBAC Session</div>
                  <div className="text-2xl font-bold mt-1">{role}</div>
                  <div className={`text-[11px] ${t.muted} mt-1`}>PII: {piiMasked ? 'Masked' : 'Visible'}</div>
                </div>
              </div>

              {/* 5 Core Modules Grid */}
              <div className={`${t.surface} border ${t.border} ${pad} rounded-2xl`}>
                <h2 className="text-sm font-semibold mb-3">Five Core Workflow Modules</h2>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {navItems.slice(1).map((m) => {
                    const Icon = m.icon;
                    return (
                      <button
                        key={m.id}
                        onClick={() => setActiveTab(m.id)}
                        className={`flex flex-col items-start gap-2 p-3 rounded-xl ${t.surfaceAlt} border ${t.border} hover:opacity-90 text-left transition`}
                      >
                        <Icon className={`w-4 h-4 ${t.accentText}`} />
                        <div className="text-xs font-semibold">{m.label}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Unified Task Queue */}
              <div className={`${t.surface} border ${t.border} ${pad} rounded-2xl space-y-3`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold flex items-center gap-2">
                    <CheckSquare className={`w-4 h-4 ${t.accentText}`} /> Shared Task Queue
                  </h2>
                  <div className="flex gap-1">
                    {['All', 'Pending', 'In Progress', 'Completed'].map((st) => (
                      <button
                        key={st}
                        onClick={() => setTaskFilter(st)}
                        className={`px-2 py-1 rounded-lg text-[10px] font-semibold transition ${
                          taskFilter === st ? t.badge : `${t.surfaceAlt} ${t.muted}`
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                {role !== 'Auditor' && (
                  <form onSubmit={handleAddTask} className="flex gap-2">
                    <input
                      type="text"
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      placeholder="Create task (syncs to Supabase if connected)..."
                      className={`flex-1 px-3 py-2 rounded-xl text-xs border ${t.border} ${t.surfaceAlt} focus:outline-none`}
                    />
                    <button
                      type="submit"
                      className={`px-3 py-2 rounded-xl text-xs font-semibold text-white flex items-center gap-1 ${t.accentBg} ${t.accentHover}`}
                    >
                      <Plus className="w-3.5 h-3.5" /> Add
                    </button>
                  </form>
                )}

                <div className="space-y-2">
                  {filteredTasks.map((task) => (
                    <div
                      key={task.id}
                      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl ${t.surfaceAlt} border ${t.border}`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`text-[11px] font-mono ${t.accentText}`}>{task.id}</span>
                          <span className="text-xs font-semibold">{task.title}</span>
                        </div>
                        <div className={`text-[11px] ${t.muted} mt-0.5`}>
                          Module: {task.module} • Assignee: {task.assignee} • Priority: {task.priority}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-start sm:self-center">
                        <button
                          onClick={() => toggleTaskStatus(task)}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${
                            task.status === 'Completed'
                              ? 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30'
                              : task.status === 'In Progress'
                              ? 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30'
                              : 'bg-amber-500/15 text-amber-500 border-amber-500/30'
                          }`}
                        >
                          {task.status}
                        </button>
                        {role === 'Admin' && (
                          <button
                            onClick={() => deleteTask(task.id)}
                            className={`p-1 rounded-lg ${t.muted} hover:text-rose-500`}
                            title="Delete Task"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* MODULE 1: INTAKE */}
          {activeTab === 'intake' && (
            <div className={`${t.surface} border ${t.border} ${pad} rounded-2xl space-y-4`}>
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold flex items-center gap-2">
                  <Inbox className={`w-5 h-5 ${t.accentText}`} /> Module 1: Omnichannel Intake
                </h2>
                <span className="text-[11px] px-2 py-0.5 rounded bg-amber-500/15 text-amber-500 font-medium">
                  Simulated AI Classifier
                </span>
              </div>

              <div className="flex gap-2">
                {['Enterprise Portal', 'Support Email', 'WhatsApp Ops'].map((ch) => (
                  <button
                    key={ch}
                    onClick={() => setIntakeChannel(ch)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border ${
                      intakeChannel === ch ? t.accentSoft : `${t.border} ${t.surfaceAlt}`
                    }`}
                  >
                    {ch}
                  </button>
                ))}
              </div>

              <textarea
                rows={3}
                value={intakeInput}
                onChange={(e) => setIntakeInput(e.target.value)}
                className={`w-full p-3 rounded-xl text-xs border ${t.border} ${t.surfaceAlt} focus:outline-none`}
              />

              <button
                onClick={runTriageDemo}
                className={`px-4 py-2.5 rounded-xl text-xs font-semibold text-white flex items-center gap-2 ${t.accentBg} ${t.accentHover}`}
              >
                <Sparkles className="w-4 h-4" /> Classify & Push Task to Database
              </button>

              {triageResult && (
                <div className={`p-4 rounded-xl border ${t.border} ${t.surfaceAlt} grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs`}>
                  <div><span className={t.muted}>Channel:</span> <div className="font-semibold">{triageResult.channel}</div></div>
                  <div><span className={t.muted}>Intent:</span> <div className="font-semibold">{triageResult.intent}</div></div>
                  <div><span className={t.muted}>Confidence:</span> <div className="font-semibold text-amber-500">{triageResult.confidence}</div></div>
                  <div><span className={t.muted}>Routed Queue:</span> <div className="font-semibold text-emerald-500">{triageResult.routedTo}</div></div>
                </div>
              )}
            </div>
          )}

          {/* MODULE 2: DOC OCR */}
          {activeTab === 'ocr' && (
            <div className={`${t.surface} border ${t.border} ${pad} rounded-2xl space-y-4`}>
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold flex items-center gap-2">
                  <FileText className={`w-5 h-5 ${t.accentText}`} /> Module 2: Document OCR
                </h2>
                <span className="text-[11px] px-2 py-0.5 rounded bg-amber-500/15 text-amber-500 font-medium">
                  Simulated OCR Engine
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <select
                  value={selectedDoc}
                  onChange={(e) => setSelectedDoc(e.target.value)}
                  className={`flex-1 px-3 py-2.5 rounded-xl text-xs border ${t.border} ${t.surfaceAlt} focus:outline-none`}
                >
                  <option value="MSA_Apex_Logistics_2026.pdf" className="text-slate-900">Sample: MSA_Apex_Logistics_2026.pdf</option>
                  <option value="Vendor_KYC_Packet_882.pdf" className="text-slate-900">Sample: Vendor_KYC_Packet_882.pdf</option>
                </select>
                <button
                  onClick={runOcrDemo}
                  disabled={ocrScanning}
                  className={`px-4 py-2.5 rounded-xl text-xs font-semibold text-white flex items-center justify-center gap-2 ${t.accentBg} ${t.accentHover}`}
                >
                  <FileCheck2 className="w-4 h-4" />
                  {ocrScanning ? 'Simulating OCR...' : 'Extract Fields (Mock OCR)'}
                </button>
              </div>

              {ocrOutput && (
                <div className={`p-4 rounded-xl border ${t.border} ${t.surfaceAlt} space-y-2 text-xs`}>
                  <div className="flex justify-between"><span className={t.muted}>Document Type:</span><span className="font-semibold">{ocrOutput.docType}</span></div>
                  <div className="flex justify-between"><span className={t.muted}>Counterparty:</span><span className="font-semibold">{ocrOutput.entity}</span></div>
                  <div className="flex justify-between"><span className={t.muted}>GSTIN (PII Masked):</span><span className="font-mono font-semibold text-emerald-500">{ocrOutput.taxId}</span></div>
                  <div className="flex justify-between"><span className={t.muted}>Contract Value:</span><span className="font-semibold">{ocrOutput.totalValue}</span></div>
                  <div className="flex justify-between"><span className={t.muted}>Audit Check:</span><span className="font-semibold text-emerald-500">{ocrOutput.anomalies}</span></div>
                </div>
              )}
            </div>
          )}

          {/* MODULE 3: VOICE */}
          {activeTab === 'voice' && (
            <div className={`${t.surface} border ${t.border} ${pad} rounded-2xl space-y-4`}>
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold flex items-center gap-2">
                  <PhoneCall className={`w-5 h-5 ${t.accentText}`} /> Module 3: Voice & Comms
                </h2>
                <span className="text-[11px] px-2 py-0.5 rounded bg-amber-500/15 text-amber-500 font-medium">
                  No Live PSTN / SIP Carrier
                </span>
              </div>

              <div className={`p-4 rounded-xl border ${t.border} ${t.surfaceAlt} space-y-3`}>
                <input
                  type="text"
                  value={piiMasked ? '+91 80 **** 8840' : dialNumber}
                  readOnly={piiMasked}
                  onChange={(e) => setDialNumber(e.target.value)}
                  className={`w-full px-3 py-2 rounded-lg border ${t.border} ${t.surface} font-mono text-xs`}
                />
                <div className="flex items-center gap-2">
                  {callState === 'idle' || callState === 'logged' ? (
                    <button
                      onClick={triggerCallDemo}
                      className="px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 flex items-center gap-2"
                    >
                      <PhoneCall className="w-4 h-4" /> Start Simulated Call
                    </button>
                  ) : (
                    <button
                      onClick={endCallDemo}
                      className="px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 flex items-center gap-2"
                    >
                      <PhoneOff className="w-4 h-4" /> End & Log Disposition
                    </button>
                  )}
                  <span className="text-xs font-medium capitalize px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-500">
                    State: {callState}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* MODULE 4: WORKFLOWS */}
          {activeTab === 'workflow' && (
            <div className={`${t.surface} border ${t.border} ${pad} rounded-2xl space-y-4`}>
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold flex items-center gap-2">
                  <Workflow className={`w-5 h-5 ${t.accentText}`} /> Module 4: Workflow Engine
                </h2>
                <span className={`text-[11px] ${t.muted}`}>Admin-only toggle</span>
              </div>

              <div className="space-y-2">
                {rules.map((r) => (
                  <div key={r.id} className={`flex items-center justify-between p-3 rounded-xl border ${t.border} ${t.surfaceAlt}`}>
                    <div className="text-xs">
                      <span className={`font-mono mr-2 ${t.accentText}`}>{r.id}</span>
                      <span className="font-medium">{r.name}</span>
                    </div>
                    <button
                      onClick={() => toggleRule(r.id)}
                      className={`px-3 py-1 rounded-full text-[11px] font-semibold ${
                        r.active
                          ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30'
                          : 'bg-slate-500/15 text-slate-400 border border-slate-500/30'
                      }`}
                    >
                      {r.active ? 'Enabled' : 'Paused'}
                    </button>
                  </div>
                ))}
              </div>

              <div className={`p-3 rounded-xl border ${t.border} ${t.surfaceAlt} space-y-1.5`}>
                <div className="text-xs font-semibold flex items-center gap-1.5">
                  <Terminal className={`w-3.5 h-3.5 ${t.accentText}`} /> Execution Trace
                </div>
                {workflowLog.map((entry, idx) => (
                  <div key={idx} className={`text-[11px] font-mono ${t.muted}`}>{entry}</div>
                ))}
              </div>
            </div>
          )}

          {/* MODULE 5: SECURITY & AUDIT VAULT */}
          {activeTab === 'security' && (
            <div className={`${t.surface} border ${t.border} ${pad} rounded-2xl space-y-4`}>
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold flex items-center gap-2">
                  <ShieldCheck className={`w-5 h-5 ${t.accentText}`} /> Module 5: Security & Audit Vault
                </h2>
                <span className="text-[11px] text-emerald-500 font-semibold">
                  {dbStatus === 'live' ? 'Persisted in Postgres' : 'Local Session'}
                </span>
              </div>

              <div className="space-y-2">
                {auditLogs.map((log, i) => (
                  <div
                    key={i}
                    className={`flex flex-col sm:flex-row sm:items-center justify-between gap-1 p-2.5 rounded-xl border ${t.border} ${t.surfaceAlt} text-xs`}
                  >
                    <div>
                      <span className={`font-mono text-[11px] mr-2 ${t.muted}`}>{log.logged_at}</span>
                      <span className="font-semibold">{log.actor}:</span> <span>{log.event}</span>
                    </div>
                    <span
                      className={`self-start sm:self-center px-2 py-0.5 rounded text-[10px] font-semibold ${
                        log.status === 'Denied' ? 'bg-rose-500/15 text-rose-500' : 'bg-emerald-500/15 text-emerald-500'
                      }`}
                    >
                      {log.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Floating Mobile Bottom Navigation Dock */}
      <nav className={`md:hidden fixed bottom-3 inset-x-3 z-30 ${t.surface} border ${t.border} rounded-2xl shadow-2xl grid grid-cols-6 py-2 px-1`}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center py-1 rounded-xl text-[10px] font-medium transition ${
                active ? t.accentText : t.muted
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span className="truncate max-w-full px-0.5">{item.label.replace(/^\d+\.\s/, '')}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}