export interface PipStateSnapshot {
  displayTime: string;
  phaseLabel: string;
  taskLabel: string;
  isRunning: boolean;
  progress: number;
}

interface DocumentPictureInPicture {
  requestWindow: (options?: {
    width?: number;
    height?: number;
  }) => Promise<Window>;
  window: Window | null;
}

function getDocPip(): DocumentPictureInPicture | null {
  const w = window as unknown as {
    documentPictureInPicture?: DocumentPictureInPicture;
  };
  return w.documentPictureInPicture ?? null;
}

export function isPipSupported(): boolean {
  return Boolean(getDocPip());
}

export class FloatingPipController {
  private pipWin: Window | null = null;
  private onToggleRun: (() => void) | null = null;

  public isOpen(): boolean {
    return Boolean(this.pipWin && !this.pipWin.closed);
  }

  public async open(
    snapshot: PipStateSnapshot,
    onToggleRun: () => void,
    onClosed: () => void
  ): Promise<boolean> {
    const api = getDocPip();
    if (!api) return false;

    if (this.isOpen()) {
      this.pipWin?.focus();
      return true;
    }

    this.onToggleRun = onToggleRun;

    try {
      const win = await api.requestWindow({ width: 290, height: 152 });
      this.pipWin = win;

      win.document.title = 'SproutFlow Mini';
      win.document.body.style.margin = '0';
      win.document.body.style.background = '#101814';
      win.document.body.style.color = '#f3ede3';
      win.document.body.style.fontFamily =
        'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      win.document.body.style.display = 'flex';
      win.document.body.style.flexDirection = 'column';
      win.document.body.style.justifyContent = 'space-between';
      win.document.body.style.height = '100vh';
      win.document.body.style.boxSizing = 'border-box';
      win.document.body.style.padding = '14px 16px';

      win.document.body.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <span id="sf-phase" style="font-size:11px;text-transform:uppercase;letter-spacing:0.08em;color:#9cbda7;font-weight:600;"></span>
          <button id="sf-toggle" style="border:1px solid rgba(232,176,92,0.45);background:rgba(232,176,92,0.18);color:#f5cb86;border-radius:999px;padding:4px 12px;font-size:12px;font-weight:600;cursor:pointer;"></button>
        </div>
        <div style="display:flex;align-items:baseline;justify-content:space-between;margin:4px 0;">
          <div id="sf-time" style="font-family:ui-monospace,SFMono-Regular,monospace;font-size:38px;font-weight:700;letter-spacing:-0.02em;line-height:1;"></div>
        </div>
        <div>
          <div id="sf-task" style="font-size:12px;color:#c5d9cb;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-bottom:8px;"></div>
          <div style="height:5px;border-radius:999px;background:rgba(156,189,167,0.18);overflow:hidden;">
            <div id="sf-bar" style="height:100%;width:0%;background:#e8b05c;border-radius:999px;transition:width 0.5s ease;"></div>
          </div>
        </div>
      `;

      const btn = win.document.getElementById('sf-toggle');
      btn?.addEventListener('click', () => {
        this.onToggleRun?.();
      });

      win.addEventListener('pagehide', () => {
        this.pipWin = null;
        onClosed();
      });

      this.update(snapshot);
      return true;
    } catch {
      return false;
    }
  }

  public update(snapshot: PipStateSnapshot): void {
    if (!this.pipWin || this.pipWin.closed) return;
    const doc = this.pipWin.document;
    const phaseEl = doc.getElementById('sf-phase');
    const timeEl = doc.getElementById('sf-time');
    const taskEl = doc.getElementById('sf-task');
    const btnEl = doc.getElementById('sf-toggle');
    const barEl = doc.getElementById('sf-bar');

    if (phaseEl) phaseEl.textContent = snapshot.phaseLabel;
    if (timeEl) timeEl.textContent = snapshot.displayTime;
    if (taskEl) taskEl.textContent = snapshot.taskLabel || 'SproutFlow Focus';
    if (btnEl) btnEl.textContent = snapshot.isRunning ? 'Pause' : 'Resume';
    if (barEl) {
      barEl.style.width = `${Math.round(Math.max(0, Math.min(1, snapshot.progress)) * 100)}%`;
    }
  }

  public close(): void {
    if (this.pipWin && !this.pipWin.closed) {
      this.pipWin.close();
    }
    this.pipWin = null;
  }
}
