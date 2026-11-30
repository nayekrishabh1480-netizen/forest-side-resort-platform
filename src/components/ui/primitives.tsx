import { useEffect, useState, type ReactNode } from 'react';
import { ChevronDown, Info, Leaf, X } from 'lucide-react';
import { useReveal } from '../../hooks/useResource';

export function Reveal({
  children,
  className = '',
  as: Tag = 'div',
}: {
  children: ReactNode;
  className?: string;
  as?: 'div' | 'section' | 'article';
}) {
  const { ref, visible } = useReveal<HTMLDivElement>();
  const Component = Tag as 'div';
  return (
    <Component
      ref={ref}
      className={`reveal-section ${visible ? 'is-visible' : ''} ${className}`.trim()}
    >
      {children}
    </Component>
  );
}

export function SectionKicker({
  children,
  light = false,
  centered = false,
}: {
  children: ReactNode;
  light?: boolean;
  centered?: boolean;
}) {
  return (
    <div
      className={`inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] ${
        centered ? 'justify-center' : ''
      } ${light ? 'text-[#E7DFCE]' : 'text-[#8B715D]'}`}
    >
      <span className={`h-px w-6 ${light ? 'bg-[#D9C8A9]/70' : 'bg-[#8B715D]/70'}`} aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded-xl bg-[#E7E3D9]/80 ${className}`} aria-hidden="true" />;
}

export function Badge({
  children,
  variant = 'ivory',
  className = '',
}: {
  children: ReactNode;
  variant?: 'forest' | 'sage' | 'ivory' | 'terracotta' | 'outline';
  className?: string;
}) {
  const styles: Record<string, string> = {
    forest: 'bg-[#183C32] text-[#FFFFFF]',
    sage: 'bg-[#879B83]/20 text-[#183C32] border border-[#879B83]/40',
    ivory: 'bg-[#F8F7F2] text-[#183C32] border border-[#183C32]/15',
    terracotta: 'bg-[#B77B5B]/15 text-[#8B5335] border border-[#B77B5B]/35',
    outline: 'bg-transparent text-[#777D76] border border-[#777D76]/30',
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium tracking-wide ${styles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

export function NoticeBanner({
  tone = 'info',
  title,
  children,
  action,
}: {
  tone?: 'info' | 'warning' | 'error' | 'success';
  title?: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  const tones = {
    info: 'bg-[#F0EFE8] border-[#879B83]/45 text-[#183C32]',
    warning: 'bg-[#FBF4EC] border-[#B77B5B]/45 text-[#6D4128]',
    error: 'bg-[#FDF0ED] border-[#B77B5B]/60 text-[#7A3520]',
    success: 'bg-[#EBF2EC] border-[#183C32]/30 text-[#183C32]',
  };
  return (
    <div
      role={tone === 'error' || tone === 'warning' ? 'alert' : 'status'}
      className={`flex flex-col gap-3 rounded-2xl border px-5 py-4 text-sm sm:flex-row sm:items-center sm:justify-between ${tones[tone]}`}
    >
      <div className="flex items-start gap-3">
        <Info className="mt-0.5 h-4 w-4 shrink-0 opacity-80" aria-hidden="true" />
        <div className="space-y-0.5 leading-relaxed">
          {title && <p className="font-semibold">{title}</p>}
          <div className="text-[13px] opacity-90">{children}</div>
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function EmptyStateCard({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-[#183C32]/10 bg-[#FFFFFF] px-6 py-12 text-center shadow-xs">
      <span className="mb-4 grid h-12 w-12 place-items-center rounded-full border border-[#879B83]/35 bg-[#F8F7F2] text-[#183C32]">
        <Leaf className="h-5 w-5" aria-hidden="true" />
      </span>
      <h3 className="font-serif text-xl font-medium text-[#183C32]">{title}</h3>
      {description && <p className="mt-2 max-w-md text-sm leading-relaxed text-[#777D76]">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Tabs<T extends string>({
  items,
  active,
  onChange,
  ariaLabel,
}: {
  items: { id: T; label: string; count?: number }[];
  active: T;
  onChange: (id: T) => void;
  ariaLabel: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="inline-flex flex-wrap gap-1.5 rounded-full border border-[#183C32]/12 bg-[#FFFFFF] p-1.5 shadow-xs"
    >
      {items.map((item) => {
        const selected = item.id === active;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(item.id)}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-all duration-200 cursor-pointer ${
              selected
                ? 'bg-[#183C32] text-[#FFFFFF] shadow-xs'
                : 'text-[#777D76] hover:bg-[#F8F7F2] hover:text-[#183C32]'
            }`}
          >
            <span>{item.label}</span>
            {item.count !== undefined && (
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                  selected ? 'bg-[#FFFFFF]/20 text-[#FFFFFF]' : 'bg-[#F8F7F2] text-[#777D76]'
                }`}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function Accordion({
  items,
}: {
  items: { id: string; title: string; content: ReactNode }[];
}) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);
  return (
    <div className="divide-y divide-[#183C32]/12 rounded-2xl border border-[#183C32]/12 bg-[#FFFFFF]">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenId(isOpen ? null : item.id)}
              className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-[#F8F7F2]/60 cursor-pointer"
            >
              <span className="font-serif text-lg font-medium text-[#183C32]">{item.title}</span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-[#8B715D] transition-transform duration-200 ${
                  isOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
            {isOpen && (
              <div className="px-6 pb-5 text-sm leading-relaxed text-[#777D76]">{item.content}</div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function ModalDialog({
  open,
  onClose,
  title,
  children,
  maxWidth = 'max-w-lg',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  maxWidth?: string;
}) {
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#102B24]/65 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={`relative w-full ${maxWidth} max-h-[90vh] overflow-y-auto rounded-3xl border border-[#183C32]/12 bg-[#F8F7F2] p-6 sm:p-8 shadow-2xl`}>
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 className="font-serif text-2xl font-medium text-[#183C32]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#183C32]/15 bg-[#FFFFFF] text-[#183C32] transition hover:bg-[#183C32] hover:text-[#FFFFFF] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
