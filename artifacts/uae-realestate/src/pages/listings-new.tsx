import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useCreateListing, getGetListingsQueryKey, getGetListingsStatsQueryKey } from "@workspace/api-client-react";
import { PropertyForm } from "@/components/property-form";
import { useToast } from "@/hooks/use-toast";
import { ChevronLeft } from "lucide-react";
import { Link } from "wouter";

export default function NewListing() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createListing = useCreateListing();

  const handleSubmit = (data: any) => {
    createListing.mutate(
      { data },
      {
        onSuccess: (newListing) => {
          queryClient.invalidateQueries({ queryKey: getGetListingsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetListingsStatsQueryKey() });
          toast({
            title: "Listing Created",
            description: "The property has been successfully added to the portfolio.",
          });
          setLocation(`/listings/${newListing.id}`);
        },
        onError: () => {
          toast({
            title: "Error",
            description: "Failed to create listing. Please check the form data.",
            variant: "destructive",
          });
        },
      }
    );
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-10">
      <div className="flex items-center gap-4">
        <Link href="/listings" className="text-gray-500 hover:text-gray-900 transition-colors p-2 -ml-2 rounded-md hover:bg-gray-100">
          <ChevronLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">Add New Listing</h1>
          <p className="text-gray-500 text-sm mt-1">Enter the property details below to add it to the portfolio.</p>
        </div>
      </div>

      <PropertyForm onSubmit={handleSubmit} isSubmitting={createListing.isPending} />
    </div>
  );
}
