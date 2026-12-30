import {
  BookOpenText,
  BrainCircuit,
  Code2,
  Cpu,
  Database,
  FileCode2,
  GitBranch,
  Sigma,
  Terminal,
} from 'lucide-react';
import type { CategoryId } from '../../shared/types.ts';

interface CategoryIconProps {
  categoryId: CategoryId;
  className?: string;
}

export function CategoryIcon({ categoryId, className = 'w-5 h-5' }: CategoryIconProps) {
  switch (categoryId) {
    case 'c-programming':
      return <Terminal className={className} />;
    case 'cpp':
      return <Cpu className={className} />;
    case 'java':
      return <FileCode2 className={className} />;
    case 'python':
      return <Code2 className={className} />;
    case 'data-structures':
      return <GitBranch className={className} />;
    case 'dbms-sql':
      return <Database className={className} />;
    case 'aptitude':
      return <Sigma className={className} />;
    case 'logical-reasoning':
      return <BrainCircuit className={className} />;
    case 'english-communication':
      return <BookOpenText className={className} />;
  }
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}m ${String(secs).padStart(2, '0')}s`;
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
