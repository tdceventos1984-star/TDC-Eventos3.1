export interface Coordinates {
  lat: number;
  lng: number;
}

export interface GeoCell {
  id: string;
  celulaId: string;
  name: string; // duplicated for easy access mapping
  location: Coordinates;
  coverageRadius: number; // in meters
  heatLevel: number; // 0-100 indicating concentration
}

export interface HeatmapPoint {
  lat: number;
  lng: number;
  intensity: number;
}
