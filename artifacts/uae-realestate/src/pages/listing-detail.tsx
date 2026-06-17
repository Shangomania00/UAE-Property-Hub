import { useState } from "react";
import { useLocation, useParams, Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetListing,
  getGetListingQueryKey,
  useUpdateListing,
  useDeleteListing,
  useCreateListing,
  getGetListingsQueryKey,
  getGetListingsStatsQueryKey,
} from "@workspace/api-client-react";
import { PropertyForm } from "@/components/property-form";
import { PropertyTypeIcon } from "@/components/property-type-icon";
import { useToast } from "@/hooks/use-toast";
import {
  ChevronLeft,
  Edit,
  Trash2,
  MapPin,
  BedDouble,
  Bath,
  Square,
  User,
  Mail,
  Phone,
  Calendar,
  Loader2,
  MessageCircle,
  Copy,
} from "lucide-react";
import { formatPrice, formatNumber } from "@/lib/format";
import { StatusBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";

function buildWhatsAppLink(listing: {
  title: string;
  type: string;
  listingType: string;
  status: string;
  price: number;
  size: number;
  bedrooms: number;
  bathrooms: number;
  emirate: string;
  community: string;
  address?: string | null;
  agentPhone?: string | null;
}): string | null {
  if (!listing.agentPhone) return null;
  const phone = listing.agentPhone.replace(/[\s\-()]/g, "").replace(/^\+/, "");
  const msg = [
    `Hello, I am interested in the following property:`,
    ``,
    `*${listing.title}*`,
    `Type: ${listing.type.charAt(0).toUpperCase() + listing.type.slice(1)} | For ${listing.listingType === "sale" ? "Sale" : "Rent"}`,
    `Location: ${listing.community}, ${listing.emirate}${listing.address ? ` | ${listing.address}` : ""}`,
    `Price: AED ${listing.price.toLocaleString()}`,
    `Bedrooms: ${listing.bedrooms} | Bathrooms: ${listing.bathrooms}`,
    `Size: ${listing.size.toLocaleString()} sqft`,
    `Status: ${listing.status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}`,
    ``,
    `Please share more details. Thank you.`,
  ].join("\n");
  return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
}

export default function ListingDetail() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);

  const { data: listing, isLoading, isError } = useGetListing(id);
  const updateListing = useUpdateListing();
  const deleteListing = useDeleteListing();
  const createListing = useCreateListing();

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto space-y-6 pb-10">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Skeleton className="h-96 lg:col-span-2 rounded-xl" />
          <Skeleton className="h-96 rounded-xl" />
        </div>
      </div>
    );
  }

  if (isError || !listing) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-gray-900">Listing not found</h2>
        <p className="text-gray-500 mt-2 mb-6">
          The property you're looking for doesn't exist or has been removed.
        </p>
        <Button asChild>
          <Link href="/listings">Back to Listings</Link>
        </Button>
      </div>
    );
  }

  const handleUpdate = (data: any) => {
    updateListing.mutate(
      { id, data },
      {
        onSuccess: (updatedListing) => {
          queryClient.setQueryData(getGetListingQueryKey(id), updatedListing);
          queryClient.invalidateQueries({ queryKey: getGetListingsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetListingsStatsQueryKey() });
          setIsEditing(false);
          toast({
            title: "Listing Updated",
            description: "Property details have been successfully updated.",
          });
        },
        onError: () => {
          toast({
            title: "Update Failed",
            description: "An error occurred while updating the listing.",
            variant: "destructive",
          });
        },
      }
    );
  };

  const handleDuplicate = () => {
    if (!listing) return;
    createListing.mutate(
      {
        data: {
          title: `Copy of ${listing.title}`,
          description: listing.description ?? undefined,
          type: listing.type,
          listingType: listing.listingType,
          status: "available",
          price: listing.price,
          size: listing.size,
          bedrooms: listing.bedrooms,
          bathrooms: listing.bathrooms,
          emirate: listing.emirate,
          community: listing.community,
          address: listing.address ?? undefined,
          agentName: listing.agentName,
          agentPhone: listing.agentPhone ?? undefined,
          agentEmail: listing.agentEmail ?? undefined,
          imageUrl: listing.imageUrl ?? undefined,
          features: listing.features ?? undefined,
        },
      },
      {
        onSuccess: (newListing) => {
          queryClient.invalidateQueries({ queryKey: getGetListingsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetListingsStatsQueryKey() });
          toast({
            title: "Listing Duplicated",
            description: `"${newListing.title}" has been created. You are now viewing the copy.`,
          });
          setLocation(`/listings/${newListing.id}`);
        },
        onError: () => {
          toast({
            title: "Duplication Failed",
            description: "An error occurred while duplicating the listing.",
            variant: "destructive",
          });
        },
      }
    );
  };

  const handleDelete = () => {
    deleteListing.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetListingsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetListingsStatsQueryKey() });
          toast({
            title: "Listing Deleted",
            description: "Property has been removed from the portfolio.",
          });
          setLocation("/listings");
        },
        onError: () => {
          toast({
            title: "Delete Failed",
            description: "An error occurred while trying to delete the listing.",
            variant: "destructive",
          });
        },
      }
    );
  };

  if (isEditing) {
    return (
      <div className="max-w-5xl mx-auto space-y-6 pb-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsEditing(false)}
              className="text-gray-500 hover:text-gray-900 transition-colors p-2 -ml-2 rounded-md hover:bg-gray-100"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-gray-900">
                Edit Listing #{id}
              </h1>
            </div>
          </div>
        </div>
        <PropertyForm
          initialValues={listing as any}
          onSubmit={handleUpdate}
          isSubmitting={updateListing.isPending}
        />
      </div>
    );
  }

  const featuresList = listing.features
    ? listing.features
        .split(",")
        .map((f) => f.trim())
        .filter(Boolean)
    : [];

  const whatsappUrl = buildWhatsAppLink(listing);

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link
            href="/listings"
            className="text-gray-500 hover:text-gray-900 transition-colors p-2 -ml-2 rounded-md hover:bg-gray-100"
          >
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-bold tracking-tight text-gray-900">
                {listing.title}
              </h1>
              <StatusBadge status={listing.status} />
            </div>
            <p className="text-gray-500 text-sm flex items-center gap-1">
              <MapPin className="h-4 w-4" /> {listing.community},{" "}
              {listing.emirate}
              {listing.address && ` • ${listing.address}`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="button-whatsapp"
            >
              <Button
                variant="outline"
                className="gap-2 border-green-300 text-green-700 hover:bg-green-50 hover:border-green-400"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp Agent
              </Button>
            </a>
          )}
          <Button
            variant="outline"
            onClick={handleDuplicate}
            disabled={createListing.isPending}
            className="gap-2"
            data-testid="button-duplicate"
          >
            {createListing.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
            Duplicate
          </Button>
          <Button
            variant="outline"
            onClick={() => setIsEditing(true)}
            className="gap-2"
            data-testid="button-edit"
          >
            <Edit className="h-4 w-4" /> Edit
          </Button>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" className="gap-2" data-testid="button-delete">
                <Trash2 className="h-4 w-4" /> Delete
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete the
                  property listing "{listing.title}" from our records.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDelete}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  {deleteListing.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Delete Property"
                  )}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {listing.imageUrl ? (
            <div className="rounded-xl overflow-hidden border border-gray-100 shadow-sm aspect-video relative bg-gray-100">
              <img
                src={listing.imageUrl}
                alt={listing.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = `https://placehold.co/800x450/eeeeee/999999?text=${encodeURIComponent(listing.title)}`;
                }}
              />
            </div>
          ) : (
            <div className="rounded-xl border border-gray-100 shadow-sm aspect-video flex items-center justify-center bg-gray-50">
              <div className="flex flex-col items-center gap-3 text-gray-300">
                <PropertyTypeIcon type={listing.type} className="h-14 w-14" />
                <p className="text-gray-400 text-sm">No media available</p>
              </div>
            </div>
          )}

          <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
            <h2 className="text-lg font-semibold mb-4 text-gray-900 border-b pb-2">
              Property Overview
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
              <div>
                <p className="text-gray-500 text-sm mb-1">Type</p>
                <p className="font-medium capitalize text-gray-900 flex items-center gap-1.5">
                  <PropertyTypeIcon
                    type={listing.type}
                    className="h-4 w-4 text-primary shrink-0"
                  />
                  {listing.type}
                </p>
              </div>
              <div>
                <p className="text-gray-500 text-sm mb-1 flex items-center gap-1">
                  <BedDouble className="h-3 w-3" /> Bedrooms
                </p>
                <p className="font-medium text-gray-900">{listing.bedrooms}</p>
              </div>
              <div>
                <p className="text-gray-500 text-sm mb-1 flex items-center gap-1">
                  <Bath className="h-3 w-3" /> Bathrooms
                </p>
                <p className="font-medium text-gray-900">{listing.bathrooms}</p>
              </div>
              <div>
                <p className="text-gray-500 text-sm mb-1 flex items-center gap-1">
                  <Square className="h-3 w-3" /> Size
                </p>
                <p className="font-medium text-gray-900">
                  {formatNumber(listing.size)} sqft
                </p>
              </div>
            </div>

            {listing.description && (
              <div className="mt-6 pt-6 border-t border-gray-100">
                <h3 className="text-sm font-medium text-gray-900 mb-2">
                  Description
                </h3>
                <div className="text-gray-600 whitespace-pre-wrap text-sm leading-relaxed">
                  {listing.description}
                </div>
              </div>
            )}

            {featuresList.length > 0 && (
              <div className="mt-6 pt-6 border-t border-gray-100">
                <h3 className="text-sm font-medium text-gray-900 mb-3">
                  Amenities & Features
                </h3>
                <div className="flex flex-wrap gap-2">
                  {featuresList.map((feature, i) => (
                    <Badge
                      key={i}
                      variant="secondary"
                      className="bg-gray-100 text-gray-700 font-normal"
                    >
                      {feature}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm border-t-4 border-t-primary">
            <p className="text-gray-500 text-sm uppercase tracking-wider font-semibold mb-1">
              Asking Price
            </p>
            <p className="text-3xl font-bold text-gray-900">
              {formatPrice(listing.price)}
            </p>
            <p className="text-gray-500 text-sm mt-1 capitalize">
              For {listing.listingType}
            </p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
            <h2 className="text-lg font-semibold mb-4 text-gray-900 border-b pb-2">
              Assigned Agent
            </h2>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">
                    {listing.agentName}
                  </p>
                  <p className="text-sm text-gray-500">Listing Agent</p>
                </div>
              </div>

              {listing.agentPhone && (
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Phone className="h-4 w-4 text-gray-400" />
                  <a
                    href={`tel:${listing.agentPhone}`}
                    className="hover:text-primary transition-colors"
                    data-testid="link-agent-phone"
                  >
                    {listing.agentPhone}
                  </a>
                </div>
              )}

              {listing.agentEmail && (
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Mail className="h-4 w-4 text-gray-400" />
                  <a
                    href={`mailto:${listing.agentEmail}`}
                    className="hover:text-primary transition-colors"
                    data-testid="link-agent-email"
                  >
                    {listing.agentEmail}
                  </a>
                </div>
              )}

              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-sm text-green-700 hover:text-green-800 transition-colors font-medium"
                  data-testid="link-whatsapp-agent"
                >
                  <MessageCircle className="h-4 w-4 text-green-500" />
                  Message on WhatsApp
                </a>
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
            <h2 className="text-lg font-semibold mb-4 text-gray-900 border-b pb-2">
              System Info
            </h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500 flex items-center gap-1">
                  <Calendar className="h-3 w-3" /> Created
                </span>
                <span className="text-gray-900">
                  {new Date(listing.createdAt).toLocaleDateString("en-GB")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 flex items-center gap-1">
                  <Calendar className="h-3 w-3" /> Last Updated
                </span>
                <span className="text-gray-900">
                  {new Date(listing.updatedAt).toLocaleDateString("en-GB")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Database ID</span>
                <span className="text-gray-900 font-mono">#{listing.id}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
