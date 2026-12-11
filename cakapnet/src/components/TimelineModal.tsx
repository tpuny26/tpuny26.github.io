import {CheckCircle2, Navigation, X} from 'lucide-react';
import {useEffect} from 'react';
import {SESSION_DURATION_MINUTES, WEB_NODES} from '../data/content';

interface TimelineModalProps {
  open: boolean;
  completedNodeIds: number[];
  focusedNodeId: number;
  onTravelToNode: (nodeId: number, openOnArrive: boolean) => void;
  onClose: () => void;
}

export function TimelineModal({
  open,
  completedNodeIds,
  focusedNodeId,
  onTravelToNode,
  onClose,
}: TimelineModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Alur petualangan 90 menit"
      className="absolute inset-0 z-40 flex items-center justify-center bg-[#081018]/85 p-4 lg:p-8"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-full rounded-xl border border-hairline bg-surface p-5 lg:p-6 flex flex-col gap-4 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-hairline pb-3 shrink-0">
          <div>
            <p className="text-xs text-ink-muted">
              Panduan Alokasi Waktu · {SESSION_DURATION_MINUTES} Menit (2 × 45 mnt)
            </p>
            <h2 className="text-xl font-bold text-ink">Peta Rute Delapan Simpul Jaring</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan alur"
            className="inline-flex items-center justify-center h-9 w-9 rounded-lg text-ink-secondary hover:text-ink hover:bg-surface-muted cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 overflow-y-auto pr-1">
          {WEB_NODES.map((node) => {
            const done = completedNodeIds.includes(node.id);
            const active = focusedNodeId === node.id;
            return (
              <div
                key={node.id}
                className={`rounded-lg p-3.5 flex flex-col justify-between gap-2.5 ${
                  active ? 'bg-accent-soft/75' : 'bg-surface-muted/80'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-[11px] text-ink-muted tabular-nums">
                    <span>
                      Simpul {node.code} · {node.kindLabel}
                    </span>
                    <span className="font-mono text-ink font-semibold">{node.timeRange}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {done && (
                      <CheckCircle2 className="h-4 w-4 text-safe shrink-0" aria-label="Tuntas" />
                    )}
                    <h3 className="text-sm font-bold text-ink">
                      {node.realmName} — {node.shortLabel}
                    </h3>
                  </div>
                  <p className="text-xs text-ink-secondary leading-snug">{node.objective}</p>
                </div>

                <div className="flex items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      onTravelToNode(node.id, false);
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-surface text-xs font-semibold text-ink hover:bg-canvas cursor-pointer whitespace-nowrap"
                  >
                    <Navigation className="h-3 w-3 text-accent" aria-hidden="true" />
                    <span>Jalan ke Simpul</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onTravelToNode(node.id, true);
                      onClose();
                    }}
                    className="inline-flex items-center h-8 px-3 rounded-md bg-accent text-white text-xs font-semibold hover:bg-accent-hover cursor-pointer whitespace-nowrap"
                  >
                    Masuk Langsung
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
