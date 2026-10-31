// What /academies shows when the academy list can't be loaded: a calm note,
// not an error. Used by the page (when built without the API) and by its
// error.tsx (when there is no earlier page to fall back on). No hooks.
export default function DirectoryUnavailable() {
  return (
    <div role="status" className="mx-auto max-w-md border border-forge-line-2 bg-forge-panel px-6 py-5 text-center">
      <p className="text-[15px] font-semibold text-forge-text">The academy list isn&apos;t available right now.</p>
      <p className="mt-1 text-sm leading-[1.6] text-forge-muted">Please check back in a minute.</p>
    </div>
  );
}
