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

const toLocationItem = (item: { code: string; name: string }): LocationItem => ({
    code: item.code,
    name: item.name,
});

export const fetchRegions = async (): Promise<LocationItem[]> => {
    const res = await fetch(`${PSGC_BASE}/regions/`);
    const data: PSGCRegion[] = await res.json();
    return data.map((r) => ({
        code: r.code,
        name: `${r.name} (${r.regionName})`,
    }));
};

export const fetchProvinces = async (regionCode: string): Promise<LocationItem[]> => {
    const res = await fetch(`${PSGC_BASE}/regions/${regionCode}/provinces/`);
    const data: PSGCProvince[] = await res.json();
    return data.map(toLocationItem);
};

export const fetchCitiesMunicipalities = async (provinceCode: string): Promise<LocationItem[]> => {
    const res = await fetch(`${PSGC_BASE}/provinces/${provinceCode}/cities-municipalities/`);
    const data: PSGCCityMunicipality[] = await res.json();
    return data.map(toLocationItem);
};

export const fetchBarangays = async (cityMunCode: string): Promise<LocationItem[]> => {
    const res = await fetch(`${PSGC_BASE}/cities-municipalities/${cityMunCode}/barangays/`);
    const data: PSGCBarangay[] = await res.json();
    return data.map(toLocationItem);
};