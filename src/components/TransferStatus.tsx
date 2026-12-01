import React, { useRef, useState } from 'react';
import type { WatchFaceDocument } from '../editor/editorTypes';
import { exportWatchFacePng, sanitizeFileName, triggerBlobDownload } from '../export/pngExport';
import { compileWatchFaceBinary } from '../export/faceCompiler';
import { parseProjectJson, serializeProjectJson } from '../storage/projectStore';

interface TransferStatusProps {
  doc: WatchFaceDocument;
  loadedImage: HTMLImageElement | null;
  clipToBezel: boolean;
  onImportProject: (doc: WatchFaceDocument) => void;
}

export const TransferStatus: React.FC<TransferStatusProps> = ({
  doc,
  loadedImage,
  clipToBezel,
  onImportProject,
}) => {
  const projectInputRef = useRef<HTMLInputElement | null>(null);
  const [exportMessage, setExportMessage] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  const compileCheck = compileWatchFaceBinary(doc, null);

  const handleExportPng = async () => {
    setExportError(null);
    setExportMessage(null);
    try {
      const blob = await exportWatchFacePng(doc, loadedImage, clipToBezel);
      const fileName = `${sanitizeFileName(doc.name)}-preview.png`;
      triggerBlobDownload(blob, fileName);
      setExportMessage(`Exported PNG preview (${fileName}). This is a local image preview, not an installed watch face.`);
    } catch (err) {
      setExportError(err instanceof Error ? err.message : 'Failed to export PNG preview.');
    }
  };

  const handleExportProjectJson = () => {
    setExportError(null);
    setExportMessage(null);
    const json = serializeProjectJson(doc);
    const blob = new Blob([json], { type: 'application/json' });
    const fileName = `${sanitizeFileName(doc.name)}.watchface.json`;
    triggerBlobDownload(blob, fileName);
    setExportMessage(`Saved project file (${fileName}) locally.`);
  };

  const handleImportProjectJson = async (event: React.ChangeEvent<HTMLInputElement>) => {
    setExportError(null);
    setExportMessage(null);
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseProjectJson(text);
      onImportProject(parsed);
      setExportMessage(`Loaded project "${parsed.name}" from ${file.name}.`);
    } catch (err) {
      setExportError(err instanceof Error ? err.message : 'Could not load project JSON.');
    } finally {
      event.target.value = '';
    }
  };

  return (
    <div className="section-block">
      <h3 className="section-title">Export &amp; Watch Transfer</h3>

      <div className="btn-row">
        <button type="button" className="btn btn-primary" onClick={handleExportPng}>
          Export PNG Preview
        </button>
        <button type="button" className="btn" onClick={handleExportProjectJson}>
          Export Project JSON
        </button>
        <button type="button" className="btn" onClick={() => projectInputRef.current?.click()}>
          Load Project JSON
        </button>
      </div>

      <input
        ref={projectInputRef}
        type="file"
        accept="application/json,.json"
        onChange={handleImportProjectJson}
        style={{ display: 'none' }}
        aria-label="Load watch-face project JSON"
      />

      <div className="notice-box notice-box--warning">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
          <strong>Install to Watch</strong>
          <button
            type="button"
            className="btn"
            disabled
            aria-disabled="true"
            title="Disabled until exact ColorFit Pro model protocol is verified"
          >
            Install (Disabled)
          </button>
        </div>
        <p className="muted-note">
          {compileCheck.supported
            ? 'Verified protocol ready.'
            : compileCheck.reason}
        </p>
      </div>

      {exportMessage && (
        <p className="muted-note" style={{ color: 'var(--success)' }} role="status">
          {exportMessage}
        </p>
      )}
      {exportError && (
        <p className="muted-note" style={{ color: 'var(--danger)' }} role="alert">
          {exportError}
        </p>
      )}
    </div>
  );
};
