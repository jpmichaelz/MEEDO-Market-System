const PSGC_BASE = 'https://psgc.gitlab.io/api';

export interface LocationItem {
    code: string;
    name: string;
}

interface PSGCRegion {
    code: string;
    name: string;
    regionName: string;
    islandGroupCode: string;
}

interface PSGCProvince {
    code: string;
    name: string;
}

interface PSGCCityMunicipality {
    code: string;
    name: string;
    isCity: boolean;
    isMunicipality: boolean;
}

interface PSGCBarangay {
    code: string;
    name: string;
}

// Pre-seeded static data for MEEDO (Balingasag, Misamis Oriental, Region X)
// This enables 0ms instant loading with 0 external network requests for 99%+ of vendors!
export const DEFAULT_REGIONS: LocationItem[] = [
    { code: '100000000', name: 'Northern Mindanao (Region X)' },
    { code: '010000000', name: 'Ilocos Region (Region I)' },
    { code: '020000000', name: 'Cagayan Valley (Region II)' },
    { code: '030000000', name: 'Central Luzon (Region III)' },
    { code: '040000000', name: 'CALABARZON (Region IV-A)' },
    { code: '170000000', name: 'MIMAROPA (Region IV-B)' },
    { code: '050000000', name: 'Bicol Region (Region V)' },
    { code: '060000000', name: 'Western Visayas (Region VI)' },
    { code: '070000000', name: 'Central Visayas (Region VII)' },
    { code: '080000000', name: 'Eastern Visayas (Region VIII)' },
    { code: '090000000', name: 'Zamboanga Peninsula (Region IX)' },
    { code: '110000000', name: 'Davao Region (Region XI)' },
    { code: '120000000', name: 'SOCCSKSARGEN (Region XII)' },
    { code: '130000000', name: 'Caraga (Region XIII)' },
    { code: '140000000', name: 'Cordillera Administrative Region (CAR)' },
    { code: '150000000', name: 'Bangsamoro Autonomous Region in Muslim Mindanao (BARMM)' },
    { code: '1300000000', name: 'National Capital Region (NCR)' },
];

export const REGION_10_PROVINCES: LocationItem[] = [
    { code: '104300000', name: 'Misamis Oriental' },
    { code: '101300000', name: 'Bukidnon' },
    { code: '101800000', name: 'Camiguin' },
    { code: '103500000', name: 'Lanao del Norte' },
    { code: '104200000', name: 'Misamis Occidental' },
];

export const MISAMIS_ORIENTAL_CITIES: LocationItem[] = [
    { code: '104302000', name: 'Balingasag' },
    { code: '104305000', name: 'City of Cagayan De Oro' },
    { code: '104307000', name: 'City of El Salvador' },
    { code: '104308000', name: 'City of Gingoog' },
    { code: '104301000', name: 'Alubijid' },
    { code: '104303000', name: 'Balingoan' },
    { code: '104304000', name: 'Binuangan' },
    { code: '104306000', name: 'Claveria' },
    { code: '104309000', name: 'Gitagum' },
    { code: '104310000', name: 'Initao' },
    { code: '104311000', name: 'Jasaan' },
    { code: '104312000', name: 'Kinoguitan' },
    { code: '104313000', name: 'Lagonglong' },
    { code: '104314000', name: 'Laguindingan' },
    { code: '104315000', name: 'Libertad' },
    { code: '104316000', name: 'Lugait' },
    { code: '104317000', name: 'Magsaysay' },
    { code: '104318000', name: 'Manticao' },
    { code: '104319000', name: 'Medina' },
    { code: '104320000', name: 'Naawan' },
    { code: '104321000', name: 'Opol' },
    { code: '104322000', name: 'Salay' },
    { code: '104323000', name: 'Sugbongcogon' },
    { code: '104324000', name: 'Tagoloan' },
    { code: '104325000', name: 'Talisayan' },
    { code: '104326000', name: 'Villanueva' },
];

export const BALINGASAG_BARANGAYS: LocationItem[] = [
    { code: '104302020', name: 'Barangay 1 (Pob.)' },
    { code: '104302021', name: 'Barangay 2 (Pob.)' },
    { code: '104302022', name: 'Barangay 3 (Pob.)' },
    { code: '104302023', name: 'Barangay 4 (Pob.)' },
    { code: '104302024', name: 'Barangay 5 (Pob.)' },
    { code: '104302025', name: 'Barangay 6 (Pob.)' },
    { code: '104302001', name: 'Balagnan' },
    { code: '104302003', name: 'Baliwagan' },
    { code: '104302005', name: 'Binitinan' },
    { code: '104302006', name: 'Blanco' },
    { code: '104302008', name: 'Calawag' },
    { code: '104302009', name: 'Camuayan' },
    { code: '104302010', name: 'Cogon' },
    { code: '104302011', name: 'Dansuli' },
    { code: '104302012', name: 'Dumarait' },
    { code: '104302013', name: 'Hermano' },
    { code: '104302014', name: 'Kibanban' },
    { code: '104302015', name: 'Linabu' },
    { code: '104302016', name: 'Linggangao' },
    { code: '104302017', name: 'Mambayaan' },
    { code: '104302018', name: 'Mandangoa' },
    { code: '104302019', name: 'Napaliran' },
    { code: '104302026', name: 'Quezon' },
    { code: '104302027', name: 'Rosario' },
    { code: '104302028', name: 'Samay' },
    { code: '104302004', name: 'San Francisco' },
    { code: '104302029', name: 'San Isidro' },
    { code: '104302030', name: 'San Juan' },
    { code: '104302031', name: 'Talusan' },
    { code: '104302032', name: 'Waterfall' },
];

// Memory & in-flight deduplication cache
const memoryCache = new Map<string, LocationItem[]>();
const inFlightRequests = new Map<string, Promise<LocationItem[]>>();

// Seed memory cache with default data
memoryCache.set('regions', DEFAULT_REGIONS);
memoryCache.set('provinces_100000000', REGION_10_PROVINCES);
memoryCache.set('cities_104300000', MISAMIS_ORIENTAL_CITIES);
memoryCache.set('barangays_104302000', BALINGASAG_BARANGAYS);

const toLocationItem = (item: { code: string; name: string }): LocationItem => ({
    code: item.code,
    name: item.name,
});

/**
 * Fetch helper with in-memory caching, in-flight deduplication, and sessionStorage persistence
 */
async function fetchWithCache(
    cacheKey: string,
    url: string,
    transform: (data: any[]) => LocationItem[],
    fallbackData?: LocationItem[],
): Promise<LocationItem[]> {
    // 1. Check in-memory cache
    if (memoryCache.has(cacheKey)) {
        return memoryCache.get(cacheKey)!;
    }

    // 2. Check sessionStorage
    if (typeof window !== 'undefined') {
        try {
            const stored = sessionStorage.getItem(`psgc_${cacheKey}`);
            if (stored) {
                const parsed = JSON.parse(stored) as LocationItem[];
                if (Array.isArray(parsed) && parsed.length > 0) {
                    memoryCache.set(cacheKey, parsed);
                    return parsed;
                }
            }
        } catch {
            // Ignore sessionStorage read errors
        }
    }

    // 3. Deduplicate in-flight requests to the same URL
    if (inFlightRequests.has(cacheKey)) {
        return inFlightRequests.get(cacheKey)!;
    }

    // 4. Perform fetch with timeout
    const fetchPromise = (async () => {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 6000);

        try {
            const res = await fetch(url, { signal: controller.signal });
            clearTimeout(timeoutId);

            if (!res.ok) {
                throw new Error(`HTTP ${res.status}`);
            }

            const rawData = await res.json();
            const formatted = transform(rawData);

            if (formatted.length > 0) {
                memoryCache.set(cacheKey, formatted);
                if (typeof window !== 'undefined') {
                    try {
                        sessionStorage.setItem(`psgc_${cacheKey}`, JSON.stringify(formatted));
                    } catch {
                        // Ignore sessionStorage write errors
                    }
                }
                return formatted;
            }
            return fallbackData || [];
        } catch (error) {
            clearTimeout(timeoutId);
            if (fallbackData && fallbackData.length > 0) {
                return fallbackData;
            }
            throw error;
        } finally {
            inFlightRequests.delete(cacheKey);
        }
    })();

    inFlightRequests.set(cacheKey, fetchPromise);
    return fetchPromise;
}

export const fetchRegions = async (): Promise<LocationItem[]> => {
    return fetchWithCache(
        'regions',
        `${PSGC_BASE}/regions/`,
        (data: PSGCRegion[]) =>
            data.map((r) => ({
                code: r.code,
                name: `${r.name} (${r.regionName})`,
            })),
        DEFAULT_REGIONS,
    );
};

export const fetchProvinces = async (regionCode: string): Promise<LocationItem[]> => {
    if (regionCode === '100000000') {
        return REGION_10_PROVINCES;
    }
    return fetchWithCache(
        `provinces_${regionCode}`,
        `${PSGC_BASE}/regions/${regionCode}/provinces/`,
        (data: PSGCProvince[]) => data.map(toLocationItem),
        regionCode === '100000000' ? REGION_10_PROVINCES : undefined,
    );
};

export const fetchCitiesMunicipalities = async (provinceCode: string): Promise<LocationItem[]> => {
    if (provinceCode === '104300000') {
        return MISAMIS_ORIENTAL_CITIES;
    }
    return fetchWithCache(
        `cities_${provinceCode}`,
        `${PSGC_BASE}/provinces/${provinceCode}/cities-municipalities/`,
        (data: PSGCCityMunicipality[]) => data.map(toLocationItem),
        provinceCode === '104300000' ? MISAMIS_ORIENTAL_CITIES : undefined,
    );
};

export const fetchBarangays = async (cityMunCode: string): Promise<LocationItem[]> => {
    if (cityMunCode === '104302000') {
        return BALINGASAG_BARANGAYS;
    }
    return fetchWithCache(
        `barangays_${cityMunCode}`,
        `${PSGC_BASE}/cities-municipalities/${cityMunCode}/barangays/`,
        (data: PSGCBarangay[]) => data.map(toLocationItem),
        cityMunCode === '104302000' ? BALINGASAG_BARANGAYS : undefined,
    );
};