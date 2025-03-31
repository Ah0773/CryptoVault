import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface StatCardProps {
  title: string;
  value: number | string;
  isLoading?: boolean;
  isText?: boolean;
}

export default function StatCard({ title, value, isLoading = false, isText = false }: StatCardProps) {
  return (
    <Card>
      <CardContent className="p-4">
        <p className="text-sm font-medium text-gray-500">{title}</p>
        {isLoading ? (
          <Skeleton className="h-8 w-16 mt-1" />
        ) : (
          <p className={`text-2xl font-display font-bold ${isText ? '' : ''}`}>
            {value}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
