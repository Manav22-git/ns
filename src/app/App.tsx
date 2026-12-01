import React, { useCallback, useEffect, useState } from 'react';
import {
  createDefaultDocument,
  type ImageLayer,
  type OverlayElement,
  type OverlayType,
  type WatchFaceDocument,
} from '../editor/editorTypes';
import {
  canRedo,
  canUndo,
  createHistory,
  pushHistory,
  redoHistory,
  resetHistory,
  undoHistory,
  type HistoryState,
} from '../editor/history';
import {
  clearProjectFromLocalStorage,
  loadProjectFromLocalStorage,
  saveProjectToLocalStorage,
} from '../storage/projectStore';
import { Header } from '../components/Header';
import { EditorToolbar } from '../components/EditorToolbar';
import { DevicePreview } from '../components/DevicePreview';
import { PropertiesPanel } from '../components/PropertiesPanel';
import { TransferStatus } from '../components/TransferStatus';
import { BluetoothPanel } from '../components/BluetoothPanel';

function createNewOverlay(type: OverlayType, doc: WatchFaceDocument): OverlayElement {
  const id = `${type}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const cx = Math.round(doc.width / 2);
  const cy = Math.round(doc.height / 2);

  switch (type) {
    case 'time':
      return {
        id,
        type: 'time',
        label: 'Time',
        x: cx,
        y: Math.round(doc.height * 0.35),
        visible: true,
        color: '#f8fafc',
        opacity: 1,
        format: '24h',
        fontSize: 56,
        fontWeight: '700',
        align: 'center',
      };
    case 'date':
      return {
        id,
        type: 'date',
        label: 'Date',
        x: cx,
        y: Math.round(doc.height * 0.5),
        visible: true,
        color: '#cbd5e1',
        opacity: 1,
        format: 'DDD, MMM D',
        fontSize: 18,
        fontWeight: '600',
        align: 'center',
      };
    case 'text':
      return {
        id,
        type: 'text',
        label: 'Label',
        x: cx,
        y: Math.round(doc.height * 0.7),
        visible: true,
        color: '#38bdf8',
        opacity: 1,
        content: 'NOISE STUDIO',
        fontSize: 16,
        fontWeight: '600',
        align: 'center',
      };
    case 'shape':
      return {
        id,
        type: 'shape',
        label: 'Ring',
        x: cx,
        y: cy,
        visible: true,
        color: '#38bdf8',
        opacity: 0.75,
        shapeKind: 'ring',
        width: Math.round(Math.min(doc.width, doc.height) * 0.55),
        height: Math.round(Math.min(doc.width, doc.height) * 0.55),
        strokeWidth: 4,
        filled: false,
      };
  }
}

export const App: React.FC = () => {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [history, setHistory] = useState<HistoryState<WatchFaceDocument>>(() => {
    const saved = loadProjectFromLocalStorage();
    return createHistory(saved ?? createDefaultDocument());
  });
  const [loadedImage, setLoadedImage] = useState<HTMLImageElement | null>(null);
  const [clipToBezel, setClipToBezel] = useState<boolean>(true);
  const [selectedOverlayId, setSelectedOverlayId] = useState<string | null>(
    () => history.present.overlays[0]?.id ?? null
  );
  const [mobileTab, setMobileTab] = useState<'face' | 'overlays' | 'device'>('face');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const doc = history.present;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Rehydrate HTMLImageElement if loaded from localStorage or JSON import
  useEffect(() => {
    const dataUrl = doc.backgroundImage?.dataUrl;
    if (!dataUrl) {
      setLoadedImage(null);
      return;
    }
    if (loadedImage && loadedImage.src === dataUrl) return;

    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (!cancelled) setLoadedImage(img);
    };
    img.src = dataUrl;
    return () => {
      cancelled = true;
    };
  }, [doc.backgroundImage?.dataUrl, loadedImage]);

  const showStatus = useCallback((msg: string) => {
    setStatusMessage(msg);
  }, []);

  useEffect(() => {
    if (!statusMessage) return;
    const timer = window.setTimeout(() => setStatusMessage(null), 3500);
    return () => window.clearTimeout(timer);
  }, [statusMessage]);

  const commitDocChange = useCallback(
    (updater: (prev: WatchFaceDocument) => WatchFaceDocument) => {
      setHistory((prev) => pushHistory(prev, updater(prev.present)));
    },
    []
  );

  const handleUndo = useCallback(() => {
    setHistory((prev) => undoHistory(prev));
  }, []);

  const handleRedo = useCallback(() => {
    setHistory((prev) => redoHistory(prev));
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        if (e.shiftKey) {
          e.preventDefault();
          handleRedo();
        } else {
          e.preventDefault();
          handleUndo();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleUndo, handleRedo]);

  const handleReset = () => {
    const fresh = createDefaultDocument();
    clearProjectFromLocalStorage();
    setLoadedImage(null);
    setHistory(resetHistory(fresh));
    setSelectedOverlayId(fresh.overlays[0]?.id ?? null);
    showStatus('Project reset to defaults.');
  };

  const handleSaveLocal = () => {
    const res = saveProjectToLocalStorage(doc);
    if (res.ok) {
      showStatus('Saved locally in browser storage.');
    } else {
      showStatus(`Save failed: ${res.error}`);
    }
  };

  const handleImportImage = (layer: ImageLayer, element: HTMLImageElement) => {
    setLoadedImage(element);
    commitDocChange((prev) => ({
      ...prev,
      backgroundImage: layer,
    }));
    showStatus(`Imported "${layer.fileName}" locally.`);
  };

  const handleRemoveImage = () => {
    setLoadedImage(null);
    commitDocChange((prev) => ({
      ...prev,
      backgroundImage: null,
    }));
  };

  const handlePanImage = useCallback(
    (deltaX: number, deltaY: number) => {
      setHistory((prev) => {
        if (!prev.present.backgroundImage) return prev;
        const nextDoc: WatchFaceDocument = {
          ...prev.present,
          backgroundImage: {
            ...prev.present.backgroundImage,
            offsetX: Math.round(prev.present.backgroundImage.offsetX + deltaX),
            offsetY: Math.round(prev.present.backgroundImage.offsetY + deltaY),
          },
        };
        return { ...prev, present: nextDoc };
      });
    },
    []
  );

  const handleAddOverlay = (type: OverlayType) => {
    const created = createNewOverlay(type, doc);
    commitDocChange((prev) => ({
      ...prev,
      overlays: [...prev.overlays, created],
    }));
    setSelectedOverlayId(created.id);
  };

  const handleUpdateOverlay = (id: string, updater: (prev: OverlayElement) => OverlayElement) => {
    commitDocChange((prev) => ({
      ...prev,
      overlays: prev.overlays.map((o) => (o.id === id ? updater(o) : o)),
    }));
  };

  const handleDeleteOverlay = (id: string) => {
    commitDocChange((prev) => ({
      ...prev,
      overlays: prev.overlays.filter((o) => o.id !== id),
    }));
    if (selectedOverlayId === id) {
      setSelectedOverlayId(null);
    }
  };

  const handleImportProject = (imported: WatchFaceDocument) => {
    setHistory((prev) => pushHistory(prev, imported));
    setSelectedOverlayId(imported.overlays[0]?.id ?? null);
    showStatus(`Loaded "${imported.name}".`);
  };

  return (
    <div className="studio-shell">
      <Header
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        canUndo={canUndo(history)}
        canRedo={canRedo(history)}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onReset={handleReset}
        onSaveLocal={handleSaveLocal}
        statusMessage={statusMessage}
      />

      <main className="studio-main">
        <div className="mobile-tabs" role="tablist" aria-label="Studio sections">
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === 'face'}
            className={`mobile-tab-btn ${mobileTab === 'face' ? 'mobile-tab-btn--active' : ''}`}
            onClick={() => setMobileTab('face')}
          >
            Face &amp; Photo
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === 'overlays'}
            className={`mobile-tab-btn ${mobileTab === 'overlays' ? 'mobile-tab-btn--active' : ''}`}
            onClick={() => setMobileTab('overlays')}
          >
            Overlays ({doc.overlays.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === 'device'}
            className={`mobile-tab-btn ${mobileTab === 'device' ? 'mobile-tab-btn--active' : ''}`}
            onClick={() => setMobileTab('device')}
          >
            Export &amp; BLE
          </button>
        </div>

        <div className={`pane-tools ${mobileTab !== 'face' ? 'pane--mobile-hidden' : ''}`}>
          <EditorToolbar
            doc={doc}
            onChangeDoc={commitDocChange}
            onImportImage={handleImportImage}
            onRemoveImage={handleRemoveImage}
            onAddOverlay={(type) => {
              handleAddOverlay(type);
              setMobileTab('overlays');
            }}
          />
        </div>

        <div className="pane-preview">
          <DevicePreview
            doc={doc}
            loadedImage={loadedImage}
            clipToBezel={clipToBezel}
            onToggleClipToBezel={setClipToBezel}
            onPanImage={handlePanImage}
          />
        </div>

        <aside
          className={`panel pane-inspector ${mobileTab === 'face' ? 'pane--mobile-hidden' : ''}`}
          aria-label="Properties, export, and watch connection"
        >
          <h2 className="panel-heading">Inspector &amp; Device</h2>

          <div className={mobileTab !== 'overlays' ? 'pane--mobile-hidden' : ''}>
            <PropertiesPanel
              doc={doc}
              selectedOverlayId={selectedOverlayId}
              onSelectOverlay={setSelectedOverlayId}
              onUpdateOverlay={handleUpdateOverlay}
              onDeleteOverlay={handleDeleteOverlay}
            />
          </div>

          <div className={mobileTab !== 'device' ? 'pane--mobile-hidden' : ''}>
            <TransferStatus
              doc={doc}
              loadedImage={loadedImage}
              clipToBezel={clipToBezel}
              onImportProject={handleImportProject}
            />

            <BluetoothPanel />
          </div>
        </aside>
      </main>
    </div>
  );
};

export default App;
