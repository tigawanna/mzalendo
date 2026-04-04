export interface GeoJSONFeature<G, P> {
  type: "Feature";
  properties: P;
  geometry: G;
}

export interface GeoJSONFeatureCollection<G, P> {
  type: "FeatureCollection";
  features: GeoJSONFeature<G, P>[];
}

export interface PolygonGeometry {
  type: "Polygon";
  coordinates: number[][][];
}

export interface MultiPolygonGeometry {
  type: "MultiPolygon";
  coordinates: number[][][][];
}

export type AnyPolygonGeometry = PolygonGeometry | MultiPolygonGeometry;

export interface CountyProperties {
  county_code: number;
  county_name: string;
}

export interface ConstituencyProperties {
  constituency_code: number;
  constituency_name: string;
  county_name: string;
  county_code: number;
}

export interface WardProperties {
  ward_code: string;
  ward_name: string;
  county_code: number;
  county_name: string;
  constituency_code: number;
  constituency_name: string;
}

export type CountyFeatureCollection = GeoJSONFeatureCollection<AnyPolygonGeometry, CountyProperties>;
export type ConstituencyFeatureCollection = GeoJSONFeatureCollection<AnyPolygonGeometry, ConstituencyProperties>;
export type WardFeatureCollection = GeoJSONFeatureCollection<AnyPolygonGeometry, WardProperties>;
