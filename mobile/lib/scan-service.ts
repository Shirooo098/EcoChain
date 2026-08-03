import { getStoredToken } from "./auth-client";
import { parseDetectionResults, ParsedDetectionItem } from "../utils/scan-mapper";

const baseURL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:5000";

/**
 * Uploads a captured camera still frame to the core backend scanning gateway
 * over an authenticated connection using the User's active session token.
 * 
 * @param imageUri Local file URI of the captured static photograph snapshot
 * @returns Array of parsed detection results mapped with consumer terminology and bounding box dimensions
 */
export async function uploadScanImage(imageUri: string): Promise<ParsedDetectionItem[]> {
  const token = await getStoredToken();
  if (!token) {
    throw new Error("Authentication required: No active user session token found.");
  }

  const formData = new FormData();
  formData.append("file", {
    uri: imageUri,
    name: "scan_snapshot.jpg",
    type: "image/jpeg",
  } as any);

  const response = await fetch(`${baseURL}/api/v1/user/scan`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    let displayMessage = `Server responded with status code ${response.status} (${response.statusText || "Error"})`;
    try {
      const errJson = JSON.parse(errText);
      if (errJson.message || errJson.error || errJson.details) {
        displayMessage = `${errJson.error ? errJson.error + ": " : ""}${errJson.details || errJson.message}`;
      }
    } catch {
      if (errText) displayMessage = errText;
    }
    throw new Error(`Scanning Gateway Error (${response.status}): ${displayMessage}`);
  }

  const data = await response.json();
  return parseDetectionResults(data);
}
