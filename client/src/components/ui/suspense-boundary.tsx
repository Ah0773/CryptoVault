import React from 'react';
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

/**
 * Default loading skeleton for common page layouts
 */
export function DefaultSkeleton() {
  return (
    <div className="w-full space-y-4 animate-pulse">
      <Skeleton className="h-12 w-3/4 rounded-lg mb-6" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array(6).fill(0).map((_, index) => (
          <Card key={index} className="overflow-hidden">
            <Skeleton className="h-48 w-full rounded-none" />
            <CardHeader className="pb-2">
              <Skeleton className="h-6 w-3/4 rounded-lg" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-4 w-full rounded-lg mb-2" />
              <Skeleton className="h-4 w-2/3 rounded-lg" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

/**
 * Compact skeleton for smaller components 
 */
export function CompactSkeleton() {
  return (
    <div className="w-full space-y-2 animate-pulse">
      <Skeleton className="h-8 w-1/2 rounded-lg" />
      <Skeleton className="h-24 w-full rounded-lg" />
      <div className="flex items-center justify-between mt-4">
        <Skeleton className="h-8 w-24 rounded-lg" />
        <Skeleton className="h-8 w-24 rounded-lg" />
      </div>
    </div>
  );
}

export default { DefaultSkeleton, CompactSkeleton };