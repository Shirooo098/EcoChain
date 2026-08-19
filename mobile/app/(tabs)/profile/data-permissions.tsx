import { useRouter } from "expo-router";
import DataPermissionsScreen from "../../../components/profile/privacySecurity/DataPermissionsScreen";

export default function DataPermissionsRoute() {
  const router = useRouter();

  return (
    <DataPermissionsScreen
      onBack={() => router.back()}
      // onDownloadData={() => { /* TODO: trigger data export */ }}
    />
  );
}