import React, { useState, useEffect, useMemo } from 'react';
import { createClient } from '@supabase/supabase-js';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import LiveCvCamera from './components/LiveCvCamera';
import CustomFormModal from './components/CustomFormModal';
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
  Trash2,
  CheckSquare,
  Plus,
  Flag,
  WifiOff,
  CloudUpload,
  FileScan,
  ClipboardCheck,
  KeyRound,
  FileText,
  ScanLine,
  Printer,
  Image as ImageIcon,
  Download,
} from 'lucide-react';

const DEFAULT_SUPABASE_URL = 'https://lqtujjntgavgadnbgfyj.supabase.co';
const DEFAULT_SUPABASE_KEY = 'sb_publishable_JNdRj7FV34qyEDkj4FDSqA_aUu-jRgu';
const DEFAULT_GEMINI_KEY = 'YOUR_GEMINI_API_KEY';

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
    privacyNotice:
      'Privacy Guarantee: Any photo or document you scan is processed strictly in temporary memory to extract text or prepare your hardcopy guide and is immediately deleted. Only text answers are saved. Do you accept?',
  },
  'hi-IN': {
    label: 'हिन्दी (Hindi)',
    privacyNotice:
      'गोपनीयता सूचना: आपके द्वारा स्कैन की गई कोई भी फ़ोटो या दस्तावेज़ केवल अस्थायी मेमोरी में पढ़ा जाएगा और तुरंत हटा दिया जाएगा। केवल भरे गए उत्तर सहेजे जाएंगे। क्या आप सहमत हैं?',
  },
  'kn-IN': {
    label: 'ಕನ್ನಡ (Kannada)',
    privacyNotice:
      'ಗೌಪ್ಯತಾ ಖಾತರಿ: ನೀವು ಸ್ಕ್ಯಾನ್ ಮಾಡುವ ಯಾವುದೇ ಫೋಟೋ ಅಥವಾ ದಾಖಲೆಯನ್ನು ತಾತ್ಕಾಲಿಕ ಮೆಮೊರಿಯಲ್ಲಿ ಮಾತ್ರ ಓದಿ ತಕ್ಷಣವೇ ಅಳಿಸಲಾಗುತ್ತದೆ. ಪಠ್ಯ ವಿವರಗಳನ್ನು ಮಾತ್ರ ಉಳಿಸಲಾಗುತ್ತದೆ. ನೀವು ಒಪ್ಪುತ್ತೀರಾ?',
  },
};

export default function App() {
  const [cvTargetMode, setCvTargetMode] = useState(null); // 'direct' | 'blank' | 'supporting' | null
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [printRecord, setPrintRecord] = useState(null);

  const [workspaceName, setWorkspaceName] = useState(() => localStorage.getItem('of_name') || 'OMNI FLOW');
  const [reviewerName, setReviewerName] = useState(() => localStorage.getItem('of_op') || 'Field Officer');
  const [themeKey, setThemeKey] = useState(() => localStorage.getItem('of_theme') || 'obsidian');
  const [sbUrl, setSbUrl] = useState(() => localStorage.getItem('of_sb_url') || DEFAULT_SUPABASE_URL);
  const [sbKey, setSbKey] = useState(() => localStorage.getItem('of_sb_key') || DEFAULT_SUPABASE_KEY);
  const [geminiKey, setGeminiKey] = useState(() => localStorage.getItem('of_gemini_key') || DEFAULT_GEMINI_KEY);
  const [showSettings, setShowSettings] = useState(false);

  const t = THEMES[themeKey] || THEMES.obsidian;

  useEffect(() => {
    localStorage.setItem('of_name', workspaceName);
    localStorage.setItem('of_op', reviewerName);
    localStorage.setItem('of_theme', themeKey);
    localStorage.setItem('of_sb_url', sbUrl);
    localStorage.setItem('of_sb_key', sbKey);
    localStorage.setItem('of_gemini_key', geminiKey);
  }, [workspaceName, reviewerName, themeKey, sbUrl, sbKey, geminiKey]);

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

  const [intakeMode, setIntakeMode] = useState('doc_extract');

  const [voiceLang, setVoiceLang] = useState('en-IN');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [consentStatus, setConsentStatus] = useState('pending');

  const [formFields, setFormFields] = useState([]);
  const [detectedFormTitle, setDetectedFormTitle] = useState('');
  const [newFieldLabel, setNewFieldLabel] = useState('');
  const [newFieldValue, setNewFieldValue] = useState('');
  const [editingSubmissionId, setEditingSubmissionId] = useState(null);

  const [extractingDirect, setExtractingDirect] = useState(false);
  const [lastDirectSource, setLastDirectSource] = useState('');

  const [scanningBlankForm, setScanningBlankForm] = useState(false);
  const [requiredDocsList, setRequiredDocsList] = useState([]);
  const [scanningSupportingDoc, setScanningSupportingDoc] = useState(false);
  const [mergedDocCount, setMergedDocCount] = useState(0);
  const [hardcopyView, setHardcopyView] = useState(false);

  // In-memory only preview URL for Visual Filled Form Overlay (purged on reset/save/unmount)
  const [blankFormPreviewUrl, setBlankFormPreviewUrl] = useState(null);
  const [visualOverlayView, setVisualOverlayView] = useState(false);

  useEffect(() => {
    return () => {
      if (blankFormPreviewUrl) URL.revokeObjectURL(blankFormPreviewUrl);
    };
  }, [blankFormPreviewUrl]);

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
    { logged_at: 'Ready', actor: 'System', event: 'Dual-Mode Zero-Storage Form Engine & Visual Form Overlay Active', status: 'Allowed' },
  ]);

  useEffect(() => {
    localStorage.setItem('of_cached_subs', JSON.stringify(submissions));
  }, [submissions]);

  useEffect(() => {
    localStorage.setItem('of_offline_queue', JSON.stringify(offlineQueue));
  }, [offlineQueue]);

  const syncFromCloud = async () => {
    if (!supabase) {
      setDbStatus('offline');
      return;
    }
    setDbStatus('syncing');

    if (offlineQueue.length > 0) {
      const { error: pushErr } = await supabase.from('omni_form_submissions').upsert(offlineQueue);
      if (!pushErr) setOfflineQueue([]);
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

  const speakText = async (textToSpeak) => {
    setIsSpeaking(true);
    try {
      await TextToSpeech.speak({ text: textToSpeak, lang: voiceLang, rate: 0.95, pitch: 1.0 });
    } catch {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(textToSpeak);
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

  const readBackSummary = () => {
    const filledSummary = formFields
      .filter((f) => f.value.trim())
      .map((f) => {
        if (f.isSensitive && piiMasked && f.value.length >= 4) {
          return `${f.label}: ending in ${f.value.slice(-4)}`;
        }
        return `${f.label}: ${f.value}`;
      })
      .join('. ');
    if (filledSummary) {
      speakText(`Form summary for ${detectedFormTitle || 'your form'}. ${filledSummary}`);
    }
  };

  const resetActiveWorkspace = () => {
    if (blankFormPreviewUrl) {
      URL.revokeObjectURL(blankFormPreviewUrl);
      setBlankFormPreviewUrl(null);
    }
    setFormFields([]);
    setDetectedFormTitle('');
    setRequiredDocsList([]);
    setMergedDocCount(0);
    setLastDirectSource('');
    setHardcopyView(false);
    setVisualOverlayView(false);
    setEditingSubmissionId(null);
  };

  const handleModeSwitch = (newMode) => {
    if (newMode === intakeMode) return;
    setIntakeMode(newMode);
    resetActiveWorkspace();
  };

  const handleConsent = (accepted) => {
    stopGuidance();
    if (accepted) {
      setConsentStatus('accepted');
      recordAudit(`Citizen ACCEPTED zero-storage voice consent (${PRIVACY_SCRIPTS[voiceLang].label})`);
    } else {
      setConsentStatus('declined');
      resetActiveWorkspace();
      recordAudit('Citizen DECLINED consent — camera/upload locked & RAM cleared', 'Denied');
    }
  };

  const compressImageToBase64 = (file, maxWidth = 1280, quality = 0.75) => {
    if (file.type === 'application/pdf') {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve({ data: reader.result.split(',')[1], mimeType: 'application/pdf' });
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    }

    return new Promise((resolve, reject) => {
      const img = new Image();
      const objectUrl = URL.createObjectURL(file);

      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        let { width, height } = img;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        canvas.getContext('2d').drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        canvas.width = 0;
        canvas.height = 0;
        resolve({ data: dataUrl.split(',')[1], mimeType: 'image/jpeg' });
      };

      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        const reader = new FileReader();
        reader.onload = () => resolve({ data: reader.result.split(',')[1], mimeType: file.type || 'image/jpeg' });
        reader.onerror = reject;
        reader.readAsDataURL(file);
      };

      img.src = objectUrl;
    });
  };

  const callGeminiJson = async (file, promptText, responseSchema) => {
    const activeKey = (geminiKey || '').trim();
    if (!activeKey || activeKey === 'YOUR_GEMINI_API_KEY') {
      throw new Error('Please add your Gemini API Key in Settings (Key icon at top right).');
    }

    const { data: base64Data, mimeType } = await compressImageToBase64(file);

    const body = JSON.stringify({
      contents: [
        {
          parts: [{ text: promptText }, { inline_data: { mime_type: mimeType, data: base64Data } }],
        },
      ],
      generationConfig: {
        response_mime_type: 'application/json',
        response_schema: responseSchema,
      },
    });

    const models = ['gemini-3.8-flash', 'gemini-flash-latest'];
    let lastError = null;

    for (const model of models) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${activeKey}`;

      for (let attempt = 1; attempt <= 2; attempt++) {
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body,
        });

        if (response.ok) {
          const result = await response.json();
          const rawJson = result.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
          return JSON.parse(rawJson);
        }

        const errBody = await response.json().catch(() => ({}));
        const reason = errBody?.error?.message || `HTTP ${response.status}`;
        lastError = new Error(`Gemini API Error (${response.status}): ${reason}`);

        if (response.status === 503 || response.status === 429) {
          if (attempt < 2) {
            await new Promise((r) => setTimeout(r, attempt * 1500));
            continue;
          }
          break;
        }

        if (response.status === 404) break;
        throw lastError;
      }
    }

    throw lastError || new Error('Gemini API is temporarily busy. Please try again.');
  };

  const handleDirectDocumentScan = async (e, captureType) => {
    const file = e.target.files?.[0];
    if (!file || consentStatus !== 'accepted') return;

    setExtractingDirect(true);
    setEditingSubmissionId(null);
    setHardcopyView(false);
    setVisualOverlayView(false);

    try {
      const schema = {
        type: 'OBJECT',
        properties: {
          documentTitle: { type: 'STRING' },
          fields: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                label: { type: 'STRING' },
                value: { type: 'STRING' },
                isSensitive: { type: 'BOOLEAN' },
                needsReview: { type: 'BOOLEAN' },
              },
              required: ['label', 'value', 'isSensitive', 'needsReview'],
            },
          },
        },
        required: ['documentTitle', 'fields'],
      };

      const prompt =
        'Extract all factual fields from this document or ID card. ' +
        'Return a clean documentTitle and an array of fields with exact label, extracted value, ' +
        'isSensitive (true if national ID, PAN, passport, or bank account number), and needsReview (true if blurry or uncertain). ' +
        'Provide clear English labels while preserving exact names, numbers, and addresses.';

      const parsed = await callGeminiJson(file, prompt, schema);
      const docTitle = parsed.documentTitle || file.name || 'Scanned Document';
      setDetectedFormTitle(docTitle);
      setLastDirectSource(captureType === 'camera' ? 'Camera Photo' : file.name);

      const allocated = (parsed.fields || []).map((item, idx) => ({
        id: `fld_${Date.now()}_${idx}`,
        label: item.label || `Field ${idx + 1}`,
        value: item.value || '',
        status: item.needsReview || !item.value?.trim() ? 'flagged' : 'verified',
        isSensitive: Boolean(item.isSensitive),
        sourceDoc: docTitle,
      }));

      setFormFields(allocated);
      recordAudit(
        captureType === 'camera'
          ? `Direct Camera OCR allocated ${allocated.length} form boxes & purged photo`
          : `Direct Upload "${file.name}" allocated ${allocated.length} form boxes & purged file`
      );
    } catch (err) {
      alert(err.message || 'Could not extract fields from document.');
    } finally {
      e.target.value = '';
      setExtractingDirect(false);
    }
  };

  const handleBlankFormScan = async (e) => {
    const file = e.target.files?.[0];
    if (!file || consentStatus !== 'accepted') return;

    setScanningBlankForm(true);
    setEditingSubmissionId(null);
    setMergedDocCount(0);
    setHardcopyView(false);
    setVisualOverlayView(false);

    // Keep temporary in-memory preview for images so the user can see the filled overlay
    if (blankFormPreviewUrl) URL.revokeObjectURL(blankFormPreviewUrl);
    if (file.type?.startsWith('image/')) {
      setBlankFormPreviewUrl(URL.createObjectURL(file));
    } else {
      setBlankFormPreviewUrl(null);
    }

    try {
      const schema = {
        type: 'OBJECT',
        properties: {
          formTitle: { type: 'STRING' },
          requiredDocuments: {
            type: 'ARRAY',
            items: { type: 'STRING' },
          },
          formFields: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                label: { type: 'STRING' },
                isSensitive: { type: 'BOOLEAN' },
                prefilledValue: { type: 'STRING' },
                box_2d: {
                  type: 'ARRAY',
                  items: { type: 'NUMBER' },
                },
              },
              required: ['label', 'isSensitive'],
            },
          },
        },
        required: ['formTitle', 'requiredDocuments', 'formFields'],
      };

      const prompt =
        'Analyze this photo of a blank physical paper application form. ' +
        '1) Identify the exact formTitle printed at the top. ' +
        '2) List every blank field label printed on this physical form in exact top-to-bottom order so a user can copy answers onto the hardcopy paper form later. ' +
        '3) For each field, include box_2d as [ymin, xmin, ymax, xmax] normalized from 0 to 1000 indicating the blank answer box/line where the user should write the value. ' +
        '4) Determine which supporting documents the applicant must provide to fill out these fields (e.g., Government Photo ID, Income Certificate, Land Passbook, Bank Passbook, Marks Card). ' +
        '5) If any field on the form already has handwriting or text filled in, include it in prefilledValue, otherwise leave prefilledValue empty.';

      const parsed = await callGeminiJson(file, prompt, schema);
      const title = parsed.formTitle || 'Physical Paper Form';
      const reqDocs = parsed.requiredDocuments || ['Government Photo ID'];

      setDetectedFormTitle(title);
      setRequiredDocsList(reqDocs);

      const allocatedBoxes = (parsed.formFields || []).map((f, idx) => {
        const val = (f.prefilledValue || '').trim();
        return {
          id: `box_${Date.now()}_${idx}`,
          label: f.label || `Box ${idx + 1}`,
          value: val,
          status: val ? 'verified' : 'flagged',
          isSensitive: Boolean(f.isSensitive),
          sourceDoc: val ? 'Already on Paper Form' : '',
          box_2d: Array.isArray(f.box_2d) && f.box_2d.length === 4 ? f.box_2d : null,
        };
      });

      setFormFields(allocatedBoxes);
      recordAudit(`Scanned blank physical form "${title}" (${allocatedBoxes.length} boxes; temp RAM preview only)`);

      if (reqDocs.length > 0) {
        speakText(`Form detected: ${title}. Required documents: ${reqDocs.join(', ')}.`);
      }
    } catch (err) {
      alert(err.message || 'Failed to read physical paper form.');
    } finally {
      e.target.value = '';
      setScanningBlankForm(false);
    }
  };

  const handleSupportingDocMerge = async (e) => {
    const file = e.target.files?.[0];
    if (!file || consentStatus !== 'accepted' || formFields.length === 0) return;

    setScanningSupportingDoc(true);

    const normalizeLabel = (str) =>
      (str || '')
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

    try {
      const targetLabels = formFields.map((f) => f.label);
      const schema = {
        type: 'OBJECT',
        properties: {
          documentType: { type: 'STRING' },
          matchedFields: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                formLabel: { type: 'STRING' },
                extractedValue: { type: 'STRING' },
                uncertain: { type: 'BOOLEAN' },
              },
              required: ['formLabel', 'extractedValue', 'uncertain'],
            },
          },
        },
        required: ['documentType', 'matchedFields'],
      };

      const prompt =
        `Extract details from this supporting document and map them to these form fields: ${JSON.stringify(targetLabels)}. ` +
        'For each matching field where the document provides clear information, copy the EXACT string from the list as formLabel, ' +
        'provide the extractedValue, and set uncertain to true if blurry or partially unreadable. ' +
        'Do not invent values for fields not present in this document.';

      const parsed = await callGeminiJson(file, prompt, schema);
      console.log('Supporting doc merge response:', parsed);

      const docType = parsed.documentType || file.name || 'Supporting Document';
      const matches = parsed.matchedFields || [];
      let filledCount = 0;

      setFormFields((prev) =>
        prev.map((field) => {
          const fieldNorm = normalizeLabel(field.label);
          const hit = matches.find((m) => {
            if (!m.extractedValue?.trim()) return false;
            const mNorm = normalizeLabel(m.formLabel);
            if (!mNorm || !fieldNorm) return false;
            return mNorm === fieldNorm || mNorm.includes(fieldNorm) || fieldNorm.includes(mNorm);
          });
          if (!hit) return field;
          filledCount += 1;
          return {
            ...field,
            value: hit.extractedValue.trim(),
            status: hit.uncertain ? 'flagged' : 'verified',
            sourceDoc: docType,
          };
        })
      );

      setMergedDocCount((c) => c + 1);
      recordAudit(`Merged ${filledCount} field(s) from "${docType}" into physical form boxes & purged photo`);

      if (filledCount === 0) {
        alert(
          `Read "${docType}", but 0 fields matched the form boxes. Open Console (F12) to inspect "Supporting doc merge response".`
        );
      }
    } catch (err) {
      alert(err.message || 'Could not extract details from supporting document.');
    } finally {
      e.target.value = '';
      setScanningSupportingDoc(false);
    }
  };

  const downloadVisualOverlay = () => {
    if (!blankFormPreviewUrl) return;
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);

      formFields.forEach((field) => {
        if (!field.box_2d || !field.value.trim()) return;
        const [ymin, xmin, ymax, xmax] = field.box_2d;
        const x = (xmin / 1000) * canvas.width;
        const y = (ymin / 1000) * canvas.height;
        const h = Math.max(20, ((ymax - ymin) / 1000) * canvas.height);

        const shouldMask = Boolean(field.isSensitive && piiMasked && field.value.length >= 4);
        const text = shouldMask ? `XXXX-XXXX-${field.value.slice(-4)}` : field.value;

        const fontSize = Math.max(14, Math.min(34, h * 0.65));
        ctx.font = `bold ${fontSize}px sans-serif`;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        const metrics = ctx.measureText(text);
        ctx.fillRect(x, y + (h - fontSize) / 2 - 2, metrics.width + 8, fontSize + 6);
        ctx.fillStyle = '#0f172a';
        ctx.fillText(text, x + 4, y + (h + fontSize) / 2 - 2);
      });

      const link = document.createElement('a');
      link.download = `${(detectedFormTitle || 'filled_form').replace(/\s+/g, '_')}_guide.jpg`;
      link.href = canvas.toDataURL('image/jpeg', 0.9);
      link.click();
      canvas.width = 0;
      canvas.height = 0;
    };
    img.src = blankFormPreviewUrl;
  };

  const updateFieldValue = (id, newVal) => {
    setFormFields((prev) =>
      prev.map((f) => (f.id === id ? { ...f, value: newVal, status: newVal.trim() ? 'verified' : 'flagged' } : f))
    );
  };

  const updateFieldLabel = (id, newLbl) => {
    setFormFields((prev) => prev.map((f) => (f.id === id ? { ...f, label: newLbl } : f)));
  };

  const toggleFieldFlag = (id) => {
    setFormFields((prev) =>
      prev.map((f) => (f.id === id ? { ...f, status: f.status === 'flagged' ? 'verified' : 'flagged' } : f))
    );
  };

  const removeFormField = (id) => {
    setFormFields((prev) => prev.filter((f) => f.id !== id));
  };

  const handleAddCustomField = (e) => {
    e.preventDefault();
    if (!newFieldLabel.trim()) return;
    const isSensitive = /id|uid|pan|account|passport/i.test(newFieldLabel);
    setFormFields((prev) => [
      ...prev,
      {
        id: `fld_${Date.now()}`,
        label: newFieldLabel.trim(),
        value: newFieldValue.trim(),
        status: newFieldValue.trim() ? 'verified' : 'flagged',
        isSensitive,
        sourceDoc: newFieldValue.trim() ? 'Manual Entry' : '',
        box_2d: null,
      },
    ]);
    if (!detectedFormTitle) setDetectedFormTitle('Assisted Citizen Form');
    setNewFieldLabel('');
    setNewFieldValue('');
  };

  const verifiedCount = formFields.filter((f) => f.status === 'verified' && f.value.trim()).length;
  const missingOrFlaggedFields = formFields.filter((f) => f.status === 'flagged' || !f.value.trim());
  const isAllComplete = formFields.length > 0 && missingOrFlaggedFields.length === 0;

  const saveFormToSupabase = async () => {
    if (formFields.length === 0) return;

    const subId = editingSubmissionId || `FRM-${Math.floor(1000 + Math.random() * 9000)}`;
    const primaryName =
      formFields.find((f) => /name|applicant|student|beneficiary/i.test(f.label))?.value ||
      formFields[0]?.value ||
      'Citizen Applicant';

    const leftSummary =
      missingOrFlaggedFields.map((f) => `${f.label} (${!f.value.trim() ? 'Missing' : 'Check Needed'})`).join(', ') ||
      'All Fields Verified';

    const record = {
      id: subId,
      applicant_name: primaryName,
      scheme_type: detectedFormTitle || (intakeMode === 'hardcopy_copilot' ? 'Physical Hardcopy Form' : 'Scanned Document'),
      filled_count: verifiedCount,
      total_fields: formFields.length,
      missing_or_flagged: leftSummary,
      consent_language: PRIVACY_SCRIPTS[voiceLang].label,
      form_payload: {
        mode: intakeMode,
        fields: formFields,
        requiredDocs: requiredDocsList,
      },
    };

    if (editingSubmissionId) {
      setSubmissions((prev) => prev.map((s) => (s.id === subId ? record : s)));
      if (supabase) {
        const { error } = await supabase.from('omni_form_submissions').update(record).eq('id', subId);
        if (error) setOfflineQueue((prev) => [...prev.filter((x) => x.id !== subId), record]);
      } else {
        setOfflineQueue((prev) => [...prev.filter((x) => x.id !== subId), record]);
      }
      recordAudit(`Updated form ${subId} (${verifiedCount}/${formFields.length} verified; 0 photos stored)`);
    } else {
      setSubmissions((prev) => [record, ...prev]);
      if (supabase) {
        const { error } = await supabase.from('omni_form_submissions').insert([record]);
        if (error) setOfflineQueue((prev) => [record, ...prev]);
      } else {
        setOfflineQueue((prev) => [record, ...prev]);
      }
      recordAudit(`Saved ${subId} (${verifiedCount}/${formFields.length} verified; 0 photos stored)`);
    }

    resetActiveWorkspace();
    setActiveTab('hitl');
  };

  const openSavedRecord = (sub, openInHardcopyMode = false) => {
    resetActiveWorkspace();
    setConsentStatus('accepted');
    setEditingSubmissionId(sub.id);
    setDetectedFormTitle(sub.scheme_type || 'Saved Form');
    setIntakeMode(sub.form_payload?.mode || (openInHardcopyMode ? 'hardcopy_copilot' : 'doc_extract'));
    setRequiredDocsList(sub.form_payload?.requiredDocs || []);
    setFormFields(sub.form_payload?.fields || []);
    setHardcopyView(openInHardcopyMode);
    setActiveTab('intake');
  };

  const deleteSubmission = async (id) => {
    setSubmissions((prev) => prev.filter((s) => s.id !== id));
    setOfflineQueue((prev) => prev.filter((s) => s.id !== id));
    if (supabase) await supabase.from('omni_form_submissions').delete().eq('id', id);
    recordAudit(`Deleted record ${id}`);
  };

  const pendingHitlCount = submissions.filter((s) => s.filled_count < s.total_fields).length;

  const navItems = [
    { id: 'intake', label: '1. Scan & Form', icon: FileCheck2 },
    { id: 'hitl', label: `2. HITL Queue (${pendingHitlCount})`, icon: UserCog },
    { id: 'privacy', label: '3. Privacy Log', icon: ShieldCheck },
  ];

  const hasOverlayBoxes = Boolean(blankFormPreviewUrl && formFields.some((f) => f.box_2d));

  return (
    <div className={`min-h-screen ${t.bg} ${t.text} flex flex-col md:flex-row font-sans`}>
      <aside className={`no-print hidden md:flex md:w-64 md:flex-col ${t.surface} border-r ${t.border} p-4 justify-between`}>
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
          <Palette className={`w-4 h-4 ${t.accentText}`} /> API Keys & UI Setup
        </button>
      </aside>

      <div className="no-print flex-1 flex flex-col pb-24 md:pb-0 min-w-0">
        <header className={`sticky top-0 z-20 ${t.surface} border-b ${t.border} px-4 py-3 flex items-center justify-between gap-2`}>
          <div className="flex items-center gap-2 min-w-0">
            <div className={`h-8 w-8 rounded-lg ${t.accentBg} flex items-center justify-center font-bold text-xs text-white shrink-0`}>
              {workspaceName.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="font-bold text-sm leading-tight truncate">{workspaceName}</div>
              <div className="text-[10px]">
                {dbStatus === 'live' ? (
                  <span className="text-emerald-500 font-semibold">● Supabase Live • Zero-Photo-Storage</span>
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
            <button onClick={syncFromCloud} className={`p-1.5 rounded-lg border ${t.border} ${t.surfaceAlt}`} title="Sync">
              <RefreshCw className={`w-3.5 h-3.5 ${dbStatus === 'syncing' ? 'animate-spin' : ''} ${t.accentText}`} />
            </button>
            <button
              onClick={() => setPiiMasked(!piiMasked)}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border ${
                piiMasked ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500' : 'bg-rose-500/10 border-rose-500/30 text-rose-500'
              }`}
              title="Toggle Sensitive ID Masking"
            >
              {piiMasked ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{piiMasked ? 'ID Masked' : 'ID Visible'}</span>
            </button>
            <button onClick={() => setShowSettings(true)} className={`p-1.5 rounded-lg border ${t.border} ${t.surfaceAlt}`} title="API Keys & Settings">
              <KeyRound className={`w-3.5 h-3.5 ${t.accentText}`} />
            </button>
          </div>
        </header>

        {showSettings && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
            <div className={`${t.surface} border ${t.border} rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto`}>
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-base flex items-center gap-2">
                  <Database className={`w-4 h-4 ${t.accentText}`} /> AI, Supabase & UI Setup
                </h3>
                <button onClick={() => setShowSettings(false)} className={`p-1 rounded-lg ${t.muted}`}>
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-3 text-xs">
                <div className={`p-3 rounded-xl border ${t.border} ${t.surfaceAlt} space-y-2`}>
                  <div className="font-semibold text-indigo-400">Gemini Vision API Key</div>
                  <input
                    type="password"
                    placeholder="AIzaSy..."
                    value={geminiKey === 'YOUR_GEMINI_API_KEY' ? '' : geminiKey}
                    onChange={(e) => setGeminiKey(e.target.value)}
                    className={`w-full px-2.5 py-1.5 rounded-lg border ${t.border} ${t.surface} font-mono text-[11px]`}
                  />
                </div>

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
                    onChange={(e) => setReviewerName(e.target.value || 'Officer')}
                    placeholder="Officer Name"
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
              <div className={`${t.surface} border ${t.border} p-4 rounded-2xl space-y-3`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-bold flex items-center gap-2">
                    <Volume2 className={`w-4 h-4 ${t.accentText}`} /> Voice Privacy Consent (Zero-Storage)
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
                  {PRIVACY_SCRIPTS[voiceLang].privacyNotice}
                </p>

                <div className="flex flex-wrap items-center gap-2">
                  {!isSpeaking ? (
                    <button
                      onClick={() => speakText(PRIVACY_SCRIPTS[voiceLang].privacyNotice)}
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

              <div
                className={`${t.surface} border ${t.border} p-2 rounded-2xl grid grid-cols-1 sm:grid-cols-2 gap-2 transition ${
                  consentStatus !== 'accepted' ? 'opacity-45 pointer-events-none' : ''
                }`}
              >
                <button
                  onClick={() => handleModeSwitch('doc_extract')}
                  className={`p-3 rounded-xl text-left transition flex items-start gap-2.5 border ${
                    intakeMode === 'doc_extract'
                      ? `${t.accentSoft} font-semibold`
                      : `border-transparent ${t.surfaceAlt} ${t.muted}`
                  }`}
                >
                  <FileText className="w-4 h-4 mt-0.5 shrink-0" />
                  <div>
                    <div className="text-xs font-bold">Mode 1: Extract Info From Document</div>
                    <div className="text-[11px] opacity-80">Snap or upload any document/ID to auto-allocate form boxes</div>
                  </div>
                </button>

                <button
                  onClick={() => handleModeSwitch('hardcopy_copilot')}
                  className={`p-3 rounded-xl text-left transition flex items-start gap-2.5 border ${
                    intakeMode === 'hardcopy_copilot'
                      ? `${t.accentSoft} font-semibold`
                      : `border-transparent ${t.surfaceAlt} ${t.muted}`
                  }`}
                >
                  <FileScan className="w-4 h-4 mt-0.5 shrink-0" />
                  <div>
                    <div className="text-xs font-bold">Mode 2: Hardcopy Physical Form Copilot</div>
                    <div className="text-[11px] opacity-80">Scan blank paper form → see needed docs → fill & overlay on form</div>
                  </div>
                </button>
              </div>

              {intakeMode === 'doc_extract' && (
                <div
                  className={`${t.surface} border ${t.border} p-4 md:p-5 rounded-2xl space-y-3 transition ${
                    consentStatus !== 'accepted' ? 'opacity-45 pointer-events-none' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-sm md:text-base font-bold flex items-center gap-2">
                      <Sparkles className={`w-5 h-5 ${t.accentText}`} /> Scan or Upload Document to Auto-Create Form
                    </h2>
                    <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-500 font-semibold">
                      Zero Photo Storage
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
                        {extractingDirect ? 'Extracting Info...' : 'Take Picture (Camera)'}
                      </div>
                      <div className={`text-[11px] ${t.muted}`}>Snap ID card, bill, or certificate</div>
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        className="hidden"
                        onChange={(e) => handleDirectDocumentScan(e, 'camera')}
                      />
                    </label>

                    <label
                      className={`cursor-pointer p-4 rounded-xl border-2 border-dashed ${t.border} hover:border-indigo-500 ${t.surfaceAlt} flex flex-col items-center justify-center text-center gap-1.5 transition`}
                    >
                      <div className={`h-10 w-10 rounded-full ${t.accentSoft} border flex items-center justify-center`}>
                        <Upload className="w-5 h-5" />
                      </div>
                      <div className="text-xs font-bold">Upload Document</div>
                      <div className={`text-[11px] ${t.muted}`}>Upload document image or PDF</div>
                      <input
                        type="file"
                        accept="image/*,.pdf"
                        className="hidden"
                        onChange={(e) => handleDirectDocumentScan(e, 'file')}
                      />
                    </label>
                  </div>

                  <button
                    type="button"
                    onClick={() => setCvTargetMode('direct')}
                    className={`w-full py-2.5 rounded-xl text-xs font-semibold text-white flex items-center justify-center gap-1.5 ${t.accentBg} ${t.accentHover}`}
                  >
                    <ScanLine className="w-4 h-4" /> Live CV Edge-Lock Scan (Auto-Crop)
                  </button>

                  {lastDirectSource && !extractingDirect && (
                    <div className="text-[11px] text-emerald-500 font-medium">
                      ✓ Extracted {formFields.length} boxes from "{lastDirectSource}" — original file purged.
                    </div>
                  )}
                </div>
              )}

              {intakeMode === 'hardcopy_copilot' && (
                <>
                  <div
                    className={`${t.surface} border ${t.border} p-4 md:p-5 rounded-2xl space-y-3 transition ${
                      consentStatus !== 'accepted' ? 'opacity-45 pointer-events-none' : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-sm md:text-base font-bold flex items-center gap-2">
                        <FileScan className={`w-5 h-5 ${t.accentText}`} /> Step 1: Take Photo of Blank Physical Form
                      </h2>
                      <span className="text-[11px] px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-400 font-semibold">
                        Detects Boxes & Needed Docs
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
                          {scanningBlankForm ? 'Reading Paper Form...' : 'Snap Blank Paper Form'}
                        </div>
                        <div className={`text-[11px] ${t.muted}`}>AI reads the physical form & lists required documents</div>
                        <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handleBlankFormScan} />
                      </label>

                      <label
                        className={`cursor-pointer p-4 rounded-xl border-2 border-dashed ${t.border} hover:border-indigo-500 ${t.surfaceAlt} flex flex-col items-center justify-center text-center gap-1.5 transition`}
                      >
                        <div className={`h-10 w-10 rounded-full ${t.accentSoft} border flex items-center justify-center`}>
                          <Upload className="w-5 h-5" />
                        </div>
                        <div className="text-xs font-bold">Upload Blank Form Photo</div>
                        <div className={`text-[11px] ${t.muted}`}>Upload an image or scan of the application form</div>
                        <input type="file" accept="image/*,.pdf" className="hidden" onChange={handleBlankFormScan} />
                      </label>
                    </div>

                    <button
                      type="button"
                      onClick={() => setCvTargetMode('blank')}
                      className={`w-full py-2.5 rounded-xl text-xs font-semibold text-white flex items-center justify-center gap-1.5 ${t.accentBg} ${t.accentHover}`}
                    >
                      <ScanLine className="w-4 h-4" /> Live CV Edge-Lock Scan (Blank Form)
                    </button>

                    {requiredDocsList.length > 0 && (
                      <div className="p-3.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-bold text-indigo-300">
                            Required Documents for "{detectedFormTitle}":
                          </span>
                          <button
                            onClick={() =>
                              speakText(`To fill ${detectedFormTitle}, please provide: ${requiredDocsList.join(', ')}.`)
                            }
                            className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-indigo-600 text-white flex items-center gap-1"
                          >
                            <Volume2 className="w-3 h-3" /> Read Aloud
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {requiredDocsList.map((doc, i) => (
                            <span
                              key={i}
                              className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-900/80 border border-indigo-500/30 text-slate-100"
                            >
                              {i + 1}. {doc}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {formFields.length > 0 && (
                    <div className={`${t.surface} border ${t.border} p-4 md:p-5 rounded-2xl space-y-3`}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-sm md:text-base font-bold flex items-center gap-2">
                          <Sparkles className={`w-5 h-5 ${t.accentText}`} /> Step 2: Scan Required Documents to Fill Form
                        </h2>
                        {mergedDocCount > 0 && (
                          <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-500 font-semibold">
                            {mergedDocCount} Doc(s) Merged • 0 Stored
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label
                          className={`cursor-pointer p-3.5 rounded-xl border ${t.border} hover:border-emerald-500 ${t.surfaceAlt} flex items-center gap-3 transition`}
                        >
                          <div className="h-9 w-9 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                            <Camera className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-xs font-bold">
                              {scanningSupportingDoc ? 'Filling Boxes...' : 'Take Photo of Required Doc'}
                            </div>
                            <div className={`text-[11px] ${t.muted}`}>Snap ID, certificate, or passbook (can scan multiple)</div>
                          </div>
                          <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handleSupportingDocMerge} />
                        </label>

                        <label
                          className={`cursor-pointer p-3.5 rounded-xl border ${t.border} hover:border-emerald-500 ${t.surfaceAlt} flex items-center gap-3 transition`}
                        >
                          <div className={`h-9 w-9 rounded-lg ${t.accentSoft} border flex items-center justify-center shrink-0`}>
                            <Upload className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-xs font-bold">Upload Required Doc</div>
                            <div className={`text-[11px] ${t.muted}`}>Upload document photo or PDF</div>
                          </div>
                          <input type="file" accept="image/*,.pdf" className="hidden" onChange={handleSupportingDocMerge} />
                        </label>
                      </div>

                      <button
                        type="button"
                        onClick={() => setCvTargetMode('supporting')}
                        className={`w-full py-2 rounded-xl text-xs font-semibold text-white flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-500`}
                      >
                        <ScanLine className="w-4 h-4" /> Live CV Edge-Lock Scan (Required Doc)
                      </button>
                    </div>
                  )}
                </>
              )}

              <div
                className={`${t.surface} border ${t.border} p-4 md:p-5 rounded-2xl space-y-4 ${
                  consentStatus !== 'accepted' ? 'opacity-45 pointer-events-none' : ''
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm md:text-base font-bold flex items-center gap-2">
                      <ClipboardCheck className={`w-5 h-5 ${t.accentText}`} />
                      {visualOverlayView
                        ? `Visual Filled Form: ${detectedFormTitle}`
                        : hardcopyView
                        ? `Hardcopy Copy-Guide: ${detectedFormTitle}`
                        : editingSubmissionId
                        ? `Editing ${editingSubmissionId} (HITL)`
                        : 'Form Fields & Hardcopy Copy-Guide'}
                    </h2>
                    {detectedFormTitle && !hardcopyView && !visualOverlayView && (
                      <div className={`text-[11px] ${t.muted} mt-0.5`}>Form: {detectedFormTitle}</div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setShowCustomModal(true)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${t.border} ${t.surfaceAlt} flex items-center gap-1`}
                    >
                      <Plus className="w-3.5 h-3.5" /> New Custom Form
                    </button>

                    {formFields.length > 0 && (
                      <>
                        <button
                          type="button"
                          onClick={readBackSummary}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${t.border} ${t.surfaceAlt} flex items-center gap-1`}
                        >
                          <Volume2 className="w-3.5 h-3.5" /> Read Back
                        </button>

                        {hasOverlayBoxes && (
                          <button
                            type="button"
                            onClick={() => {
                              setVisualOverlayView(!visualOverlayView);
                              setHardcopyView(false);
                            }}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1 transition ${
                              visualOverlayView
                                ? 'bg-indigo-600 text-white border-indigo-500'
                                : `${t.accentSoft}`
                            }`}
                          >
                            <ImageIcon className="w-3.5 h-3.5" />
                            {visualOverlayView ? 'Back to Edit Boxes' : 'Visual Filled Form'}
                          </button>
                        )}

                        <button
                          onClick={() => {
                            setHardcopyView(!hardcopyView);
                            setVisualOverlayView(false);
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                            hardcopyView ? 'bg-emerald-600 text-white border-emerald-500' : `${t.accentSoft}`
                          }`}
                        >
                          {hardcopyView ? 'Switch to Edit Boxes' : 'View Hardcopy Copy-Guide'}
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {formFields.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                    <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-500">
                      {verifiedCount}/{formFields.length} Filled
                    </span>
                    {missingOrFlaggedFields.length > 0 && (
                      <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-500">
                        {missingOrFlaggedFields.length} Empty / Needs Review
                      </span>
                    )}
                  </div>
                )}

                {formFields.length === 0 ? (
                  <div className={`p-5 rounded-xl border border-dashed ${t.border} ${t.surfaceAlt} text-center text-xs ${t.muted}`}>
                    {intakeMode === 'hardcopy_copilot'
                      ? 'Scan a blank physical paper form in Step 1 above to detect its boxes and required documents.'
                      : 'Take a photo or upload a document above to dynamically allocate form boxes—or add a custom field below.'}
                  </div>
                ) : visualOverlayView && blankFormPreviewUrl ? (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className={t.muted}>
                        Answers are overlaid in temporary RAM only — image is discarded when you save or close.
                      </span>
                      <button
                        type="button"
                        onClick={downloadVisualOverlay}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white flex items-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5" /> Download Visual Guide
                      </button>
                    </div>
                    <div className="relative w-full rounded-xl overflow-hidden border border-slate-700 bg-white">
                      <img
                        src={blankFormPreviewUrl}
                        alt="Filled Form Preview"
                        className="w-full h-auto block select-none"
                      />
                      {formFields.map((field) => {
                        if (!field.box_2d || !field.value.trim()) return null;
                        const [ymin, xmin, ymax, xmax] = field.box_2d;
                        const shouldMask = Boolean(field.isSensitive && piiMasked && field.value.length >= 4);
                        const displayVal = shouldMask ? `XXXX-XXXX-${field.value.slice(-4)}` : field.value;
                        return (
                          <div
                            key={field.id}
                            title={`${field.label}: ${displayVal}`}
                            style={{
                              top: `${ymin / 10}%`,
                              left: `${xmin / 10}%`,
                              width: `${Math.max(8, (xmax - xmin) / 10)}%`,
                              minHeight: `${Math.max(2.2, (ymax - ymin) / 10)}%`,
                            }}
                            className="absolute flex items-center px-1 rounded bg-white/85 text-slate-900 font-bold text-[10px] sm:text-xs shadow-sm border border-indigo-500/40 leading-tight break-words"
                          >
                            {displayVal}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : hardcopyView ? (
                  <div className={`rounded-xl border ${t.border} divide-y divide-slate-800 overflow-hidden`}>
                    {formFields.map((field, index) => {
                      const isEmpty = !field.value.trim();
                      const shouldMask = Boolean(field.isSensitive && piiMasked && !isEmpty && field.value.length >= 4);
                      const displayVal = shouldMask ? `XXXX-XXXX-${field.value.slice(-4)}` : field.value;

                      return (
                        <div
                          key={field.id}
                          className={`p-3.5 ${t.surfaceAlt} flex flex-col sm:flex-row sm:items-center justify-between gap-1.5`}
                        >
                          <div className="text-xs">
                            <span className={`font-mono font-bold mr-2 ${t.accentText}`}>Box {index + 1}.</span>
                            <span className="font-semibold">{field.label}</span>
                          </div>
                          <div className="text-sm font-bold">
                            {isEmpty ? (
                              <span className="text-amber-400 text-xs font-normal italic">[Empty — missing from uploaded docs]</span>
                            ) : (
                              <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
                                {displayVal}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {formFields.map((field, index) => {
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
                            <div className="flex items-center gap-1 w-full min-w-0">
                              <span className={`font-mono font-bold shrink-0 ${t.accentText}`}>#{index + 1}</span>
                              <input
                                type="text"
                                value={field.label}
                                onChange={(e) => updateFieldLabel(field.id, e.target.value)}
                                className="font-semibold bg-transparent focus:outline-none w-full truncate"
                              />
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => toggleFieldFlag(field.id)}
                                className={`px-1.5 py-0.5 rounded text-[10px] font-semibold flex items-center gap-0.5 ${
                                  isFlagged ? 'bg-amber-500/20 text-amber-400' : 'bg-emerald-500/15 text-emerald-500'
                                }`}
                              >
                                <Flag className="w-2.5 h-2.5" />
                                {isFlagged ? 'Check' : 'OK'}
                              </button>
                              <button
                                type="button"
                                onClick={() => removeFormField(field.id)}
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
                            placeholder="Scan document or type answer..."
                            onChange={(e) => updateFieldValue(field.id, e.target.value)}
                            className={`w-full px-2.5 py-1.5 rounded-lg border ${t.border} ${t.surface} text-xs focus:outline-none`}
                          />
                          {field.sourceDoc && (
                            <div className="text-[10px] text-emerald-500/80 truncate">Source: {field.sourceDoc}</div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {!hardcopyView && !visualOverlayView && (
                  <form onSubmit={handleAddCustomField} className="flex flex-col sm:flex-row gap-2 pt-1">
                    <input
                      type="text"
                      value={newFieldLabel}
                      onChange={(e) => setNewFieldLabel(e.target.value)}
                      placeholder="Add extra box label (e.g., Village)"
                      className={`flex-1 px-3 py-2 rounded-xl border ${t.border} ${t.surfaceAlt} text-xs`}
                    />
                    <input
                      type="text"
                      value={newFieldValue}
                      onChange={(e) => setNewFieldValue(e.target.value)}
                      placeholder="Value (optional)"
                      className={`flex-1 px-3 py-2 rounded-xl border ${t.border} ${t.surfaceAlt} text-xs`}
                    />
                    <button
                      type="submit"
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold border ${t.border} ${t.surfaceAlt} flex items-center justify-center gap-1`}
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Box
                    </button>
                  </form>
                )}

                {formFields.length > 0 && (
                  <button
                    onClick={saveFormToSupabase}
                    className={`w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-semibold text-white flex items-center justify-center gap-2 ${
                      isAllComplete ? 'bg-emerald-600 hover:bg-emerald-500' : t.accentBg
                    }`}
                  >
                    <CheckSquare className="w-4 h-4" />
                    {isAllComplete ? 'Save Verified Form (Zero Photos Stored)' : 'Save Form & Send Incomplete Boxes to HITL'}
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
                    <UserCog className={`w-5 h-5 ${t.accentText}`} /> Human-in-the-Loop & Saved Hardcopy Guides
                  </h2>
                  <p className={`text-xs ${t.muted} mt-0.5`}>
                    Reopen any record to edit flagged boxes or view its numbered Hardcopy Copy-Guide.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {offlineQueue.length > 0 && (
                    <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-rose-500/15 text-rose-400 flex items-center gap-1">
                      <WifiOff className="w-3 h-3" /> {offlineQueue.length} Offline
                    </span>
                  )}
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-500">
                    {pendingHitlCount} Incomplete
                  </span>
                </div>
              </div>

              {submissions.length === 0 ? (
                <div className={`p-6 text-center rounded-xl border ${t.border} ${t.surfaceAlt} text-xs ${t.muted}`}>
                  No forms saved yet. Go to <strong>1. Scan & Form</strong> to scan a document or a blank physical form.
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
                          <span className={t.muted}>Status / Missing: </span>
                          <span className={complete ? 'text-emerald-500 font-medium' : 'text-amber-400 font-medium'}>
                            {sub.missing_or_flagged}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            onClick={() => openSavedRecord(sub, true)}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500"
                          >
                            Hardcopy Copy-Guide
                          </button>
                          <button
                            onClick={() => openSavedRecord(sub, false)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold text-white ${t.accentBg}`}
                          >
                            Edit / Fix Boxes
                          </button>
                          <button
                            type="button"
                            onClick={() => setPrintRecord(sub)}
                            className={`px-2.5 py-1.5 rounded-lg border ${t.border} ${t.surface} text-xs font-medium flex items-center gap-1`}
                          >
                            <Printer className="w-3.5 h-3.5" /> Print / PDF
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
                <span className="text-[11px] text-emerald-500 font-semibold">0 Photos Stored</span>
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

      {cvTargetMode && (
        <LiveCvCamera
          onClose={() => setCvTargetMode(null)}
          onCapture={(file) => {
            const syntheticEvent = { target: { files: [file], value: '' } };
            const target = cvTargetMode;
            setCvTargetMode(null);
            if (target === 'direct') handleDirectDocumentScan(syntheticEvent, 'camera');
            else if (target === 'blank') handleBlankFormScan(syntheticEvent);
            else if (target === 'supporting') handleSupportingDocMerge(syntheticEvent);
          }}
        />
      )}

      {showCustomModal && (
        <CustomFormModal
          onClose={() => setShowCustomModal(false)}
          onSaveTemplate={(rawTemplate) => {
            setDetectedFormTitle(rawTemplate.name);
            setFormFields(
              rawTemplate.fields.map((f, idx) => ({
                id: `tpl_${Date.now()}_${idx}`,
                label: f.label,
                value: f.initialValue || '',
                status: f.initialValue ? 'verified' : 'flagged',
                isSensitive: Boolean(f.isSensitiveId),
                sourceDoc: 'Custom Template',
                box_2d: null,
              }))
            );
            setShowCustomModal(false);
            recordAudit(`Created custom form template "${rawTemplate.name}" (${rawTemplate.fields.length} fields)`);
          }}
        />
      )}

      {printRecord && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 print:static print:bg-white print:p-0">
          <div className="bg-white text-slate-900 rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-2xl print:shadow-none print:max-w-none">
            <div className="flex items-start justify-between border-b border-slate-200 pb-3">
              <div>
                <h2 className="text-lg font-bold">{workspaceName} — Application Summary</h2>
                <p className="text-xs text-slate-500">
                  Record ID: {printRecord.id} • {printRecord.scheme_type}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPrintRecord(null)}
                className="no-print p-1 rounded-lg text-slate-500 hover:text-slate-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {(printRecord.form_payload?.fields || []).map((f, idx) => {
                const shouldMask = Boolean(f.isSensitive && piiMasked && f.value?.length >= 4);
                const val = shouldMask ? `XXXX-XXXX-${f.value.slice(-4)}` : f.value || '—';
                return (
                  <div key={f.id || idx} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <div className="text-[10px] uppercase tracking-wide text-slate-500 font-semibold">
                      Box {idx + 1}: {f.label}
                    </div>
                    <div className="font-semibold text-slate-900 mt-0.5">{val}</div>
                  </div>
                );
              })}
            </div>

            <div className="text-xs border-t border-slate-200 pt-3 flex flex-wrap justify-between gap-2 text-slate-600">
              <span>
                Completion: <strong>{printRecord.filled_count}/{printRecord.total_fields}</strong>
              </span>
              <span>Consent: {printRecord.consent_language} • Zero Photos Stored</span>
            </div>

            <div className="no-print flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPrintRecord(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-300 text-slate-700"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4" /> Print / Save as PDF
              </button>
            </div>
          </div>
        </div>
      )}

      <nav className={`no-print md:hidden fixed bottom-3 inset-x-3 z-30 ${t.surface} border ${t.border} rounded-2xl shadow-2xl grid grid-cols-3 py-2 px-1`}>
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