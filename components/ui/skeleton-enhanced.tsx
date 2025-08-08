import { cn } from "./utils";

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'rounded' | 'circular';
  animation?: 'pulse' | 'shimmer' | 'wave';
}

function Skeleton({
  className,
  variant = 'default',
  animation = 'shimmer',
  ...props
}: SkeletonProps) {
  return (
    <div
      className={cn(
        "bg-muted",
        {
          'animate-pulse': animation === 'pulse',
          'shimmer': animation === 'shimmer',
          'animate-bounce': animation === 'wave',
          'rounded-lg': variant === 'rounded',
          'rounded-full': variant === 'circular',
          'rounded-md': variant === 'default',
        },
        className
      )}
      {...props}
    />
  );
}

// Specialized skeleton components
function CarCardSkeleton() {
  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden animate-fade-in">
      <Skeleton className="h-48 w-full" variant="default" />
      <div className="p-4 space-y-3">
        <Skeleton className="h-6 w-3/4" variant="rounded" />
        <Skeleton className="h-4 w-1/2" variant="rounded" />
        <div className="flex justify-between items-center">
          <Skeleton className="h-5 w-20" variant="rounded" />
          <Skeleton className="h-8 w-24" variant="rounded" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-6 w-16" variant="rounded" />
          <Skeleton className="h-6 w-20" variant="rounded" />
        </div>
      </div>
    </div>
  );
}

function SearchBarSkeleton() {
  return (
    <div className="max-w-2xl mx-auto">
      <Skeleton className="h-12 w-full" variant="rounded" />
    </div>
  );
}

function StatsCardSkeleton() {
  return (
    <div className="bg-card p-6 rounded-xl border border-border">
      <div className="flex items-center justify-between space-y-0 pb-2">
        <Skeleton className="h-4 w-24" variant="rounded" />
        <Skeleton className="h-4 w-4" variant="circular" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-8 w-16" variant="rounded" />
        <Skeleton className="h-3 w-20" variant="rounded" />
      </div>
    </div>
  );
}

function HeroSkeleton() {
  return (
    <div className="py-16 space-y-8">
      <div className="text-center space-y-4">
        <Skeleton className="h-12 w-96 mx-auto" variant="rounded" />
        <Skeleton className="h-6 w-64 mx-auto" variant="rounded" />
      </div>
      <div className="flex justify-center">
        <Skeleton className="h-10 w-32" variant="rounded" />
      </div>
    </div>
  );
}

export { 
  Skeleton, 
  CarCardSkeleton, 
  SearchBarSkeleton, 
  StatsCardSkeleton,
  HeroSkeleton
};