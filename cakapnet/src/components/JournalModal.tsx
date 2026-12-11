import {CheckCircle2, RotateCcw, X} from 'lucide-react';
import {useEffect, useState} from 'react';
import {WEB_NODES, getCompletedNodeIds} from '../data/content';
import type {LearningProgress} from '../types/learning';

interface JournalModalProps {
  open: boolean;
  progress: LearningProgress;
  onUpdateField: (field: 'studentName' | 'studentClass', value: string) => void;
  onResetAll: () => void;
  onOpenReport: () => void;
  onClose: () => void;
}

export function JournalModal({
  open,
  progress,
  onUpdateField,
  onResetAll,
  onOpenReport,
  onClose,
}: JournalModalProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!open) {
      setConfirmReset(false);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const doneIds = getCompletedNodeIds(progress);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Jurnal penjelajah siswa"
      className="absolute inset-0 z-40 flex items-center justify-center bg-[#081018]/85 p-4 lg:p-8"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-full rounded-xl border border-hairline bg-surface p-5 lg:p-6 flex flex-col gap-4 overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-hairline pb-3">
          <div>
            <p className="text-xs text-ink-muted tabular-nums">
              Benang tuntas: {doneIds.length} / {WEB_NODES.length} simpul
            </p>
            <h2 className="text-xl font-bold text-ink">Jurnal Penjelajah</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jurnal"
            className="inline-flex items-center justify-center h-9 w-9 rounded-lg text-ink-secondary hover:text-ink hover:bg-surface-muted cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          <div className="sm:col-span-3 space-y-1">
            <label htmlFor="journal-name" className="text-xs font-semibold text-ink block">
              Nama siswa / kelompok
            </label>
            <input
              id="journal-name"
              type="text"
              value={progress.studentName}
              onChange={(e) => onUpdateField('studentName', e.target.value)}
              placeholder="Contoh: Alya Putri"
              className="w-full h-10 px-3 rounded-lg border border-hairline bg-canvas text-sm text-ink"
            />
          </div>
          <div className="sm:col-span-2 space-y-1">
            <label htmlFor="journal-class" className="text-xs font-semibold text-ink block">
              Kelas
            </label>
            <input
              id="journal-class"
              type="text"
              value={progress.studentClass}
              onChange={(e) => onUpdateField('studentClass', e.target.value)}
              placeholder="VIII-B"
              className="w-full h-10 px-3 rounded-lg border border-hairline bg-canvas text-sm text-ink"
            />
          </div>
        </div>

        <ul className="divide-y divide-hairline text-xs">
          {WEB_NODES.map((node) => {
            const done = doneIds.includes(node.id);
            return (
              <li key={node.id} className="flex items-center justify-between gap-3 py-2">
                <span className="text-ink">
                  <span className="font-mono text-ink-muted mr-2">{node.code}.</span>
                  <strong>{node.realmName}</strong> ·{' '}
                  <span className="text-ink-secondary">{node.shortLabel}</span>
                </span>
                <span
                  className={`inline-flex items-center gap-1 font-semibold whitespace-nowrap ${
                    done ? 'text-safe' : 'text-ink-muted'
                  }`}
                >
                  {done && <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
                  <span>{done ? 'Tuntas' : node.timeRange}</span>
                </span>
              </li>
            );
          })}
        </ul>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-3">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-xs font-semibold text-danger hover:bg-danger-soft cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Hapus Progres Lokal</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-ink-secondary">Yakin reset semua?</span>
              <button
                type="button"
                onClick={() => {
                  onResetAll();
                  setConfirmReset(false);
                }}
                className="h-8 px-3 rounded-md bg-danger text-white font-semibold cursor-pointer"
              >
                Ya, Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="h-8 px-3 rounded-md bg-surface-muted text-ink font-semibold cursor-pointer"
              >
                Batal
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenReport();
            }}
            className="h-9 px-4 rounded-lg bg-accent text-white text-xs font-semibold hover:bg-accent-hover cursor-pointer"
          >
            Buka Evaluasi &amp; Rapor
          </button>
        </div>
      </div>
    </div>
  );
}
