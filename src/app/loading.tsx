export default function Loading() {
  return (
    <div className="container-x py-16">
      <div className="mx-auto max-w-md animate-pulse text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary-500 text-2xl font-extrabold text-white">
          Z
        </div>
        <p className="mt-4 font-medium text-ink-600">Loading Zentro...</p>
        <div className="mt-6 space-y-2">
          <div className="h-3 rounded bg-ink-50" />
          <div className="h-3 w-2/3 rounded bg-ink-50 mx-auto" />
        </div>
      </div>
    </div>
  );
}
