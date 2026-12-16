interface ErrorMessageProps {
  title?: string
  message: string
  onRetry: () => void
}

export function ErrorMessage({
  title = 'Failed to load shows.',
  message,
  onRetry,
}: ErrorMessageProps) {
  return (
    <div
      role="alert"
      className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-xl border border-slate-800 bg-slate-900 p-8 text-center"
    >
      <p className="text-lg font-semibold text-rose-400">{title}</p>
      <p className="text-sm text-slate-400">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="rounded-lg bg-amber-400 px-4 py-2 font-semibold text-slate-950 transition-colors hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
      >
        Try again
      </button>
    </div>
  )
}
