export interface ViaCEPResponse {
  cep: string;
  logradouro: string;
  complemento: string;
  bairro: string;
  localidade: string;
  uf: string;
  ibge?: string;
  gia?: string;
  ddd?: string;
  siafi?: string;
  erro?: boolean;
}

export interface GeocodeResult {
  latitude: number;
  longitude: number;
}

/**
 * Formats a CEP string to 00000-000 mask or strips it down to digits.
 */
export function formatCEP(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (digits.length <= 5) return digits;
  return `${digits.slice(0, 5)}-${digits.slice(5, 8)}`;
}

/**
 * Cleans CEP to include only digits.
 */
export function cleanCEP(value: string): string {
  return value.replace(/\D/g, "");
}

/**
 * Validates if CEP has 8 digits.
 */
export function isValidCEP(value: string): boolean {
  return cleanCEP(value).length === 8;
}

/**
 * Queries the ViaCEP API for a given CEP.
 */
export async function queryViaCEP(cep: string): Promise<ViaCEPResponse> {
  const cleaned = cleanCEP(cep);
  if (cleaned.length !== 8) {
    throw new Error("CEP inválido. Deve conter exactamente 8 dígitos.");
  }

  try {
    const response = await fetch(`https://viacep.com.br/ws/${cleaned}/json/`);
    if (!response.ok) {
      throw new Error("Falha ao consultar o serviço ViaCEP.");
    }

    const data: ViaCEPResponse = await response.json();
    if (data.erro) {
      throw new Error("CEP não encontrado.");
    }

    return data;
  } catch (error: any) {
    console.error("ViaCEP Fetch error:", error);
    throw new Error(error?.message || "Sem conexão com o serviço para buscar o CEP.");
  }
}

/**
 * Geocodes an address to latitude and longitude using Nominatim (OpenStreetMap).
 */
export async function geocodeAddress(
  rua: string,
  numero: string,
  bairro: string,
  cidade: string,
  estado: string
): Promise<GeocodeResult | null> {
  try {
    const query = `${rua}, ${numero}, ${bairro}, ${cidade}, ${estado}, Brasil`;
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
        query
      )}&limit=1`,
      {
        headers: {
          // Nominatim usage policy asks for a unique User-Agent
          "User-Agent": "TDC-Eventos-G12-App",
        },
      }
    );

    if (!response.ok) {
      console.warn("Nominatim Geocode response status not ok");
      return null;
    }

    const data = await response.json();
    if (data && data.length > 0) {
      return {
        latitude: parseFloat(data[0].lat),
        longitude: parseFloat(data[0].lon),
      };
    }
  } catch (error) {
    console.error("Error geocoding address:", error);
  }
  return null;
}
