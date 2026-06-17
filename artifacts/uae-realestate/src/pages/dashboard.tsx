import { useGetListingsStats, useGetListings } from "@workspace/api-client-react";
import { formatPrice, formatNumber } from "@/lib/format";
import { StatusBadge } from "@/components/ui/status-badge";
import { PropertyTypeIcon } from "@/components/property-type-icon";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "wouter";
import { Building2, Tag, Key, Home, ArrowRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetListingsStats();
  const { data: recentListings, isLoading: listingsLoading } = useGetListings();

  const loading = statsLoading || listingsLoading;

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 w-full rounded-xl" />
          ))}
        </div>
        <div className="mt-8">
          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-10">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">
          Portfolio Overview
        </h1>
        <p className="text-gray-500 mt-1">
          Manage and monitor your properties across the UAE.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-none shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              Total Listings
            </CardTitle>
            <Building2 className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">
              {formatNumber(stats?.total || 0)}
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              For Sale
            </CardTitle>
            <Tag className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">
              {formatNumber(stats?.forSale || 0)}
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              For Rent
            </CardTitle>
            <Key className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">
              {formatNumber(stats?.forRent || 0)}
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              Available Now
            </CardTitle>
            <Home className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">
              {formatNumber(stats?.available || 0)}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">
              Recent Listings
            </h2>
            <Link
              href="/listings"
              className="text-sm font-medium text-primary hover:text-primary/80 flex items-center gap-1"
            >
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 text-gray-500 font-medium border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-4">Property</th>
                    <th className="px-6 py-4">Location</th>
                    <th className="px-6 py-4">Price</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {recentListings?.slice(0, 5).map((listing) => (
                    <tr
                      key={listing.id}
                      className="hover:bg-gray-50/50 transition-colors"
                      data-testid={`row-dashboard-${listing.id}`}
                    >
                      <td className="px-6 py-4">
                        <Link
                          href={`/listings/${listing.id}`}
                          className="font-medium text-gray-900 hover:text-primary block mb-1"
                          data-testid={`link-listing-${listing.id}`}
                        >
                          {listing.title}
                        </Link>
                        <div className="text-gray-500 text-xs flex gap-2 items-center">
                          <PropertyTypeIcon
                            type={listing.type}
                            className="h-3 w-3 text-gray-400"
                          />
                          <span className="capitalize">{listing.type}</span>
                          <span>&bull;</span>
                          <span className="capitalize">
                            For {listing.listingType}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-gray-900">{listing.community}</div>
                        <div className="text-gray-500 text-xs">
                          {listing.emirate}
                        </div>
                      </td>
                      <td className="px-6 py-4 font-medium text-gray-900">
                        {formatPrice(listing.price)}
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={listing.status} />
                      </td>
                    </tr>
                  ))}
                  {recentListings?.length === 0 && (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-6 py-8 text-center text-gray-500"
                      >
                        No listings found. Add your first property!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-900">By Emirate</h2>
            <Card className="border-none shadow-sm">
              <CardContent className="p-0">
                <div className="divide-y divide-gray-100">
                  {stats?.byEmirate &&
                    Object.entries(stats.byEmirate)
                      .sort((a, b) => b[1] - a[1])
                      .map(([emirate, count]) => (
                        <div
                          key={emirate}
                          className="flex items-center justify-between p-4"
                        >
                          <span className="font-medium text-gray-700">
                            {emirate}
                          </span>
                          <span className="bg-gray-100 text-gray-700 py-1 px-3 rounded-full text-xs font-semibold">
                            {formatNumber(count)}
                          </span>
                        </div>
                      ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-900">By Type</h2>
            <Card className="border-none shadow-sm">
              <CardContent className="p-0">
                <div className="divide-y divide-gray-100">
                  {stats?.byType &&
                    Object.entries(stats.byType)
                      .sort((a, b) => b[1] - a[1])
                      .map(([type, count]) => (
                        <div
                          key={type}
                          className="flex items-center justify-between p-4"
                        >
                          <span className="font-medium text-gray-700 capitalize flex items-center gap-2">
                            <PropertyTypeIcon
                              type={type}
                              className="h-4 w-4 text-primary"
                            />
                            {type}
                          </span>
                          <span className="bg-gray-100 text-gray-700 py-1 px-3 rounded-full text-xs font-semibold">
                            {formatNumber(count)}
                          </span>
                        </div>
                      ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
