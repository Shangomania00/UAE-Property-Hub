import { useState } from "react";
import { Link } from "wouter";
import { useGetListings, useExportListings } from "@workspace/api-client-react";
import { formatPrice } from "@/lib/format";
import { StatusBadge } from "@/components/ui/status-badge";
import { PropertyTypeIcon } from "@/components/property-type-icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Download, Plus, Search, MessageCircle } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

function buildWhatsAppLink(listing: {
  title: string;
  type: string;
  listingType: string;
  price: number;
  emirate: string;
  community: string;
  bedrooms: number;
  bathrooms: number;
  size: number;
  status: string;
  agentPhone?: string | null;
}): string | null {
  if (!listing.agentPhone) return null;
  const phone = listing.agentPhone.replace(/[\s\-()]/g, "").replace(/^\+/, "");
  const msg = [
    `Hello, I am interested in the following property:`,
    ``,
    `*${listing.title}*`,
    `Type: ${listing.type.charAt(0).toUpperCase() + listing.type.slice(1)} | For ${listing.listingType === "sale" ? "Sale" : "Rent"}`,
    `Location: ${listing.community}, ${listing.emirate}`,
    `Price: AED ${listing.price.toLocaleString()}`,
    `Bedrooms: ${listing.bedrooms} | Bathrooms: ${listing.bathrooms}`,
    `Size: ${listing.size.toLocaleString()} sqft`,
    ``,
    `Please share more details. Thank you.`,
  ].join("\n");
  return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
}

export default function Listings() {
  const [search, setSearch] = useState("");
  const [listingType, setListingType] = useState<string>("all");
  const [status, setStatus] = useState<string>("all");

  const queryParams = {
    ...(search ? { search } : {}),
    ...(listingType !== "all" ? { listingType } : {}),
    ...(status !== "all" ? { status } : {}),
  };

  const { data: listings, isLoading } = useGetListings(queryParams);
  const { refetch: fetchExport, isFetching: isExporting } = useExportListings({
    query: { enabled: false },
  });

  const handleExport = async () => {
    const { data } = await fetchExport();
    if (data) {
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `listings-export-${new Date().toISOString().split("T")[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            Properties
          </h1>
          <p className="text-gray-500 mt-1">
            Manage your complete real estate portfolio.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={handleExport}
            disabled={isExporting}
            className="gap-2"
            data-testid="button-export"
          >
            <Download className="h-4 w-4" />{" "}
            {isExporting ? "Exporting..." : "Export"}
          </Button>
          <Button asChild className="gap-2">
            <Link href="/listings/new" data-testid="button-add-listing">
              <Plus className="h-4 w-4" /> Add Listing
            </Link>
          </Button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search by title, community or agent..."
            className="pl-9 bg-gray-50 border-transparent focus:bg-white"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-testid="input-search"
          />
        </div>
        <div className="flex items-center gap-3">
          <Select value={listingType} onValueChange={setListingType}>
            <SelectTrigger
              className="w-[140px] bg-gray-50 border-transparent"
              data-testid="select-listing-type"
            >
              <SelectValue placeholder="Listing Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="sale">For Sale</SelectItem>
              <SelectItem value="rent">For Rent</SelectItem>
            </SelectContent>
          </Select>

          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger
              className="w-[140px] bg-gray-50 border-transparent"
              data-testid="select-status"
            >
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="available">Available</SelectItem>
              <SelectItem value="under_offer">Under Offer</SelectItem>
              <SelectItem value="sold">Sold</SelectItem>
              <SelectItem value="rented">Rented</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-24 w-full rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-500 font-medium border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4">Property Info</th>
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4">Price</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {listings?.map((listing) => {
                  const waUrl = buildWhatsAppLink(listing);
                  return (
                    <tr
                      key={listing.id}
                      className="hover:bg-gray-50/50 transition-colors group"
                      data-testid={`row-listing-${listing.id}`}
                    >
                      <td className="px-6 py-4">
                        <div
                          className="font-medium text-gray-900 mb-1 max-w-sm truncate"
                          title={listing.title}
                        >
                          {listing.title}
                        </div>
                        <div className="text-gray-500 text-xs">
                          ID: #{listing.id} &bull; {listing.community},{" "}
                          {listing.emirate}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-gray-900 capitalize flex items-center gap-1.5">
                          <PropertyTypeIcon
                            type={listing.type}
                            className="h-4 w-4 text-primary shrink-0"
                          />
                          {listing.type}
                        </div>
                        <div className="text-gray-500 text-xs mt-1">
                          {listing.bedrooms > 0
                            ? `${listing.bedrooms} Beds · `
                            : ""}
                          {listing.bathrooms > 0
                            ? `${listing.bathrooms} Baths`
                            : ""}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-gray-900">
                          {formatPrice(listing.price)}
                        </div>
                        <div className="text-gray-500 text-xs mt-1 capitalize">
                          For {listing.listingType}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={listing.status} />
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          {waUrl && (
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="WhatsApp agent"
                              data-testid={`link-whatsapp-${listing.id}`}
                            >
                              <Button
                                variant="ghost"
                                size="sm"
                                className="gap-1.5 text-green-700 hover:bg-green-50"
                              >
                                <MessageCircle className="h-4 w-4" />
                                WhatsApp
                              </Button>
                            </a>
                          )}
                          <Button
                            asChild
                            variant="ghost"
                            size="sm"
                            data-testid={`button-view-${listing.id}`}
                          >
                            <Link href={`/listings/${listing.id}`}>
                              View Details
                            </Link>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {listings?.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-12 text-center text-gray-500"
                    >
                      <div className="flex flex-col items-center justify-center">
                        <Search className="h-8 w-8 text-gray-300 mb-3" />
                        <p className="text-base font-medium text-gray-900">
                          No listings found
                        </p>
                        <p className="text-sm mt-1">
                          Try adjusting your search or filters.
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
