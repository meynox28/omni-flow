import React, { useState } from 'react';
import {
  LayoutDashboard,
  Inbox,
  FileText,
  PhoneCall,
  Workflow,
  ShieldCheck,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Eye,
  EyeOff,
  Lock,
  Play,
  ArrowRight,
  UserCheck,
  Sparkles,
  RefreshCw,
  CheckSquare,
  Palette,
  Sliders,
  Plus,
  Building2,
  Activity,
  Terminal,
  PhoneOff,
  FileCheck2,
  X
} from 'lucide-react';

const THEMES = {
  obsidian: {
    name: 'Obsidian Indigo',
    bg: 'bg-slate-950',
    surface: 'bg-slate-900',
    surfaceAlt: 'bg-slate-950/70',
    border: 'border-slate-800',
    text: 'text-slate-100',
    muted: 'text-slate-400',
    accentBg: 'bg-indigo-600',
    accentHover: 'hover:bg-indigo-500',
    accentText: 'text-indigo-400',
    accentSoft: 'bg-indigo-500/15 border-indigo-500/30 text-indigo-300',
    badge: 'bg-indigo-600 text-white',
    isLight: false,
  },
  emerald: {
    name: 'Cyber Emerald',
    bg: 'bg-zinc-950',
    surface: 'bg-zinc-900',
    surfaceAlt: 'bg-zinc-950/70',
    border: 'border-zinc-800',
    text: 'text-zinc-100',
    muted: 'text-zinc-400',
    accentBg: 'bg-emerald-600',
    accentHover: 'hover:bg-emerald-500',
    accentText: 'text-emerald-400',
    accentSoft: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300',
    badge: 'bg-emerald-600 text-white',
    isLight: false,
  },
  daylight: {
    name: 'Daylight Executive',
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
    isLight: true,
  },
};

const INITIAL_TASKS = [
  { id: 'TSK-104', title: 'Verify Vendor KYC Packet #882', module: 'Doc Intel', status: 'In Progress', priority: 'High', assignee: 'A. Sharma' },
  { id: 'TSK-105', title: 'Route Enterprise Escalation Call', module: 'Voice Comms', status: 'Pending', priority: 'Critical', assignee: 'R. Verma' },
  { id: 'TSK-106', title: 'Approve Q4 Compliance Audit Log', module: 'Audit Vault', status: 'Completed', priority: 'Normal', assignee: 'S. Iyer' },
  { id: 'TSK-107', title: 'Auto-Triage Inbound Claims Batch', module: 'Intake', status: 'In Progress', priority: 'High', assignee: 'System Bot' },
];

export default function App() {
  // Personalization State
  const [workspaceName, setWorkspaceName] = useState('OMNI FLOW');
  const [operatorName, setOperatorName] = useState('Lead Architect');
  const [themeKey, setThemeKey] = useState('obsidian');
  const [compactCards, setCompactCards] = useState(false);
  const [showPersonalizer, setShowPersonalizer] = useState(false);

  const t = THEMES[themeKey];

  // Core App State
  const [activeTab, setActiveTab] = useState('dashboard');
  const [role, setRole] = useState('Admin');
  const [piiMasked, setPiiMasked] = useState(true);
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  // Module 1: Intake & Triage
  const [intakeInput, setIntakeInput] = useState(
    'Client ID: 9482-IND | Request: Urgent SLA breach review on invoice #INV-2026-89.'
  );
  const [triageResult, setTriageResult] = useState(null);

  // Module 2: Document OCR Simulation
  const [selectedDoc, setSelectedDoc] = useState('MSA_Apex_Logistics_2026.pdf');
  const [ocrScanning, setOcrScanning] = useState(false);
  const [ocrOutput, setOcrOutput] = useState(null);

  // Module 3: Voice & Comms Simulation
  const [dialNumber, setDialNumber] = useState('+91 80 4129 8840');
  const [callState, setCallState] = useState('idle');

  // Module 4: Workflow Engine
  const [rules, setRules] = useState([
    { id: 'R-01', name: 'Auto-escalate Critical SLA Tickets > 30m', active: true },
    { id: 'R-02', name: 'Push Verified OCR JSON to ERP Webhook', active: true },
    { id: 'R-03', name: 'Redact Aadhaar/PAN/GSTIN before Audit Export', active: true },
  ]);
  const [workflowLog, setWorkflowLog] = useState([
    '09:42 AM — Triggered SLA Escalation Rule #R-01',
    '10:15 AM — Synced OCR JSON payload to Unified Task Queue',
  ]);

  // Module 5: Security & Audit Log
  const [auditLogs, setAuditLogs] = useState([
    { time: '10:22 AM', actor: 'Admin', event: 'Viewed Unified Dashboard KPIs', status: 'Allowed' },
    { time: '09:58 AM', actor: 'System', event: 'PII Redaction Mask Verified (29AABCU****R1ZM)', status: 'Enforced' },
  ]);

  const addAudit = (event, status = 'Allowed') => {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setAuditLogs((prev) => [{ time, actor: `${operatorName} (${role})`, event, status }, ...prev]);
  };

  const maskData = (raw, masked) => (piiMasked ? masked : raw);

  const handleAddTask = (e) => {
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
    setTasks([created, ...tasks]);
    setNewTaskTitle('');
    addAudit(`Created task ${created.id}: ${created.title}`);
  };

  const toggleTaskStatus = (id) => {
    if (role === 'Auditor') {
      addAudit(`Blocked status update on ${id} (Auditor read-only)`, 'Denied');
      return;
    }
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task;
        const next =
          task.status === 'Pending'
            ? 'In Progress'
            : task.status === 'In Progress'
            ? 'Completed'
            : 'Pending';
        addAudit(`Updated ${id} status -> ${next}`);
        return { ...task, status: next };
      })
    );
  };

  const runTriageDemo = () => {
    if (role === 'Auditor') {
      addAudit('Blocked Intake Triage execution (Auditor role)', 'Denied');
      return;
    }
    setTriageResult({
      intent: 'SLA Dispute & Billing Escalation',
      confidence: '94.2% (Local Rule Classifier)',
      routedTo: 'Tier-2 Finance Ops',
      slaWindow: '2 Hours',
    });
    const newId = `TSK-${Math.floor(200 + Math.random() * 700)}`;
    setTasks((prev) => [
      {
        id: newId,
        title: 'SLA Dispute: #INV-2026-89',
        module: 'Intake',
        status: 'Pending',
        priority: 'Critical',
        assignee: 'Tier-2 Ops',
      },
      ...prev,
    ]);
    addAudit(`Simulated Intake Triage -> Created ${newId}`);
  };

  const runOcrDemo = () => {
    if (role === 'Auditor') {
      addAudit('Blocked OCR Scan execution (Auditor role)', 'Denied');
      return;
    }
    setOcrScanning(true);
    setOcrOutput(null);
    setTimeout(() => {
      setOcrScanning(false);
      setOcrOutput({
        fileName: selectedDoc,
        docType: 'Master Service Agreement (Simulated OCR)',
        entity: 'Apex Logistics Pvt Ltd',
        taxId: maskData('29AABCU9603R1ZM', '29AABCU****R1ZM'),
        totalValue: '₹14,80,000',
        anomalies: '0 Clause Conflicts Detected',
      });
      addAudit(`Simulated OCR extraction on ${selectedDoc}`);
    }, 800);
  };

  const triggerCallDemo = () => {
    if (role === 'Auditor') {
      addAudit('Blocked SIP Dialer attempt (Auditor role)', 'Denied');
      return;
    }
    setCallState('dialing');
    setTimeout(() => setCallState('connected'), 900);
    addAudit(`Initiated simulated SIP bridge to ${maskData(dialNumber, '+91 80 **** 8840')}`);
  };

  const endCallDemo = () => {
    setCallState('logged');
    const stamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setWorkflowLog((prev) => [
      `${stamp} — Simulated SIP Call (${maskData(dialNumber, '+91 80 **** 8840')}) archived`,
      ...prev,
    ]);
    addAudit('Completed simulated SIP call & logged disposition');
  };

  const toggleRule = (ruleId) => {
    if (role !== 'Admin') {
      addAudit(`Blocked Rule ${ruleId} toggle (Requires Admin)`, 'Denied');
      return;
    }
    setRules((prev) =>
      prev.map((r) => (r.id === ruleId ? { ...r, active: !r.active } : r))
    );
    addAudit(`Toggled automation rule ${ruleId}`);
  };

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
              <span className={`text-[11px] ${t.muted}`}>Operator: {operatorName}</span>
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
                    active
                      ? `${t.accentBg} text-white shadow-sm`
                      : `${t.muted} hover:opacity-90`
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
            onClick={() => setShowPersonalizer(true)}
            className={`w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold border ${t.border} ${t.surfaceAlt} hover:opacity-90 transition`}
          >
            <Palette className={`w-4 h-4 ${t.accentText}`} />
            Customize UI & Brand
          </button>

          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-500 space-y-1">
            <div className="font-semibold flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" /> Prototype Simulation
            </div>
            <p className="opacity-85 leading-relaxed text-[11px]">
              External AI models, OCR engines & PSTN lines are disconnected and clearly simulated.
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col pb-20 md:pb-0 min-w-0">
        {/* Top Security & Personalization Bar */}
        <header className={`sticky top-0 z-20 ${t.surface} border-b ${t.border} px-4 py-3 flex flex-wrap items-center justify-between gap-2`}>
          <div className="flex items-center gap-2 md:hidden min-w-0">
            <div className={`h-8 w-8 rounded-lg ${t.accentBg} flex items-center justify-center font-bold text-xs text-white shrink-0`}>
              {workspaceName.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="font-bold text-sm leading-tight truncate">{workspaceName}</div>
              <div className="text-[10px] text-amber-500 font-medium">Simulated APIs • Local Build</div>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-500 border border-amber-500/30 font-medium">
              Simulation Mode: External AI / OCR / Telephony Not Connected
            </span>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <button
              onClick={() => setShowPersonalizer(true)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border ${t.border} ${t.surfaceAlt}`}
              title="Customize Theme & Workspace"
            >
              <Palette className={`w-3.5 h-3.5 ${t.accentText}`} />
              <span className="hidden sm:inline">Theme</span>
            </button>

            <button
              onClick={() => setPiiMasked(!piiMasked)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition ${
                piiMasked
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-500'
              }`}
              title="Toggle PII Redaction"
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
                  addAudit(`Switched active RBAC role to ${e.target.value}`);
                }}
                className="bg-transparent text-xs font-medium focus:outline-none"
              >
                <option value="Admin" className="text-slate-900">Admin</option>
                <option value="Operator" className="text-slate-900">Operator</option>
                <option value="Auditor" className="text-slate-900">Auditor (Read-Only)</option>
              </select>
            </div>
          </div>
        </header>

        {/* Personalization Drawer / Modal */}
        {showPersonalizer && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className={`${t.surface} border ${t.border} rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl`}>
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-base flex items-center gap-2">
                  <Palette className={`w-4 h-4 ${t.accentText}`} /> Personalize Workspace UI
                </h3>
                <button onClick={() => setShowPersonalizer(false)} className={`p-1 rounded-lg ${t.muted}`}>
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className={`block font-medium mb-1 ${t.muted}`}>Workspace / App Title</label>
                  <input
                    type="text"
                    value={workspaceName}
                    onChange={(e) => setWorkspaceName(e.target.value || 'OMNI FLOW')}
                    className={`w-full px-3 py-2 rounded-lg border ${t.border} ${t.surfaceAlt} focus:outline-none`}
                  />
                </div>

                <div>
                  <label className={`block font-medium mb-1 ${t.muted}`}>Operator Display Name</label>
                  <input
                    type="text"
                    value={operatorName}
                    onChange={(e) => setOperatorName(e.target.value || 'Operator')}
                    className={`w-full px-3 py-2 rounded-lg border ${t.border} ${t.surfaceAlt} focus:outline-none`}
                  />
                </div>

                <div>
                  <label className={`block font-medium mb-1.5 ${t.muted}`}>Color Theme</label>
                  <div className="grid grid-cols-3 gap-2">
                    {Object.entries(THEMES).map(([key, val]) => (
                      <button
                        key={key}
                        onClick={() => setThemeKey(key)}
                        className={`p-2.5 rounded-xl border text-left transition ${
                          themeKey === key ? `${t.accentSoft} font-semibold` : `${t.border} ${t.surfaceAlt}`
                        }`}
                      >
                        <div className="text-[11px]">{val.name}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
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
                onClick={() => setShowPersonalizer(false)}
                className={`w-full py-2.5 rounded-xl font-semibold text-xs text-white ${t.accentBg} ${t.accentHover}`}
              >
                Apply & Close
              </button>
            </div>
          </div>
        )}

        {/* Main Workspace Container */}
        <main className="flex-1 p-4 md:p-6 max-w-5xl w-full mx-auto space-y-5">
          {/* OVERVIEW DASHBOARD */}
          {activeTab === 'dashboard' && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className={`${t.surface} border ${t.border} ${pad} rounded-2xl`}>
                  <div className={`text-xs ${t.muted}`}>Active Modules</div>
                  <div className="text-2xl font-bold mt-1">5 / 5</div>
                  <div className="text-[11px] text-emerald-500 mt-1">Unified Core Ready</div>
                </div>
                <div className={`${t.surface} border ${t.border} ${pad} rounded-2xl`}>
                  <div className={`text-xs ${t.muted}`}>Open Tasks</div>
                  <div className="text-2xl font-bold mt-1">
                    {tasks.filter((item) => item.status !== 'Completed').length}
                  </div>
                  <div className={`text-[11px] ${t.accentText} mt-1`}>Tap badge to cycle</div>
                </div>
                <div className={`${t.surface} border ${t.border} ${pad} rounded-2xl`}>
                  <div className={`text-xs ${t.muted}`}>Access Level</div>
                  <div className="text-2xl font-bold mt-1 text-emerald-500">{role}</div>
                  <div className={`text-[11px] ${t.muted} mt-1`}>PII: {piiMasked ? 'Redacted' : 'Visible'}</div>
                </div>
                <div className={`${t.surface} border ${t.border} ${pad} rounded-2xl`}>
                  <div className={`text-xs ${t.muted}`}>External APIs</div>
                  <div className="text-2xl font-bold mt-1 text-amber-500">Mocked</div>
                  <div className="text-[11px] text-amber-500/80 mt-1">No live AI/OCR/SIP</div>
                </div>
              </div>

              {/* 5 Module Quick Launch Grid */}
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

              {/* Shared Cross-Module Task Tracker */}
              <div className={`${t.surface} border ${t.border} ${pad} rounded-2xl space-y-3`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold flex items-center gap-2">
                    <CheckSquare className={`w-4 h-4 ${t.accentText}`} /> Shared Task Queue
                  </h2>
                  <span className={`text-[11px] ${t.muted}`}>
                    {role === 'Auditor' ? 'Read-Only (Auditor)' : 'Tap status pill to progress'}
                  </span>
                </div>

                {role !== 'Auditor' && (
                  <form onSubmit={handleAddTask} className="flex gap-2">
                    <input
                      type="text"
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      placeholder="Add new operational task..."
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
                  {tasks.map((task) => (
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

                      <button
                        onClick={() => toggleTaskStatus(task.id)}
                        className={`self-start sm:self-center px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${
                          task.status === 'Completed'
                            ? 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30'
                            : task.status === 'In Progress'
                            ? 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30'
                            : 'bg-amber-500/15 text-amber-500 border-amber-500/30'
                        }`}
                      >
                        {task.status}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* MODULE 1: INTAKE & TRIAGE */}
          {activeTab === 'intake' && (
            <div className={`${t.surface} border ${t.border} ${pad} rounded-2xl space-y-4`}>
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold flex items-center gap-2">
                  <Inbox className={`w-5 h-5 ${t.accentText}`} /> Module 1: Omnichannel Intake & Triage
                </h2>
                <span className="text-[11px] px-2 py-0.5 rounded bg-amber-500/15 text-amber-500 font-medium">
                  Simulated AI Classifier
                </span>
              </div>
              <p className={`text-xs ${t.muted}`}>
                Demonstrates intent extraction and automatic queue routing. Live LLM APIs are intentionally disconnected in this build.
              </p>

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
                <Sparkles className="w-4 h-4" /> Run Simulated Triage & Push to Queue
              </button>

              {triageResult && (
                <div className={`p-4 rounded-xl border ${t.border} ${t.surfaceAlt} grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs`}>
                  <div>
                    <span className={t.muted}>Detected Intent:</span>
                    <div className="font-semibold mt-0.5">{triageResult.intent}</div>
                  </div>
                  <div>
                    <span className={t.muted}>Classifier Confidence:</span>
                    <div className="font-semibold text-amber-500 mt-0.5">{triageResult.confidence}</div>
                  </div>
                  <div>
                    <span className={t.muted}>Auto-Routed Queue:</span>
                    <div className="font-semibold mt-0.5">{triageResult.routedTo}</div>
                  </div>
                  <div>
                    <span className={t.muted}>SLA Target:</span>
                    <div className="font-semibold text-emerald-500 mt-0.5">{triageResult.slaWindow}</div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* MODULE 2: DOCUMENT INTELLIGENCE & OCR */}
          {activeTab === 'ocr' && (
            <div className={`${t.surface} border ${t.border} ${pad} rounded-2xl space-y-4`}>
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold flex items-center gap-2">
                  <FileText className={`w-5 h-5 ${t.accentText}`} /> Module 2: Document Intelligence & OCR
                </h2>
                <span className="text-[11px] px-2 py-0.5 rounded bg-amber-500/15 text-amber-500 font-medium">
                  Simulated OCR Pipeline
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
                  {ocrScanning ? 'Simulating Extraction...' : 'Extract Fields (Mock OCR)'}
                </button>
              </div>

              {ocrOutput && (
                <div className={`p-4 rounded-xl border ${t.border} ${t.surfaceAlt} space-y-2 text-xs`}>
                  <div className="flex justify-between">
                    <span className={t.muted}>Document Type:</span>
                    <span className="font-semibold">{ocrOutput.docType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className={t.muted}>Counterparty:</span>
                    <span className="font-semibold">{ocrOutput.entity}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className={t.muted}>GSTIN / Tax ID (PII Aware):</span>
                    <span className="font-mono font-semibold text-emerald-500">{ocrOutput.taxId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className={t.muted}>Contract Value:</span>
                    <span className="font-semibold">{ocrOutput.totalValue}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className={t.muted}>Validation Check:</span>
                    <span className="font-semibold text-emerald-500">{ocrOutput.anomalies}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* MODULE 3: VOICE & TELEPHONY DISPATCH */}
          {activeTab === 'voice' && (
            <div className={`${t.surface} border ${t.border} ${pad} rounded-2xl space-y-4`}>
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold flex items-center gap-2">
                  <PhoneCall className={`w-5 h-5 ${t.accentText}`} /> Module 3: Voice & Comms Bridge
                </h2>
                <span className="text-[11px] px-2 py-0.5 rounded bg-amber-500/15 text-amber-500 font-medium">
                  No Live PSTN / SIP Carrier
                </span>
              </div>

              <div className={`p-4 rounded-xl border ${t.border} ${t.surfaceAlt} space-y-3`}>
                <div className="text-xs">
                  <label className={`block mb-1 ${t.muted}`}>Target Enterprise Number</label>
                  <input
                    type="text"
                    value={piiMasked ? '+91 80 **** 8840' : dialNumber}
                    readOnly={piiMasked}
                    onChange={(e) => setDialNumber(e.target.value)}
                    className={`w-full px-3 py-2 rounded-lg border ${t.border} ${t.surface} font-mono text-xs`}
                  />
                </div>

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

          {/* MODULE 4: AUTOMATION WORKFLOW ENGINE */}
          {activeTab === 'workflow' && (
            <div className={`${t.surface} border ${t.border} ${pad} rounded-2xl space-y-4`}>
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold flex items-center gap-2">
                  <Workflow className={`w-5 h-5 ${t.accentText}`} /> Module 4: Workflow Orchestration
                </h2>
                <span className={`text-[11px] ${t.muted}`}>Admin-only rule toggling</span>
              </div>

              <div className="space-y-2">
                {rules.map((r) => (
                  <div
                    key={r.id}
                    className={`flex items-center justify-between p-3 rounded-xl border ${t.border} ${t.surfaceAlt}`}
                  >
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
                  <div key={idx} className={`text-[11px] font-mono ${t.muted}`}>
                    {entry}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MODULE 5: SECURITY & AUDIT VAULT */}
          {activeTab === 'security' && (
            <div className={`${t.surface} border ${t.border} ${pad} rounded-2xl space-y-4`}>
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold flex items-center gap-2">
                  <ShieldCheck className={`w-5 h-5 ${t.accentText}`} /> Module 5: Security Controls & Audit Vault
                </h2>
                <span className="text-[11px] text-emerald-500 font-semibold">RBAC Enforced</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className={`p-3 rounded-xl border ${t.border} ${t.surfaceAlt}`}>
                  <div className={t.muted}>Current Session Role</div>
                  <div className="font-bold text-sm mt-0.5">{role}</div>
                </div>
                <div className={`p-3 rounded-xl border ${t.border} ${t.surfaceAlt}`}>
                  <div className={t.muted}>PII Redaction Filter</div>
                  <div className="font-bold text-sm mt-0.5">{piiMasked ? 'Active (Masked)' : 'Disabled'}</div>
                </div>
                <div className={`p-3 rounded-xl border ${t.border} ${t.surfaceAlt}`}>
                  <div className={t.muted}>External Connectors</div>
                  <div className="font-bold text-sm mt-0.5 text-amber-500">Sandboxed / Offline</div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold">Immutable Session Audit Trail</div>
                {auditLogs.map((log, i) => (
                  <div
                    key={i}
                    className={`flex flex-col sm:flex-row sm:items-center justify-between gap-1 p-2.5 rounded-xl border ${t.border} ${t.surfaceAlt} text-xs`}
                  >
                    <div>
                      <span className={`font-mono text-[11px] mr-2 ${t.muted}`}>{log.time}</span>
                      <span className="font-semibold">{log.actor}:</span> <span>{log.event}</span>
                    </div>
                    <span
                      className={`self-start sm:self-center px-2 py-0.5 rounded text-[10px] font-semibold ${
                        log.status === 'Denied'
                          ? 'bg-rose-500/15 text-rose-500'
                          : 'bg-emerald-500/15 text-emerald-500'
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

      {/* Mobile Bottom Navigation Bar */}
      <nav className={`md:hidden fixed bottom-0 inset-x-0 z-30 ${t.surface} border-t ${t.border} grid grid-cols-6 py-1.5 px-1`}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center py-1 rounded-lg text-[10px] font-medium transition ${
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
