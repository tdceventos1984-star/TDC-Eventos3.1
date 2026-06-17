import { GeoCell, Coordinates } from './types';

// TODO: Preparar para integração com Leaflet e OpenStreetMap (Nominatim / GPS)
export class MapsService {
  static async getCellLocations(): Promise<GeoCell[]> {
    return [];
  }

  static async calculateCoverageArea(cells: GeoCell[]): Promise<any> {
    throw new Error("Not implemented");
  }
  
  static async geocodeAddressNominatim(address: string): Promise<Coordinates> {
     // Integração futura via Nominatim (OpenStreetMap)
     throw new Error("Not implemented - Nominatim API to be added in Phase 3");
  }

  static async getCurrentGPSLocation(): Promise<Coordinates> {
    // Obtenção da latitude e longitude do dispositivo (GPS)
    throw new Error("Not implemented");
  }
}
