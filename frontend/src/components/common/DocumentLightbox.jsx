import { ExternalLink } from 'lucide-react';
import { Modal } from './Modal.jsx';

export const DocumentLightbox = ({
  src,
  onClose,
  title = 'Document High-Resolution Inspector',
  note = 'Full resolution document stored on Supabase',
  linkText = 'Open in new tab',
}) => (
  <Modal isOpen={!!src} onClose={onClose} title={title} maxWidth="max-w-4xl">
    <div className="space-y-3">
      <div className="max-h-[75vh] flex items-center justify-center bg-slate-950 rounded-2xl overflow-hidden p-2">
        <img src={src} alt="Document full size" className="max-h-[72vh] w-auto object-contain rounded-xl" />
      </div>
      <div className="flex justify-between items-center text-xs text-slate-500 px-1">
        <span>{note}</span>
        <a
          href={src}
          target="_blank"
          rel="noopener noreferrer"
          className="text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1"
        >
          {linkText} <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  </Modal>
);
