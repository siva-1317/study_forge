import { FileUp, LoaderCircle } from 'lucide-react';
import { useRef, useState } from 'react';

export default function UploadDropzone({ onUpload, loading }) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = async (file) => {
    if (!file) return;
    await onUpload(file);
  };

  return (
    <div
      className={`rounded-[2rem] border border-dashed p-6 text-center transition ${
        isDragging ? 'border-emerald-300 bg-emerald-300/10' : 'border-white/15 bg-white/5'
      }`}
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={async (event) => {
        event.preventDefault();
        setIsDragging(false);
        await handleFile(event.dataTransfer.files?.[0]);
      }}
    >
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-400/10 text-cyan-100">
        {loading ? <LoaderCircle className="animate-spin" /> : <FileUp />}
      </div>
      <h3 className="mt-4 text-lg font-medium text-white">Drop PDF, DOCX, or image files here</h3>
      <p className="mt-2 text-sm text-slate-400">
        Study Forge extracts text, diagrams, and key concepts into this subject workspace.
      </p>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="mt-5 rounded-2xl bg-white px-5 py-3 text-sm font-medium text-slate-950 transition hover:bg-emerald-200"
      >
        Choose file
      </button>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.docx,.png,.jpg,.jpeg"
        className="hidden"
        onChange={(event) => handleFile(event.target.files?.[0])}
      />
    </div>
  );
}
