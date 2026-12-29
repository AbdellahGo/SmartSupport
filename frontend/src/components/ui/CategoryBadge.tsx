const CATEGORY_STYLES: Record<string, string> = {
  Bug: 'bg-red-50 border-red-200 text-red-800',
  "Demande d'information": 'bg-blue-50 border-blue-200 text-blue-800',
  Facturation: 'bg-slate-50 border-slate-300 text-slate-700',
};

export function CategoryBadge({ label }: { label: string | null }) {
  if (!label) {
    // Dashed border distinguishes an unclassified ticket from stored categories.
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-md border border-dashed border-slate-400 bg-white text-slate-500 text-xs font-medium whitespace-nowrap">
        Non classée
      </span>
    );
  }

  const style =
    CATEGORY_STYLES[label] ?? 'bg-slate-50 border-slate-300 text-slate-700';

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md border text-xs font-medium whitespace-nowrap ${style}`}
    >
      {label}
    </span>
  );
}
