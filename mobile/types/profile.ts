export type Profile = {
  id: string;
  name: string;
  barangay: string;
  avatarUri?: string;
  isVerified: boolean;
  totalKg: number;
  points: number;
};