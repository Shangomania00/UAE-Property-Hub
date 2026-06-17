import {
  Building,
  Home,
  Briefcase,
  Store,
  Map,
  Crown,
  Warehouse,
  Handshake,
  Building2,
  LayoutList,
  type LucideProps,
} from "lucide-react";

export type PropertyType =
  | "apartment"
  | "unit"
  | "villa"
  | "townhouse"
  | "penthouse"
  | "office"
  | "shop"
  | "land"
  | "warehouse"
  | "residential"
  | "commercial"
  | "joint_venture"
  | string;

const iconMap: Record<string, React.FC<LucideProps>> = {
  apartment: Building,
  unit: Building,
  villa: Home,
  townhouse: LayoutList,
  penthouse: Crown,
  office: Briefcase,
  shop: Store,
  land: Map,
  warehouse: Warehouse,
  residential: Home,
  commercial: Building2,
  joint_venture: Handshake,
};

interface PropertyTypeIconProps extends LucideProps {
  type: PropertyType;
}

export function PropertyTypeIcon({ type, ...props }: PropertyTypeIconProps) {
  const key = type?.toLowerCase().replace(/\s+/g, "_");
  const Icon = iconMap[key] ?? Building2;
  return <Icon {...props} />;
}

export const PROPERTY_TYPES = [
  { value: "apartment", label: "Apartment / Unit" },
  { value: "villa", label: "Villa" },
  { value: "townhouse", label: "Townhouse" },
  { value: "penthouse", label: "Penthouse" },
  { value: "office", label: "Office" },
  { value: "shop", label: "Shop / Retail" },
  { value: "land", label: "Land / Plot" },
  { value: "warehouse", label: "Warehouse" },
  { value: "residential", label: "Residential Building" },
  { value: "commercial", label: "Commercial Building" },
  { value: "joint_venture", label: "Joint Venture" },
];
