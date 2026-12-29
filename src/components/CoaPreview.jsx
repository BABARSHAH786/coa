import { useEffect, useRef, useState } from 'react';
import { COA_TEMPLATES, getOrdinalParts } from '../data/coaDefaults';
import {
  ApagLogoSvg,
  ApagStampSvg,
  FooterBrandBadgesSvg,
  FooterIcon,
} from './ApagGraphics';

function renderSubscript(text) {
  if (!text || !text.includes('\u2082')) return text;
  const parts = text.split('\u2082');
  return parts.map((part, i) => (
    <span key={i}>
      {part}
      {i < parts.length - 1 && <sub>2</sub>}
    </span>
  ));
}

function renderFormattedDate(dateStr) {
  const parts = getOrdinalParts(dateStr);
  if (!parts) return <span className="empty-placeholder"></span>;
  if (parts.plain) return parts.plain;
  return (
    <>
      {parts.day}
      <sup className="date-ord">{parts.suffix}</sup>
      {parts.rest}
    </>
  );
}

// A4 pixel reference at 96 DPI: 794 x 1123 px (210mm x 297mm)
const A4_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1123;

export function CoaPreview({ formData }) {
  const containerRef = useRef(null);
  const [fitScale, setFitScale] = useState(0.75);
  const [zoomMode, setZoomMode] = useState('fit'); // 'fit' | number

  const template = COA_TEMPLATES[formData.templateId] || COA_TEMPLATES.cooking_oil;
  const isFourCol = template.columns.length === 4;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const compute = () => {
      const availW = el.clientWidth - 36;
      if (availW > 0) {
        const s = Math.min(1.05, Math.max(0.38, availW / A4_WIDTH_PX));
        setFitScale(Number(s.toFixed(3)));
      }
    };
    compute();
    const ro = new ResizeObserver(compute);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const scale = zoomMode === 'fit' ? fitScale : zoomMode;

  const subtitleParts = [];
  if (formData.productName?.trim()) subtitleParts.push(formData.productName.trim());
  if (formData.brandName?.trim()) subtitleParts.push(`\u201c${formData.brandName.trim()}\u201d`);
  if (formData.subtitleSuffix?.trim()) subtitleParts.push(formData.subtitleSuffix.trim());
  const subtitleText = subtitleParts.join(' ');

  const hasRightMeta = Boolean(
    formData.coaNumber?.trim() || formData.analysisDate?.trim() || formData.customerName?.trim()
  );

  return (
    <div className="preview-pane">
      <div className="preview-toolbar no-print">
        <div className="preview-toolbar-left">
          <span className="live-dot" aria-hidden="true" />
          <span className="preview-label">Live A4 Preview</span>
          <span className="a4-chip">210 × 297 mm</span>
        </div>
        <div className="zoom-controls">
          <button
            type="button"
            className="zoom-btn"
            onClick={() => setZoomMode(Math.max(0.4, Number((scale - 0.1).toFixed(2))))}
            title="Zoom out"
          >
            −
          </button>
          <span className="zoom-pct">{Math.round(scale * 100)}%</span>
          <button
            type="button"
            className="zoom-btn"
            onClick={() => setZoomMode(Math.min(1.3, Number((scale + 0.1).toFixed(2))))}
            title="Zoom in"
          >
            +
          </button>
          <button
            type="button"
            className={`zoom-fit-btn ${zoomMode === 'fit' ? 'active' : ''}`}
            onClick={() => setZoomMode('fit')}
          >
            Fit
          </button>
        </div>
      </div>

      <div className="preview-viewport" ref={containerRef}>
        <div
          className="a4-scaler"
          style={{
            width: `${A4_WIDTH_PX * scale}px`,
            height: `${A4_HEIGHT_PX * scale}px`,
          }}
        >
          <article
            id="coa-a4-sheet"
            className="a4-sheet"
            style={{ transform: `scale(${scale})` }}
          >
            <div className="sheet-body">
              {/* Top-left Logo & Company Line */}
              <header className="sheet-header">
                <div className="sheet-logo-wrap">
                  {formData.customLogo ? (
                    <img
                      src={formData.customLogo}
                      alt="Company logo"
                      className="sheet-custom-logo"
                    />
                  ) : (
                    <ApagLogoSvg width={132} />
                  )}
                </div>
                {formData.companyName && (
                  <div className="sheet-company-name">{formData.companyName}</div>
                )}
                {formData.companyCertLine && (
                  <div className="sheet-company-cert">{formData.companyCertLine}</div>
                )}
              </header>

              {/* Centered Underlined Title & Brand Heading */}
              <div className="sheet-title-block">
                <h1 className="sheet-title">
                  <span>{(formData.title || 'CERTIFICATE OF ANALYSIS').toUpperCase()}</span>
                </h1>
                {subtitleText && (
                  <div className="sheet-subtitle">
                    <span>{subtitleText}</span>
                  </div>
                )}
              </div>

              {/* Batch / Dates / Optional Metadata */}
              <div className={`sheet-meta-row ${hasRightMeta ? 'two-col' : ''}`}>
                <div className="sheet-meta-col">
                  <div className="sheet-meta-line">
                    Batch # {formData.batchNumber || ''}
                  </div>
                  <div className="sheet-meta-line">
                    MFG: {renderFormattedDate(formData.mfgDate)}
                  </div>
                  <div className="sheet-meta-line">
                    Best Before: {renderFormattedDate(formData.bestBefore)}
                  </div>
                </div>
                {hasRightMeta && (
                  <div className="sheet-meta-col right-meta">
                    {formData.coaNumber?.trim() && (
                      <div className="sheet-meta-line">COA # {formData.coaNumber.trim()}</div>
                    )}
                    {formData.analysisDate?.trim() && (
                      <div className="sheet-meta-line">
                        Date of Analysis: {renderFormattedDate(formData.analysisDate)}
                      </div>
                    )}
                    {formData.customerName?.trim() && (
                      <div className="sheet-meta-line">Customer: {formData.customerName.trim()}</div>
                    )}
                  </div>
                )}
              </div>

              {/* Main Analysis Table */}
              <table className={`sheet-table ${isFourCol ? 'four-col' : 'three-col'}`}>
                <colgroup>
                  {template.columns.map((col) => (
                    <col key={col.key} style={{ width: `${col.widthPct}%` }} />
                  ))}
                </colgroup>
                <thead>
                  <tr>
                    {template.columns.map((col) => (
                      <th key={col.key}>{col.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {template.sections.map((section) => (
                    <FragmentSection
                      key={section.title}
                      section={section}
                      isFourCol={isFourCol}
                      results={formData.results}
                    />
                  ))}
                </tbody>
              </table>

              {/* Stamp & Signatory */}
              <div className="sheet-signature-block">
                {formData.showStamp && (
                  <div className="sheet-stamp-area">
                    {formData.customStamp ? (
                      <img
                        src={formData.customStamp}
                        alt="Stamp / signature"
                        className="sheet-custom-stamp"
                      />
                    ) : (
                      <ApagStampSvg companyName={formData.companyName} size={96} />
                    )}
                  </div>
                )}
                <div className="sheet-signatory-name">{formData.signatoryName || ''}</div>
                <div className="sheet-signatory-title">{formData.signatoryTitle || ''}</div>
              </div>
            </div>

            {/* Letterhead Footer pinned to bottom */}
            {formData.showFooter && (
              <footer className="sheet-footer">
                <div className="sheet-footer-content">
                  <div className="footer-office-col">
                    {formData.office1Title && (
                      <div className="footer-line footer-heading">
                        <FooterIcon type="pin" />
                        <span>{formData.office1Title}</span>
                      </div>
                    )}
                    {formData.office1Line1 && (
                      <div className="footer-line footer-indent-none">{formData.office1Line1}</div>
                    )}
                    {formData.office1Phone && (
                      <div className="footer-line">
                        <FooterIcon type="phone" />
                        <span>{formData.office1Phone}</span>
                      </div>
                    )}
                    {formData.office1Fax && (
                      <div className="footer-line">
                        <FooterIcon type="fax" />
                        <span>{formData.office1Fax}</span>
                      </div>
                    )}
                    {formData.office1Email && (
                      <div className="footer-line">
                        <FooterIcon type="mail" />
                        <span>{formData.office1Email}</span>
                      </div>
                    )}
                  </div>

                  <div className="footer-office-col">
                    {formData.office2Title && (
                      <div className="footer-line footer-heading">
                        <FooterIcon type="pin" />
                        <span>{formData.office2Title}</span>
                      </div>
                    )}
                    {formData.office2Line1 && (
                      <div className="footer-line footer-indent-none">{formData.office2Line1}</div>
                    )}
                    {formData.office2Line2 && (
                      <div className="footer-line footer-indent-none">{formData.office2Line2}</div>
                    )}
                    {formData.office2Phone && (
                      <div className="footer-line">
                        <FooterIcon type="phone" />
                        <span>{formData.office2Phone}</span>
                      </div>
                    )}
                    {formData.office2Fax && (
                      <div className="footer-line">
                        <FooterIcon type="fax" />
                        <span>{formData.office2Fax}</span>
                      </div>
                    )}
                  </div>

                  <div className="footer-badges-col">
                    {formData.showBrandBadges && <FooterBrandBadgesSvg />}
                  </div>
                </div>

                {/* Bottom diagonal grey/red banner */}
                <div className="sheet-bottom-banner">
                  <div className="banner-grey" />
                  <div className="banner-red">
                    <span>{formData.website || 'www.apag.com.pk'}</span>
                  </div>
                </div>
              </footer>
            )}
          </article>
        </div>
      </div>
    </div>
  );
}

function FragmentSection({ section, isFourCol, results }) {
  return (
    <>
      <tr className="section-row">
        {isFourCol ? (
          <>
            <td className="col-center bold">{section.code}</td>
            <td className="col-left bold">{section.title}</td>
            <td className="col-center"></td>
            <td className="col-center bold">{section.limitHeader || ''}</td>
          </>
        ) : (
          <>
            <td className="col-left bold">{section.title}</td>
            <td className="col-center bold">{section.limitHeader || ''}</td>
            <td className="col-center bold">{section.limitHeader || ''}</td>
          </>
        )}
      </tr>
      {section.rows.map((row) => (
        <tr key={row.key}>
          {isFourCol && <td className="col-center">{row.sn}</td>}
          <td className="col-left">{renderSubscript(row.label)}</td>
          <td className="col-center result-cell">{results[row.key] || ''}</td>
          <td className="col-center">{renderSubscript(row.limit)}</td>
        </tr>
      ))}
    </>
  );
}
