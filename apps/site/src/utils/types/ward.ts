export interface Ward {
  id: number;
  wardCode: string;
  name: string;
  subCounty: string | null;
  constituencyId: number;
  county: string;
  countyCode: number;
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
  sortOrder?: "asc" | "desc";
  q?: string;
  countyCode?: number;
  constituencyCode?: number;
}

export interface WardsCursorParams {
  cursor?: string;
  direction?: "forward" | "backward";
  limit?: number;
  sortOrder?: "asc" | "desc";
  sortBy?: "name" | "distance";
  q?: string;
  countyCode?: number;
  constituencyCode?: number;
  lat?: number;
  lng?: number;
}

export interface WardsCursorResponse {
  items: Ward[];
  nextCursor: string | null;
  prevCursor: string | null;
  hasNext: boolean;
  hasPrev: boolean;
  totalItems: number;
}
