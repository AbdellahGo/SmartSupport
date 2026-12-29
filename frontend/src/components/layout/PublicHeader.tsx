import { Link } from 'react-router-dom';
import { LifeBuoy } from 'lucide-react';

export function PublicHeader() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between px-4 sm:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 text-slate-900 hover:opacity-90"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-blue-700 text-white">
            <LifeBuoy className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="text-[15px] font-semibold tracking-tight">
            SmartSupport
          </span>
          <span className="hidden sm:inline text-xs text-slate-500 border-l border-slate-200 pl-2.5">
            TechSolutions France
          </span>
        </Link>
      </div>
    </header>
  );
}
