import { ExternalLink, X } from 'lucide-react';
import { CHARTER_PDF_PATH } from '../data/rolleroPortfolio';

interface CharterModalProps {
  open: boolean;
  onClose: () => void;
}

export function CharterModal({ open, onClose }: CharterModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="charter-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-lg w-full max-w-5xl h-[86vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h2
              id="charter-modal-title"
              className="font-display text-base font-semibold text-slate-900 truncate"
            >
              Master Governance Package — ROLLERO Assets LLC
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              Ref: ENT-001 to ENT-020 · Part I Umbrella Partnership & Part II IP Assignment
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={CHARTER_PDF_PATH}
              download="ROLLERO_Assets_LLC_Master_Governance_Package.pdf"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 border border-slate-300 rounded-md hover:bg-slate-50 whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Download PDF</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-500 hover:text-slate-900 rounded-md focus-visible:outline-2 focus-visible:outline-blue-700"
              aria-label="Close document viewer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 bg-slate-100 min-h-0">
          <iframe
            src={CHARTER_PDF_PATH}
            title="ROLLERO Assets LLC Master Governance Package PDF"
            className="w-full h-full border-0"
          />
        </div>
      </div>
    </div>
  );
}
