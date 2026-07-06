interface SkeletonCardProps {
  lines?: number;
  showAvatar?: boolean;
  showThumb?: boolean;
  className?: string;
}

function Skeleton({
  className = "",
  style,
}: { className?: string; style?: React.CSSProperties }) {
  return (
    <div
      className={`rounded-md bg-muted animate-pulse ${className}`}
      style={{ background: "oklch(0.22 0.01 260)", ...style }}
    />
  );
}

export function SkeletonCard({
  lines = 2,
  showAvatar = false,
  showThumb = false,
  className = "",
}: SkeletonCardProps) {
  return (
    <div
      className={`rounded-2xl p-4 border border-border bg-card ${className}`}
      data-ocid="skeleton_card"
    >
      {showThumb && <Skeleton className="w-full h-40 mb-4" />}
      <div className="flex items-start gap-3">
        {showAvatar && (
          <Skeleton className="w-10 h-10 rounded-full flex-shrink-0" />
        )}
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-2/3" />
          {Array.from({ length: lines }, (_, i) => `skeleton-line-${i}`).map(
            (id, i) => (
              <Skeleton
                key={id}
                className="h-3"
                style={
                  {
                    width: i === lines - 1 ? "45%" : "90%",
                  } as React.CSSProperties
                }
              />
            ),
          )}
        </div>
      </div>
    </div>
  );
}
