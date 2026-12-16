interface LoaderProps {
  label?: string
}

export function Loader({ label = 'Loading shows…' }: LoaderProps) {
  return (
    <div
      role="status"
      className="flex flex-col items-center justify-center gap-4 py-24 text-slate-600 dark:text-slate-400"
    >
      <span
        className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-amber-500 dark:border-slate-700 dark:border-t-amber-400"
        aria-hidden="true"
      />
      <span>{label}</span>
    </div>
  )
}
