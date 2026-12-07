import { Skeleton } from "@/components/admin/ui"

export default function Loading() {
  return (
    <>
      <div className="delayed-skeleton bg-ink-100 mb-5 h-8 w-48 animate-pulse rounded-lg blur-[2px]" />
      <Skeleton rows={8} />
    </>
  )
}
