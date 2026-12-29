import { useRef, useState } from 'react';
import { COA_TEMPLATES, evaluateSpecStatus } from '../data/coaDefaults';

function formatSubscript(text) {
  if (!text || !text.includes('\u2082')) return text;
  const parts = text.split('\u2082');
  return parts.map((part, idx) => (
    <span key={idx}>
      {part}
      {idx < parts.length - 1 && <sub>2</sub>}
    </span>
  ));
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Could not read image file'));
    reader.readAsDataURL(file);
  });
}

export function CoaForm({
  formData,
  errors,
  unlockedDefaults,
  onFieldChange,
  onResultChange,
  onToggleDefaultEdit,
  onRestoreDefault,
  onTemplateChange,
  onUploadError,
}) {
  const logoInputRef = useRef(null);
  const stampInputRef = useRef(null);
  const inputRefs = useRef({});
  const [showAdvancedHeader, setShowAdvancedHeader] = useState(false);
  const [showFooterEditor, setShowFooterEditor] = useState(false);

  const template = COA_TEMPLATES[formData.templateId] || COA_TEMPLATES.cooking_oil;

  const handleImageUpload = async (e, targetField) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onUploadError?.('Please select a PNG, JPG, or WebP image file.');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      onUploadError?.('Image size must be under 4 MB.');
      return;
    }
    try {
      const dataUrl = await fileToDataUrl(file);
      onFieldChange(targetField, dataUrl);
    } catch {
      onUploadError?.('Failed to read the selected image.');
    }
    e.target.value = '';
  };

  return (
    <div className="coa-form">
      {Object.keys(errors).length > 0 && (
        <div className="form-error-banner" role="alert">
          <strong>Please fix {Object.keys(errors).length} required field{Object.keys(errors).length > 1 ? 's' : ''}:</strong>
          <ul>
            {Object.values(errors).map((msg, i) => (
              <li key={i}>{msg}</li>
            ))}
          </ul>
        </div>
      )}

      {/* 1. Template & Company Heading */}
      <section className="form-card">
        <div className="form-card-header">
          <span className="step-badge">1</span>
          <div>
            <h3>Company, Brand &amp; Logo</h3>
            <p className="card-sub">Edit brand heading, product name, or replace the logo</p>
          </div>
        </div>

        <div className="field-grid two-col">
          <div className="field-group span-2">
            <label htmlFor="templateId">Certificate Template</label>
            <select
              id="templateId"
              value={formData.templateId}
              onChange={(e) => onTemplateChange(e.target.value)}
            >
              {Object.values(COA_TEMPLATES).map((tpl) => (
                <option key={tpl.id} value={tpl.id}>
                  {tpl.name}
                </option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="brandName">
              Brand / Company Heading
              <span className="hint-tag">Editable</span>
            </label>
            <input
              id="brandName"
              type="text"
              value={formData.brandName}
              onChange={(e) => onFieldChange('brandName', e.target.value)}
              placeholder="e.g. Suprem'O"
            />
          </div>

          <div className="field-group">
            <label htmlFor="productName">Product Name</label>
            <input
              id="productName"
              type="text"
              value={formData.productName}
              onChange={(e) => onFieldChange('productName', e.target.value)}
              placeholder="e.g. Cooking Oil"
            />
          </div>

          <div className="field-group">
            <label htmlFor="subtitleSuffix">Subtitle Suffix</label>
            <input
              id="subtitleSuffix"
              type="text"
              value={formData.subtitleSuffix}
              onChange={(e) => onFieldChange('subtitleSuffix', e.target.value)}
              placeholder="e.g. Brand (optional)"
            />
          </div>

          <div className="field-group">
            <label>Company Logo</label>
            <div className="inline-upload-row">
              <input
                ref={logoInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                onChange={(e) => handleImageUpload(e, 'customLogo')}
                hidden
              />
              <button
                type="button"
                className="btn-outline-sm"
                onClick={() => logoInputRef.current?.click()}
              >
                {formData.customLogo ? 'Replace Logo' : 'Upload Logo'}
              </button>
              {formData.customLogo && (
                <button
                  type="button"
                  className="btn-ghost-sm danger"
                  onClick={() => onFieldChange('customLogo', null)}
                >
                  Use Default
                </button>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          className="collapse-toggle"
          onClick={() => setShowAdvancedHeader((v) => !v)}
        >
          {showAdvancedHeader ? '▾ Hide company name & certification line' : '▸ Edit company legal name, title & certification line'}
        </button>

        {showAdvancedHeader && (
          <div className="field-grid two-col advanced-box">
            <div className="field-group span-2">
              <label htmlFor="companyName">Company Legal Name</label>
              <input
                id="companyName"
                type="text"
                value={formData.companyName}
                onChange={(e) => onFieldChange('companyName', e.target.value)}
              />
            </div>
            <div className="field-group span-2">
              <label htmlFor="companyCertLine">Certification Line</label>
              <input
                id="companyCertLine"
                type="text"
                value={formData.companyCertLine}
                onChange={(e) => onFieldChange('companyCertLine', e.target.value)}
              />
            </div>
            <div className="field-group span-2">
              <label htmlFor="title">Certificate Title</label>
              <input
                id="title"
                type="text"
                value={formData.title}
                onChange={(e) => onFieldChange('title', e.target.value)}
              />
            </div>
          </div>
        )}
      </section>

      {/* 2. Batch, Dates & Optional COA/Customer Info */}
      <section className="form-card">
        <div className="form-card-header">
          <span className="step-badge">2</span>
          <div>
            <h3>Batch, Dates &amp; Customer</h3>
            <p className="card-sub">Required batch dates appear left; optional fields appear right</p>
          </div>
        </div>

        <div className="field-grid two-col">
          <div className="field-group span-2">
            <label htmlFor="batchNumber">
              Batch Number <span className="req">*</span>
            </label>
            <input
              id="batchNumber"
              type="text"
              className={errors.batchNumber ? 'input-error' : ''}
              value={formData.batchNumber}
              onChange={(e) => onFieldChange('batchNumber', e.target.value)}
              placeholder="e.g. L/12-26"
            />
            {errors.batchNumber && <span className="field-err-msg">{errors.batchNumber}</span>}
          </div>

          <div className="field-group">
            <label htmlFor="mfgDate">
              Production / MFG Date <span className="req">*</span>
            </label>
            <input
              id="mfgDate"
              type="date"
              className={errors.mfgDate ? 'input-error' : ''}
              value={formData.mfgDate}
              onChange={(e) => onFieldChange('mfgDate', e.target.value)}
            />
            {errors.mfgDate && <span className="field-err-msg">{errors.mfgDate}</span>}
          </div>

          <div className="field-group">
            <label htmlFor="bestBefore">
              Best Before / Expiry <span className="req">*</span>
            </label>
            <input
              id="bestBefore"
              type="date"
              className={errors.bestBefore ? 'input-error' : ''}
              value={formData.bestBefore}
              onChange={(e) => onFieldChange('bestBefore', e.target.value)}
            />
            {errors.bestBefore && <span className="field-err-msg">{errors.bestBefore}</span>}
          </div>

          <div className="field-group">
            <label htmlFor="coaNumber">COA Number <span className="opt-tag">Optional</span></label>
            <input
              id="coaNumber"
              type="text"
              value={formData.coaNumber}
              onChange={(e) => onFieldChange('coaNumber', e.target.value)}
              placeholder="e.g. COA-2026-041"
            />
          </div>

          <div className="field-group">
            <label htmlFor="analysisDate">Date of Analysis <span className="opt-tag">Optional</span></label>
            <input
              id="analysisDate"
              type="date"
              value={formData.analysisDate}
              onChange={(e) => onFieldChange('analysisDate', e.target.value)}
            />
          </div>

          <div className="field-group span-2">
            <label htmlFor="customerName">Customer Name <span className="opt-tag">Optional</span></label>
            <input
              id="customerName"
              type="text"
              value={formData.customerName}
              onChange={(e) => onFieldChange('customerName', e.target.value)}
              placeholder="Leave blank if general certificate"
            />
          </div>
        </div>
      </section>

      {/* 3 & 4. Laboratory Test Results (Fixed Labels & Limits) */}
      {template.sections.map((section, sectionIdx) => (
        <section className="form-card" key={section.title}>
          <div className="form-card-header">
            <span className="step-badge">{sectionIdx + 3}</span>
            <div className="header-with-pill">
              <div>
                <h3>
                  {section.code ? `${section.code}. ` : ''}
                  {section.title}
                </h3>
                <p className="card-sub">
                  Standard test names &amp; limits are locked — enter only results
                </p>
              </div>
              {section.limitHeader && section.limitHeader !== '---' && (
                <span className="fixed-pill">{section.limitHeader}</span>
              )}
            </div>
          </div>

          <div className="test-rows-list">
            {section.rows.map((row) => {
              const isFixed = row.fixedValue !== undefined;
              const hasDefault = row.defaultValue !== undefined;
              const isUnlocked = Boolean(unlockedDefaults?.[row.key]);
              const isReadOnly = isFixed || (hasDefault && !isUnlocked);
              const value = isFixed
                ? row.fixedValue
                : formData.results[row.key] ?? '';
              const isModified = hasDefault && value !== row.defaultValue;
              const spec = evaluateSpecStatus(row, value);

              return (
                <div
                  className={`test-input-row ${isFixed ? 'row-fixed' : ''} ${hasDefault && !isUnlocked ? 'row-default-locked' : ''}`}
                  key={row.key}
                >
                  <div className="test-meta">
                    <div className="test-label-line">
                      {row.sn && <span className="sn-chip">{row.sn}</span>}
                      <span className="test-fixed-label">{formatSubscript(row.label)}</span>
                      {isFixed && <span className="mode-pill fixed">Fixed</span>}
                      {hasDefault && !isModified && (
                        <span className="mode-pill default">Default</span>
                      )}
                      {isModified && (
                        <span className="mode-pill edited">Edited</span>
                      )}
                    </div>
                    {row.limit && (
                      <div className="test-limit-line">
                        {formatSubscript(template.columns[template.columns.length - 1].label === 'PSQCA LIMITS' ? 'Limit' : 'Method')}:{' '}
                        <strong>{formatSubscript(row.limit)}</strong>
                      </div>
                    )}
                  </div>

                  <div className="test-input-wrap">
                    <div className="test-input-action-row">
                      <input
                        ref={(el) => {
                          inputRefs.current[row.key] = el;
                        }}
                        type="text"
                        inputMode={row.type === 'number' ? 'decimal' : 'text'}
                        aria-label={row.label}
                        readOnly={isReadOnly}
                        className={[
                          isReadOnly ? 'input-locked' : '',
                          errors[`result_${row.key}`] || spec?.status === 'invalid'
                            ? 'input-error'
                            : spec?.status === 'warn'
                            ? 'input-warn'
                            : spec?.status === 'pass'
                            ? 'input-pass'
                            : '',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                        value={value}
                        onChange={(e) => {
                          if (!isReadOnly) onResultChange(row.key, e.target.value);
                        }}
                        placeholder={row.placeholder}
                      />
                      {hasDefault && (
                        <div className="row-action-btns">
                          <button
                            type="button"
                            className={`edit-row-btn ${isUnlocked ? 'active' : ''}`}
                            onClick={() => {
                              const nextUnlocked = !isUnlocked;
                              onToggleDefaultEdit?.(row.key);
                              if (nextUnlocked) {
                                setTimeout(() => {
                                  inputRefs.current[row.key]?.focus();
                                  inputRefs.current[row.key]?.select();
                                }, 0);
                              }
                            }}
                          >
                            {isUnlocked ? 'Done' : 'Edit'}
                          </button>
                          {isModified && (
                            <button
                              type="button"
                              className="restore-row-btn"
                              onClick={() => onRestoreDefault?.(row.key, row.defaultValue)}
                              title={`Restore default (${row.defaultValue})`}
                            >
                              Reset
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                    {spec && !isFixed && (
                      <span className={`spec-badge ${spec.status}`}>{spec.text}</span>
                    )}
                    {errors[`result_${row.key}`] && (
                      <span className="field-err-msg">{errors[`result_${row.key}`]}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ))}

      {/* 5. Signatory, Stamp & Footer */}
      <section className="form-card">
        <div className="form-card-header">
          <span className="step-badge">{template.sections.length + 3}</span>
          <div>
            <h3>Signature, Stamp &amp; Footer</h3>
            <p className="card-sub">Customize QA signatory details or toggle letterhead graphics</p>
          </div>
        </div>

        <div className="field-grid two-col">
          <div className="field-group">
            <label htmlFor="signatoryName">Signatory Name</label>
            <input
              id="signatoryName"
              type="text"
              value={formData.signatoryName}
              onChange={(e) => onFieldChange('signatoryName', e.target.value)}
            />
          </div>
          <div className="field-group">
            <label htmlFor="signatoryTitle">Designation</label>
            <input
              id="signatoryTitle"
              type="text"
              value={formData.signatoryTitle}
              onChange={(e) => onFieldChange('signatoryTitle', e.target.value)}
            />
          </div>
        </div>

        <div className="toggles-row">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={formData.showStamp}
              onChange={(e) => onFieldChange('showStamp', e.target.checked)}
            />
            <span>Show company stamp</span>
          </label>
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={formData.showFooter}
              onChange={(e) => onFieldChange('showFooter', e.target.checked)}
            />
            <span>Show letterhead footer</span>
          </label>
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={formData.showBrandBadges}
              disabled={!formData.showFooter}
              onChange={(e) => onFieldChange('showBrandBadges', e.target.checked)}
            />
            <span>Show footer brand badges</span>
          </label>
        </div>

        <div className="inline-upload-row" style={{ marginTop: 10 }}>
          <input
            ref={stampInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => handleImageUpload(e, 'customStamp')}
            hidden
          />
          <button
            type="button"
            className="btn-outline-sm"
            onClick={() => stampInputRef.current?.click()}
          >
            {formData.customStamp ? 'Replace Stamp / Signature' : 'Upload Custom Stamp / Signature'}
          </button>
          {formData.customStamp && (
            <button
              type="button"
              className="btn-ghost-sm danger"
              onClick={() => onFieldChange('customStamp', null)}
            >
              Use Default Stamp
            </button>
          )}
        </div>

        <button
          type="button"
          className="collapse-toggle"
          onClick={() => setShowFooterEditor((v) => !v)}
        >
          {showFooterEditor ? '▾ Hide footer address editor' : '▸ Edit footer office addresses & website'}
        </button>

        {showFooterEditor && (
          <div className="field-grid two-col advanced-box">
            <div className="field-group span-2">
              <label>Registered Office Title</label>
              <input type="text" value={formData.office1Title} onChange={(e) => onFieldChange('office1Title', e.target.value)} />
            </div>
            <div className="field-group span-2">
              <label>Registered Office Address</label>
              <input type="text" value={formData.office1Line1} onChange={(e) => onFieldChange('office1Line1', e.target.value)} />
            </div>
            <div className="field-group">
              <label>Phone</label>
              <input type="text" value={formData.office1Phone} onChange={(e) => onFieldChange('office1Phone', e.target.value)} />
            </div>
            <div className="field-group">
              <label>Fax</label>
              <input type="text" value={formData.office1Fax} onChange={(e) => onFieldChange('office1Fax', e.target.value)} />
            </div>
            <div className="field-group span-2">
              <label>Email</label>
              <input type="text" value={formData.office1Email} onChange={(e) => onFieldChange('office1Email', e.target.value)} />
            </div>
            <div className="field-group span-2">
              <label>Sales Office Title</label>
              <input type="text" value={formData.office2Title} onChange={(e) => onFieldChange('office2Title', e.target.value)} />
            </div>
            <div className="field-group">
              <label>Sales Address Line 1</label>
              <input type="text" value={formData.office2Line1} onChange={(e) => onFieldChange('office2Line1', e.target.value)} />
            </div>
            <div className="field-group">
              <label>Sales Address Line 2</label>
              <input type="text" value={formData.office2Line2} onChange={(e) => onFieldChange('office2Line2', e.target.value)} />
            </div>
            <div className="field-group">
              <label>Sales Phone</label>
              <input type="text" value={formData.office2Phone} onChange={(e) => onFieldChange('office2Phone', e.target.value)} />
            </div>
            <div className="field-group">
              <label>Sales Fax</label>
              <input type="text" value={formData.office2Fax} onChange={(e) => onFieldChange('office2Fax', e.target.value)} />
            </div>
            <div className="field-group span-2">
              <label>Website Banner</label>
              <input type="text" value={formData.website} onChange={(e) => onFieldChange('website', e.target.value)} />
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
