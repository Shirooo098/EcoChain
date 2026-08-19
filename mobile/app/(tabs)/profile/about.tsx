import { useRouter } from "expo-router";
import AboutScreen from "../../../components/profile/aboutScreen/AboutScreen";

export default function AboutRoute() {
  const router = useRouter();

  return (
    <AboutScreen
      onBack={() => router.back()}
      // onAboutUs={() => router.push("/profile/about-us")}
      onTermsAndConditions={() => router.push("/profile/terms")}
      onPrivacyPolicy={() => router.push("/profile/privacy-policy")}
      onAppVersion={() => router.push("/profile/app-version")}
      onAboutUs={() => router.push("/profile/about-us")} 
    />
  );
}