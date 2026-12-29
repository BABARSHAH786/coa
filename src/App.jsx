import { useEffect, useState } from 'react';
import {
  COA_TEMPLATES,
  createInitialFormState,
  evaluateSpecStatus,
} from './data/coaDefaults';
import { CoaForm } from './components/CoaForm';
import { CoaPreview } from './components/CoaPreview';
import { ApagLogoSvg } from './components/ApagGraphics';
import './App.css';

const API_BASE = (
  import.meta.env.VITE_API_URL !== undefined
    ? import.meta.env.VITE_API_URL
    : import.meta.env.PROD
      ? ''
      : "https://coa-backend.vercel.app"
  // 'http://localhost:8000' // comment ki hai deply k liye
).replace(/\/$/, '');

const NAV_PAGES = [
  { id: 'cooking_oil', label: 'Cooking Oil', hash: '#cooking-oil' },
  { id: 'butter_chips', label: 'Butter Chips', hash: '#butter-chips' },
];

function getInitialPageFromHash() {
  if (typeof window === 'undefined') return 'cooking_oil';
  const h = window.location.hash.toLowerCase();
  if (h === '#butter-chips' || h === '#butter_chips') return 'butter_chips';
  return 'cooking_oil';
}

function App() {
  const [activePage, setActivePage] = useState(() => getInitialPageFromHash());
  const [pagesState, setPagesState] = useState(() => ({
    cooking_oil: createInitialFormState('cooking_oil'),
    butter_chips: createInitialFormState('butter_chips'),
  }));
  const [errorsByPage, setErrorsByPage] = useState({ cooking_oil: {}, butter_chips: {} });
  const [unlockedByPage, setUnlockedByPage] = useState({ cooking_oil: {}, butter_chips: {} });
  const [loading, setLoading] = useState(false);
  const [apiStatus, setApiStatus] = useState('checking'); // 'checking' | 'online' | 'offline'
  const [toast, setToast] = useState(null);
  const [mobileView, setMobileView] = useState('form'); // 'form' | 'preview'

  const formData = pagesState[activePage] || pagesState.cooking_oil;
  const errors = errorsByPage[activePage] || {};
  const unlockedDefaults = unlockedByPage[activePage] || {};

  const setFormData = (updater) => {
    setPagesState((prev) => {
      const current = prev[activePage];
      const next = typeof updater === 'function' ? updater(current) : updater;
      return { ...prev, [activePage]: next };
    });
  };

  const setErrors = (updater) => {
    setErrorsByPage((prev) => {
      const current = prev[activePage] || {};
      const next = typeof updater === 'function' ? updater(current) : updater;
      return { ...prev, [activePage]: next };
    });
  };

  const setUnlockedDefaults = (updater) => {
    setUnlockedByPage((prev) => {
      const current = prev[activePage] || {};
      const next = typeof updater === 'function' ? updater(current) : updater;
      return { ...prev, [activePage]: next };
    });
  };

  // Sync navbar page with browser back/forward hash changes
  useEffect(() => {
    const onHashChange = () => setActivePage(getInitialPageFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateToPage = (pageId) => {
    if (!COA_TEMPLATES[pageId]) return;
    const nav = NAV_PAGES.find((p) => p.id === pageId);
    if (nav && window.location.hash !== nav.hash) {
      window.history.replaceState(null, '', nav.hash);
    }
    setActivePage(pageId);
  };

  const showToast = (type, message) => {
    setToast({ type, message });
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(t);
  }, [toast]);

  // Check backend health once on load
  useEffect(() => {
    let cancelled = false;
    fetch(`${API_BASE}/api/health`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then(() => {
        if (!cancelled) setApiStatus('online');
      })
      .catch(() => {
        if (!cancelled) setApiStatus('offline');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleResultChange = (key, value) => {
    setFormData((prev) => ({
      ...prev,
      results: {
        ...prev.results,
        [key]: value,
      },
    }));
    const errKey = `result_${key}`;
    if (errors[errKey]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[errKey];
        return next;
      });
    }
  };

  const handleToggleDefaultEdit = (key) => {
    setUnlockedDefaults((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleRestoreDefault = (key, defaultValue) => {
    setFormData((prev) => ({
      ...prev,
      results: {
        ...prev.results,
        [key]: defaultValue,
      },
    }));
    setUnlockedDefaults((prev) => ({
      ...prev,
      [key]: false,
    }));
    const errKey = `result_${key}`;
    if (errors[errKey]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[errKey];
        return next;
      });
    }
  };

  const handleTemplateChange = (templateId) => {
    const template = COA_TEMPLATES[templateId];
    if (!template) return;
    navigateToPage(templateId);
    showToast('info', `Switched to ${template.shortName} COA.`);
  };

  const handleReset = () => {
    const confirmed = window.confirm(
      'Reset batch details and edited values? Fixed fields (Origin, Content Marked) and default lab values will remain.'
    );
    if (!confirmed) return;
    setFormData((prev) => ({
      ...createInitialFormState(prev.templateId),
      brandName: prev.brandName,
      companyName: prev.companyName,
      companyCertLine: prev.companyCertLine,
      customLogo: prev.customLogo,
      customStamp: prev.customStamp,
      signatoryName: prev.signatoryName,
      signatoryTitle: prev.signatoryTitle,
    }));
    setUnlockedDefaults({});
    setErrors({});
    showToast('info', 'Form reset with default & fixed values restored.');
  };

  const validateForm = () => {
    const nextErrors = {};
    if (!formData.batchNumber.trim()) {
      nextErrors.batchNumber = 'Batch Number is required.';
    }
    if (!formData.mfgDate.trim()) {
      nextErrors.mfgDate = 'Production / MFG Date is required.';
    }
    if (!formData.bestBefore.trim()) {
      nextErrors.bestBefore = 'Best Before / Expiry Date is required.';
    }
    if (
      formData.mfgDate &&
      formData.bestBefore &&
      formData.bestBefore < formData.mfgDate
    ) {
      nextErrors.bestBefore = 'Best Before date cannot be earlier than MFG date.';
    }

    const template = COA_TEMPLATES[formData.templateId] || COA_TEMPLATES.cooking_oil;
    for (const section of template.sections) {
      for (const row of section.rows) {
        const val = formData.results[row.key] ?? '';
        const spec = evaluateSpecStatus(row, val);
        if (spec?.status === 'invalid') {
          nextErrors[`result_${row.key}`] = `${row.label} must be a valid number.`;
        }
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const parseFilenameFromHeader = (disposition) => {
    if (!disposition) return null;
    const match = disposition.match(/filename="?([^";]+)"?/i);
    return match ? match[1] : null;
  };

  const handleDownloadPdf = async () => {
    if (!validateForm()) {
      setMobileView('form');
      showToast('error', 'Please complete the required fields highlighted in red.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/api/generate-coa-pdf`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        let detail = `Server returned status ${response.status}`;
        try {
          const errJson = await response.json();
          detail = errJson.detail || errJson.error || detail;
        } catch {
          // keep fallback detail
        }
        throw new Error(detail);
      }

      setApiStatus('online');
      const blob = await response.blob();
      const safeBatch = formData.batchNumber.trim().replace(/[^A-Za-z0-9_-]+/g, '-') || 'DRAFT';
      const dateToken =
        formData.analysisDate || formData.mfgDate || new Date().toISOString().slice(0, 10);
      const fallbackName = `COA_${safeBatch}_${dateToken}.pdf`;
      const serverFilename = parseFilenameFromHeader(
        response.headers.get('Content-Disposition')
      );
      const filename = serverFilename || fallbackName;

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);

      showToast('success', `Downloaded ${filename}`);
    } catch (err) {
      setApiStatus((prev) => (err.name === 'TypeError' ? 'offline' : prev));
      showToast(
        'error',
        err.name === 'TypeError'
          ? API_BASE
            ? `Cannot reach the PDF backend at ${API_BASE}. Start the backend server and try again.`
            : 'Cannot reach the PDF API service. Please refresh and try again.'
          : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="dashboard">
      <header className="topbar no-print">
        <div className="topbar-brand">
          <div className="brand-mark">
            <ApagLogoSvg width={56} />
          </div>
          <div className="topbar-title-group">
            <h1>Certificate of Analysis Generator</h1>
            <div className="topbar-subtitle">
              <span>Edible Oil Refinery QA Laboratory</span>
              <span className={`api-status ${apiStatus}`}>
                {apiStatus === 'online'
                  ? 'PDF Engine Ready'
                  : apiStatus === 'offline'
                    ? 'Backend Offline'
                    : 'Checking...'}
              </span>
            </div>
          </div>
        </div>

        <nav className="topbar-nav" aria-label="COA Templates">
          {NAV_PAGES.map((page) => (
            <button
              key={page.id}
              type="button"
              className={`nav-tab ${activePage === page.id ? 'active' : ''}`}
              aria-current={activePage === page.id ? 'page' : undefined}
              onClick={() => navigateToPage(page.id)}
            >
              {page.label}
            </button>
          ))}
        </nav>

        <div className="topbar-actions">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={handleReset}
            disabled={loading}
          >
            Reset Form
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handlePrint}
            disabled={loading}
          >
            Print Preview
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleDownloadPdf}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner" aria-hidden="true" />
                Generating...
              </>
            ) : (
              'Download PDF'
            )}
          </button>
        </div>
      </header>

      <div className="mobile-tabs no-print">
        <button
          type="button"
          className={`mobile-tab ${mobileView === 'form' ? 'active' : ''}`}
          onClick={() => setMobileView('form')}
        >
          Input Form
        </button>
        <button
          type="button"
          className={`mobile-tab ${mobileView === 'preview' ? 'active' : ''}`}
          onClick={() => setMobileView('preview')}
        >
          Live A4 Preview
        </button>
      </div>

      <main className={`workspace ${mobileView === 'preview' ? 'show-preview' : 'show-form'}`}>
        <div className="form-pane no-print">
          <CoaForm
            formData={formData}
            errors={errors}
            unlockedDefaults={unlockedDefaults}
            onFieldChange={handleFieldChange}
            onResultChange={handleResultChange}
            onToggleDefaultEdit={handleToggleDefaultEdit}
            onRestoreDefault={handleRestoreDefault}
            onTemplateChange={handleTemplateChange}
            onUploadError={(msg) => showToast('error', msg)}
          />
        </div>

        <CoaPreview formData={formData} />
      </main>

      {toast && (
        <div className={`toast ${toast.type} no-print`} role="status">
          <span>{toast.message}</span>
          <button
            type="button"
            className="toast-close"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
