export interface PSGCItem {
  code: string;
  name: string;
  geographic_level?: string;
  correspondence_code?: string;
  type?: string;
  district?: string;
  zip_code?: string;
  status?: string;
}

// Legacy interface for backward compatibility
export interface LocationItem {
  code: string;
  name: string;
}

// --------------------- Regions ---------------------
export const fetchRegions = async (): Promise<PSGCItem[]> => [
  { code: "1000000000", name: "Northern Mindanao (Region X)", geographic_level: "Reg" },
  { code: "1100000000", name: "Davao Region (Region XI)", geographic_level: "Reg" },
  { code: "1200000000", name: "SOCCSKSARGEN (Region XII)", geographic_level: "Reg" },
  { code: "1300000000", name: "National Capital Region (NCR)", geographic_level: "Reg" },
  { code: "1600000000", name: "Caraga Region (Region XIII)", geographic_level: "Reg" },
];

// --------------------- Provinces ---------------------
export const fetchProvinces = async (): Promise<PSGCItem[]> => [
  { code: "1067000000", name: "Misamis Oriental", geographic_level: "Prov" },
  { code: "1036000000", name: "Bukidnon", geographic_level: "Prov" },
  { code: "1035000000", name: "Lanao del Norte", geographic_level: "Prov" },
  { code: "1037000000", name: "Camiguin", geographic_level: "Prov" },
  { code: "1038000000", name: "Misamis Occidental", geographic_level: "Prov" },
  { code: "1183000000", name: "Davao del Sur", geographic_level: "Prov" },
  { code: "1185000000", name: "Davao del Norte", geographic_level: "Prov" },
  { code: "1283000000", name: "South Cotabato", geographic_level: "Prov" },
  { code: "1286000000", name: "Sultan Kudarat", geographic_level: "Prov" },
  { code: "1667000000", name: "Surigao del Norte", geographic_level: "Prov" },
];

// --------------------- Municipalities ---------------------
export const fetchMunicipalities = async (): Promise<PSGCItem[]> => [
  { code: "1067120000", name: "Balingasag", geographic_level: "Mun" }, // Balingasag Municipality
  // Add other municipalities in Mindanao as needed
];

// --------------------- Cities ---------------------
export const fetchCities = async (): Promise<PSGCItem[]> => [
  { code: "1067010000", name: "Cagayan de Oro City", geographic_level: "City" }, // HUC
  { code: "1183010000", name: "Davao City", geographic_level: "City" },
  { code: "1183020000", name: "Digos City", geographic_level: "City" },
  { code: "1067030000", name: "El Salvador City", geographic_level: "City" }, // Component City
  { code: "1283010000", name: "General Santos City", geographic_level: "City" },
  { code: "1067020000", name: "Gingoog City", geographic_level: "City" }, // Component City
  { code: "1035010000", name: "Iligan City", geographic_level: "City" },
  { code: "1036010000", name: "Malaybalay City", geographic_level: "City" },
  { code: "1037010000", name: "Mambajao", geographic_level: "City" },
  { code: "1038010000", name: "Oroquieta City", geographic_level: "City" },
  { code: "1038030000", name: "Ozamiz City", geographic_level: "City" },
  { code: "1038020000", name: "Tangub City", geographic_level: "City" },
  { code: "1036020000", name: "Valencia City", geographic_level: "City" },
];



// --------------------- Barangays ---------------------
export const fetchBarangays = async (): Promise<PSGCItem[]> => [
  // Balingasag, Misamis Oriental
  { code: "106712001", name: "Balagnan", geographic_level: "Bgy" },
  { code: "106712002", name: "Baliwagan", geographic_level: "Bgy" },
  { code: "106712003", name: "Barangay 1 (Poblacion)", geographic_level: "Bgy" },
  { code: "106712004", name: "Barangay 2 (Poblacion)", geographic_level: "Bgy" },
  { code: "106712005", name: "Barangay 3 (Poblacion)", geographic_level: "Bgy" },
  { code: "106712006", name: "Barangay 4 (Poblacion)", geographic_level: "Bgy" },
  { code: "106712007", name: "Barangay 5 (Poblacion)", geographic_level: "Bgy" },
  { code: "106712008", name: "Barangay 6 (Poblacion)", geographic_level: "Bgy" },
  { code: "106712009", name: "Binitinan", geographic_level: "Bgy" },
  { code: "106712010", name: "Blanco", geographic_level: "Bgy" },
  { code: "106712011", name: "Calawag", geographic_level: "Bgy" },
  { code: "106712012", name: "Camuayan", geographic_level: "Bgy" },
  { code: "106712013", name: "Cogon", geographic_level: "Bgy" },
  { code: "106712014", name: "Dansuli", geographic_level: "Bgy" },
  { code: "106712015", name: "Dumarait", geographic_level: "Bgy" },
  { code: "106712016", name: "Hermano", geographic_level: "Bgy" },
  { code: "106712017", name: "Kibanban", geographic_level: "Bgy" },
  { code: "106712018", name: "Linabu", geographic_level: "Bgy" },
  { code: "106712019", name: "Linggangao", geographic_level: "Bgy" },
  { code: "106712020", name: "Mambayaan", geographic_level: "Bgy" },
  { code: "106712021", name: "Mandangoa", geographic_level: "Bgy" },
  { code: "106712022", name: "Napaliran", geographic_level: "Bgy" },
  { code: "106712023", name: "Quezon", geographic_level: "Bgy" },
  { code: "106712024", name: "Rosario", geographic_level: "Bgy" },
  { code: "106712025", name: "Samay", geographic_level: "Bgy" },
  { code: "106712026", name: "San Francisco", geographic_level: "Bgy" },
  { code: "106712027", name: "San Isidro", geographic_level: "Bgy" },
  { code: "106712028", name: "San Juan", geographic_level: "Bgy" },
  { code: "106712029", name: "Talusan", geographic_level: "Bgy" },
  { code: "106712030", name: "Waterfall", geographic_level: "Bgy" },
];

// --------------------- Helper ---------------------
export const convertToLocationItem = (psgcItem: PSGCItem): LocationItem => ({
  code: psgcItem.code,
  name: psgcItem.name,
});