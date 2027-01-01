export const levels = [
  { id: "countries", label: "Countries", parent: "", from: "" },
  { id: "provinces", label: "Provinces", parent: "countryId", from: "countries" },
  { id: "districts", label: "Districts", parent: "provinceId", from: "provinces" },
  { id: "tehsils", label: "Tehsils", parent: "districtId", from: "districts" },
  { id: "localities", label: "Localities", parent: "tehsilId", from: "tehsils" },
];
