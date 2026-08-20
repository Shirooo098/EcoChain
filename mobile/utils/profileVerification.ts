export interface VerifiableProfileFields {
  name?: string | null;
  houseNo?: string | null;
  street?: string | null;
  barangay?: string | null;
  city?: string | null;
  province?: string | null; 
  zipCode?: string | null;
}


const REQUIRED_FIELDS: (keyof VerifiableProfileFields)[] = [
  "name",
  "houseNo",
  "street",
  "barangay",
  "city",
  "province",
  "zipCode",
];

export function isProfileComplete(fields: VerifiableProfileFields): boolean {
  return REQUIRED_FIELDS.every((key) => {
    const value = fields[key];
    return typeof value === "string" && value.trim().length > 0;
  });
}


export function getMissingProfileFields(
  fields: VerifiableProfileFields
): (keyof VerifiableProfileFields)[] {
  return REQUIRED_FIELDS.filter((key) => {
    const value = fields[key];
    return !(typeof value === "string" && value.trim().length > 0);
  });
}