# Future Auth Methods Documentation: Google OAuth and SMS OTP

This reference document provides step-by-step technical instructions for implementing future authentication mechanisms in the EcoChain mobile application: **Google OAuth 2.0** and **SMS OTP (One-Time Password) Verification**.

Both methods integrate with existing Better-Auth plugins and backend infrastructure on the server.

---

## 1. Google OAuth Authentication Flow

### Overview
The Google OAuth integration enables native mobile sign-in through Expo's authentication session infrastructure (`expo-auth-session`), exchanging credentials with the EcoChain backend via Better-Auth's social sign-in endpoints to establish a mobile bearer session token.

### Required Dependencies
Install the following Expo and React Native packages in the `mobile/` project:

```bash
npx expo install expo-auth-session expo-crypto expo-web-browser
```

- **`expo-auth-session`**: Manages browser-based authentication flows and redirect handling.
- **`expo-crypto`**: Required for generating cryptographic challenges (PKCE).
- **`expo-web-browser`**: Renders a secure in-app browser module for Google's consent screen.

### App Configuration Changes
In `app.json` (or `app.config.ts`), register a dedicated app scheme for deep-link redirects following auth completion:

```json
{
  "expo": {
    "scheme": "ecochain",
    "web": {
      "bundler": "metro"
    }
  }
}
```

### Google Cloud Console Setup
1. Navigate to the [Google Cloud Console Credentials Page](https://console.cloud.google.com/apis/credentials).
2. Create three distinct OAuth 2.0 Client IDs:
   - **iOS Client ID**: Specify your Apple Bundle ID (e.g., `com.ecochain.mobile`).
   - **Android Client ID**: Specify your package name and SHA-1 signing certificate fingerprint.
   - **Web Client ID**: Required for Expo Go during development and token exchange backends. Set Authorized redirect URIs to include `https://auth.expo.io/@<owner>/<app>` and your backend callback URL.
3. Expose these Client IDs as environment variables in `.env`:
   ```env
   EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=your-web-client-id.apps.googleusercontent.com
   EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=your-ios-client-id.apps.googleusercontent.com
   EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=your-android-client-id.apps.googleusercontent.com
   ```

### Backend Integration & Token Exchange
The existing backend Better-Auth instance exposes the social sign-in route:
- **Endpoint**: `POST /api/auth/sign-in/social`
- **Payload**:
  ```json
  {
    "provider": "google",
    "idToken": "<id_token_obtained_from_google>",
    "callbackURL": "ecochain://"
  }
  ```
- **Behavior on Mobile**: Upon receiving the ID token from Google, invoke Better-Auth's client or send a direct bearer-authenticated request to `/api/auth/sign-in/social`. The server validates the Google token, provisions or retrieves the user account, and returns an authenticated bearer session token to be stored via `expo-secure-store`.

---

## 2. SMS OTP & Phone Verification

### Overview
SMS One-Time Password (OTP) authentication is backed by the existing backend `phoneNumber` plugin coupled with the **Semaphore SMS Gateway** for reliable delivery across Philippine mobile networks.

### Backend Endpoints Reference
The following Better-Auth routes are already configured and operational on the server:

1. **Request SMS OTP**
   - **Endpoint**: `POST /api/auth/phone-number/send-otp`
   - **Payload**: `{"phoneNumber": "+639171234567"}`
   - **Description**: Dispatches a 6-digit numeric verification token via Semaphore SMS gateway.

2. **Verify OTP Code**
   - **Endpoint**: `POST /api/auth/phone-number/verify`
   - **Payload**: `{"phoneNumber": "+639171234567", "code": "123456"}`
   - **Description**: Validates the provided code. On success, sets `phoneNumberVerified: true` in the user's domain model.

3. **Sign In with Phone Number & OTP**
   - **Endpoint**: `POST /api/auth/sign-in/phone-number`
   - **Payload**: `{"phoneNumber": "+639171234567", "code": "123456"}` (or password if phone + password auth is enabled).
   - **Description**: Authenticates the session and returns a mobile bearer token.

### ADR-0001: Verification Trap Behavior
Per architectural decision record **ADR-0001**, users whose phone numbers remain unverified must not be permitted access to core application workflows or protected tab routes:
- **The Trap Mechanism**: When an authenticated user session is detected where `phoneNumberVerified` is `false`, the Root Layout Auth Gate (`app/_layout.tsx`) must immediately intercept navigation and redirect ("trap") the user to the dedicated verification screen (`/(auth)/verify-phone`).
- **Escape Condition**: The user cannot navigate away from this screen via tabs or back buttons until a successful response from `POST /api/auth/phone-number/verify` updates their session profile to verified status, or they explicitly sign out.

### Phone Number Normalization (ADR-0002)
Prior to transmitting any phone number to the API endpoints, all local inputs must be passed through the domain utility `normalizePhoneNumber` located in `lib/utils/` (or `utils/validation.ts`):
- Local format inputs such as `09171234567` or `9171234567` must be consistently transformed into the standard E.164 international notation (`+639171234567`).

### Mobile Verification Screen UI Requirements
When building the mobile verification UI (`app/(auth)/verify-phone.tsx`), include the following required interface components and interaction details:

1. **6-Digit Numeric Input Field**:
   - Utilize a dedicated OTP digit layout or individual character boxes with standard `keyboardType="number-pad"`.
   - Implement automatic clipboard paste parsing for instant token extraction from incoming SMS messages.
   - Support auto-submission upon entry of the 6th digit.
2. **Resend OTP Action with Cooldown**:
   - Provide a "Resend Code" interactive action.
   - Enforce an automated client-side countdown timer (e.g., 60-second cooldown) between consecutive invocations of `/api/auth/phone-number/send-otp` to mitigate API throttling and gateway usage costs.
3. **Feedback & State Indicators**:
   - Display unambiguous inline error feedback for expired codes, incorrect entries, or throttling limits.
   - Present a non-blocking loading state with visual feedback during network verification requests.
