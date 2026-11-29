export default function Loading() {
  return (
    <div className="min-w-0 max-w-full animate-pulse space-y-4 overflow-x-clip sm:space-y-6">
      <div className="h-36 rounded-2xl bg-[#dcefe3] sm:h-44" />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-3 sm:gap-4">
        <div className="h-24 rounded-xl bg-white ring-1 ring-black/5" />
        <div className="h-24 rounded-xl bg-white ring-1 ring-black/5" />
        <div className="h-24 rounded-xl bg-white ring-1 ring-black/5" />
      </div>
      <div className="h-64 rounded-2xl bg-white ring-1 ring-black/5" />
    </div>
  );
}