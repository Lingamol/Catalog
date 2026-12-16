export function Loader() {
  return (
    <div
      role="status"
      className="flex flex-col items-center justify-center gap-4 py-24 text-slate-400"
    >
      <span
        className="h-10 w-10 animate-spin rounded-full border-4 border-slate-700 border-t-amber-400"
        aria-hidden="true"
      />
      <span>Loading shows…</span>
    </div>
  )
}
