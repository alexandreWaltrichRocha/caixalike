import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'text' | 'circular' | 'rectangular' | 'card';
  width?: string | number;
  height?: string | number;
}

export function Skeleton({ className, variant = 'text', width, height, ...props }: SkeletonProps) {
  const variants = {
    text: 'h-4 rounded-btn',
    circular: 'rounded-full',
    rectangular: 'rounded-btn',
    card: 'rounded-card',
  };

  return (
    <div
      className={twMerge('animate-pulse bg-s3', variants[variant], className)}
      style={{ width, height }}
      {...props}
    />
  );
}

export function CardSkeleton() {
  return (
    <div className="animate-pulse space-y-4 rounded-card border border-border bg-s1 p-6">
      <div className="flex items-center gap-4">
        <Skeleton variant="circular" width={48} height={48} />
        <div className="flex-1 space-y-2">
          <Skeleton variant="text" width="40%" height={24} />
          <Skeleton variant="text" width="60%" height={16} />
        </div>
      </div>
      <Skeleton variant="rectangular" width="100%" height={12} />
      <Skeleton variant="rectangular" width="100%" height={12} />
      <Skeleton variant="rectangular" width="100%" height={12} />
      <Skeleton variant="rectangular" width="100%" height={40} />
    </div>
  );
}

export function TableRowSkeleton(columns = 3) {
  return (
    <tr className="animate-pulse">
      {Array.from({ length: columns }).map((_, i) => (
        <td key={i} className="p-4">
          <Skeleton variant="rectangular" width="80%" height={16} />
        </td>
      ))}
    </tr>
  );
}
