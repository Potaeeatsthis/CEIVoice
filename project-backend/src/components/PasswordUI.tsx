// Small, presentational password primitives shared by the auth pages and the
// profile security tab. Styling stays with each caller so the flows keep their
// existing look.

import { PASSWORD_RULES } from '@/lib/password';

export function EyeIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  );
}

export function EyeOffIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
    </svg>
  );
}

export function PasswordVisibilityToggle({
  visible,
  onToggle,
  className,
  iconClassName,
}: {
  visible: boolean;
  onToggle: () => void;
  className: string;
  iconClassName?: string;
}) {
  return (
    <button
      type="button"
      tabIndex={-1}
      className={className}
      onClick={onToggle}
      aria-label={visible ? 'Hide password' : 'Show password'}
    >
      {visible ? <EyeOffIcon className={iconClassName} /> : <EyeIcon className={iconClassName} />}
    </button>
  );
}

export function PasswordRequirements({
  results,
  className = 'space-y-1',
}: {
  results: boolean[];
  className?: string;
}) {
  return (
    <ul className={className}>
      {PASSWORD_RULES.map((rule, i) => (
        <li key={rule.label} className="flex items-center gap-2 text-xs">
          {results[i] ? (
            <svg className="h-3.5 w-3.5 text-green-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          ) : (
            <svg className="h-3.5 w-3.5 text-zinc-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          )}
          <span className={results[i] ? 'text-zinc-400' : 'text-zinc-500'}>{rule.label}</span>
        </li>
      ))}
    </ul>
  );
}

export function PasswordStrengthBar({
  score,
  color,
  className = '',
}: {
  score: number;
  color: string;
  className?: string;
}) {
  return (
    <div className={`flex gap-1 h-1.5 ${className}`}>
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className={`h-full flex-1 rounded-full transition-all duration-300 ${
            i < score ? color : 'bg-zinc-800'
          }`}
        />
      ))}
    </div>
  );
}
