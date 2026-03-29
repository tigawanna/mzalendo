export interface Ward {
  id: number;
  wardCode: string;
  ward: string;
  county: string;
  countyCode: number;
  subCounty: string | null;
  constituency: string;
  constituencyCode: number;
}

export interface WardWithDistance extends Ward {
  distance: number;
  geojson: string;
}

export interface WardByLocationResponse {
  data: WardWithDistance[];
}

export interface WardsQueryParams {
  page?: number;
  perPage?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  ward_id?: number;
  county?: string;
  constituency?: string;
}
