import React from 'react';

interface HeaderProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onReset: () => void;
  onSaveLocal: () => void;
  statusMessage: string | null;
}

export const Header: React.FC<HeaderProps> = ({
  theme,
  onToggleTheme,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onReset,
  onSaveLocal,
  statusMessage,
}) => {
  return (
    <header className="studio-header">
      <div className="header-brand">
        <div className="header-title-row">
          <h1 className="header-title">Noise Custom Watch Face Studio</h1>
          <span className="status-pill status-pill--warning">
            Target: ColorFit Victor (NSW-125) · Protocol Unverified
          </span>
        </div>
        <p className="muted-note">
          100% client-side · Photos never leave your browser · No accounts or tracking
        </p>
      </div>

      <div className="header-actions" role="toolbar" aria-label="Project controls">
        {statusMessage && (
          <span className="toast-banner" role="status" aria-live="polite">
            {statusMessage}
          </span>
        )}
        <button type="button" className="btn" onClick={onUndo} disabled={!canUndo} title="Undo (Ctrl/Cmd+Z)">
          Undo
        </button>
        <button type="button" className="btn" onClick={onRedo} disabled={!canRedo} title="Redo (Ctrl/Cmd+Shift+Z)">
          Redo
        </button>
        <button type="button" className="btn" onClick={onSaveLocal}>
          Save Local
        </button>
        <button type="button" className="btn btn-danger" onClick={onReset}>
          Reset
        </button>
        <button
          type="button"
          className="btn"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
        >
          {theme === 'dark' ? 'Light Theme' : 'Dark Theme'}
        </button>
      </div>
    </header>
  );
};
