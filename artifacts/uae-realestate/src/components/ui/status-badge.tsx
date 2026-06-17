import { Badge } from "@/components/ui/badge";

type Status = "available" | "sold" | "rented" | "under_offer" | string;

export function StatusBadge({ status }: { status: Status }) {
  let colorClass = "bg-gray-100 text-gray-800 border-gray-200";
  let label = status;

  switch (status) {
    case "available":
      colorClass = "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800";
      label = "Available";
      break;
    case "sold":
      colorClass = "bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800";
      label = "Sold";
      break;
    case "rented":
      colorClass = "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800";
      label = "Rented";
      break;
    case "under_offer":
      colorClass = "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800";
      label = "Under Offer";
      break;
  }

  return (
    <Badge variant="outline" className={`${colorClass} font-medium tracking-wide`}>
      {label}
    </Badge>
  );
}
