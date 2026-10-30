import React, { useState } from "react";
import {
  View,
  Text,
  Image,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  KeyboardTypeOptions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import Ionicons from "@expo/vector-icons/Ionicons";
import * as ImagePicker from "expo-image-picker";

export interface EditProfileFormData {
  name: string;
  username: string;
  phoneNumber: string;
  houseNo: string;
  street: string;
  barangay: string;
  city: string;
  province: string;
  zipCode: string;
  avatarUri?: string;
  avatarMimeType?: string;
}

type EditProfileScreenProps = {
  onBack?: () => void;
  // called with the edited fields; should perform the actual DB/API update
  onSave?: (data: EditProfileFormData) => Promise<void> | void;
  email?: string; // fixed, read-only
  name?: string;
  username?: string;
  phoneNumber?: string;
  phoneNumberVerified?: boolean;
  houseNo?: string;
  street?: string;
  barangay?: string;
  city?: string;
  province?: string;
  zipCode?: string;
  avatarUrl?: string;
};

/* ---------- Small field helper ---------- */
function Field({
  label,
  value,
  onChangeText,
  placeholder,
  hint,
  autoCapitalize,
  keyboardType,
  first,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  hint?: string;
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  keyboardType?: KeyboardTypeOptions;
  first?: boolean;
}) {
  return (
    <View style={!first && styles.fieldSpacing}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#A3ADBB"
        autoCapitalize={autoCapitalize}
        keyboardType={keyboardType}
      />
      {!!hint && <Text style={styles.fieldHint}>{hint}</Text>}
    </View>
  );
}

export default function EditProfileScreen({
  onBack,
  onSave,
  email = "",
  name = "",
  username = "",
  phoneNumber: phoneNumberProp = "",
  phoneNumberVerified = false,
  houseNo: houseNoProp = "",
  street: streetProp = "",
  barangay: barangayProp = "",
  city: cityProp = "",
  province: provinceProp = "",
  zipCode: zipCodeProp = "",
  avatarUrl,
}: EditProfileScreenProps) {
  const insets = useSafeAreaInsets();

  const [localAvatarUri, setLocalAvatarUri] = useState<string | undefined>(
    undefined,
  );

  const [localAvatarMime, setLocalAvatarMime] = useState<string | undefined>(
    undefined,
  );

  const [saving, setSaving] = useState(false);

  // Values coming from the server/session
  const serverValues = {
    displayName: name ?? "",
    handle: username ?? "",
    phoneNumber: phoneNumberProp ?? "",
    houseNo: houseNoProp ?? "",
    street: streetProp ?? "",
    brgy: barangayProp ?? "",
    city: cityProp ?? "",
    province: provinceProp ?? "",
    zipCode: zipCodeProp ?? "",
  };

  const serverKey = JSON.stringify(serverValues);

  const [form, setForm] = useState(serverValues);
  const [syncedKey, setSyncedKey] = useState(serverKey);

  // Re-sync the form when fresh data arrives from the parent (e.g. after the
  // route refetches the session on focus). Setting state during render like
  // this is the pattern React recommends instead of an effect.
  if (serverKey !== syncedKey) {
    setSyncedKey(serverKey);
    setForm(serverValues);
  }

  const setField = (field: keyof typeof serverValues) => (value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const {
    displayName,
    handle,
    phoneNumber,
    houseNo,
    street,
    brgy,
    city,
    province,
    zipCode,
  } = form;

  const previewUri = localAvatarUri ?? avatarUrl;

  const handlePickImage = async () => {
    try {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (status !== "granted") {
        Alert.alert(
          "Permission needed",
          "Please allow photo library access to change your profile picture.",
        );

        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (result.canceled || !result.assets?.[0]?.uri) return;

      const asset = result.assets[0];

      // Basic 5MB guard (fileSize isn't always available depending on platform)
      if (asset.fileSize && asset.fileSize > 5 * 1024 * 1024) {
        Alert.alert("Image too large", "Please choose an image under 5MB.");

        return;
      }

      setLocalAvatarUri(asset.uri);
      setLocalAvatarMime(asset.mimeType ?? "image/jpeg");
    } catch (err) {
      console.error("[EditProfile] Pick image failed:", err);
      Alert.alert(
        "Couldn't open photos",
        "Something went wrong while opening your photo library. Please try again.",
      );
    }
  };

  const handleSave = async () => {
    if (!displayName.trim()) {
      Alert.alert("Display name required", "Please enter a display name.");

      return;
    }

    setSaving(true);

    try {
      await onSave?.({
        name: (displayName ?? "").trim(),
        username: (handle ?? "").trim(),
        phoneNumber: (phoneNumber ?? "").trim(),
        houseNo: (houseNo ?? "").trim(),
        street: (street ?? "").trim(),
        barangay: (brgy ?? "").trim(),
        city: (city ?? "").trim(),
        province: (province ?? "").trim(),
        zipCode: (zipCode ?? "").trim(),
        avatarUri: localAvatarUri,
        avatarMimeType: localAvatarMime,
      });
    } catch (err) {
      console.error("Failed to save profile:", err);
      Alert.alert(
        "Something went wrong",
        "We couldn't save your changes. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={styles.root}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + verticalScale(6),
            paddingBottom: insets.bottom + verticalScale(24),
          },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={onBack}
            activeOpacity={0.6}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Ionicons
              name="arrow-back"
              size={moderateScale(20)}
              color="#1A2230"
            />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>Edit profile</Text>
            <Text style={styles.headerSubtitle}>
              Visible to the EcoChain community
            </Text>
          </View>
        </View>

        {/* Avatar card */}
        <View style={[styles.card, styles.avatarCard]}>
          <View>
            {previewUri ? (
              <Image source={{ uri: previewUri }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.avatarFallback]}>
                <Text style={styles.avatarInitial}>
                  {(displayName || "G").charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
            <TouchableOpacity
              style={styles.cameraButton}
              onPress={handlePickImage}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Change profile photo"
            >
              <Ionicons name="camera" size={moderateScale(14)} color="#fff" />
            </TouchableOpacity>
          </View>
          <Text style={styles.avatarHelperText}>JPG or PNG, up to 5MB</Text>
        </View>

        {/* Form card */}
        <View style={[styles.card, styles.formCard]}>
          <Field
            first
            label="Display name"
            value={displayName}
            onChangeText={setField("displayName")}
            placeholder="Your name"
          />

          <Field
            label="Username"
            value={handle}
            onChangeText={setField("handle")}
            placeholder="@username"
            autoCapitalize="none"
            hint="Shown on community leaderboards."
          />

          {!!email && (
            <View style={styles.fieldSpacing}>
              <Text style={styles.fieldLabel}>Email</Text>
              <View style={[styles.input, styles.inputDisabled]}>
                <Text style={styles.disabledText}>{email}</Text>
              </View>
              <Text style={styles.fieldHint}>Email cant be changed.</Text>
            </View>
          )}

          <View style={styles.fieldSpacing}>
            <View style={styles.labelRow}>
              <Text style={[styles.fieldLabel, { marginBottom: 0 }]}>
                Phone number
              </Text>
              {phoneNumberVerified && !!phoneNumberProp && (
                <View style={styles.verifiedPill}>
                  <Ionicons
                    name="checkmark-circle"
                    size={moderateScale(11)}
                    color="#2F5D8A"
                  />
                  <Text style={styles.verifiedPillText}>Verified</Text>
                </View>
              )}
            </View>
            <TextInput
              style={[styles.input, styles.inputDisabled, styles.disabledText]}
              value={phoneNumber}
              editable={false}
            />
            <Text style={styles.fieldHint}>
              Phone number cant be changed here.
            </Text>
          </View>

          <Field
            label="House no."
            value={houseNo}
            onChangeText={setField("houseNo")}
            placeholder="123"
          />
          <Field
            label="Street"
            value={street}
            onChangeText={setField("street")}
            placeholder="Rizal St."
          />
          <Field
            label="Barangay"
            value={brgy}
            onChangeText={setField("brgy")}
            placeholder="Brgy. San Isidro"
          />
          <Field
            label="City / Municipality"
            value={city}
            onChangeText={setField("city")}
            placeholder="City"
          />
          <Field
            label="Province"
            value={province}
            onChangeText={setField("province")}
            placeholder="Province"
          />
          <Field
            label="Zip code"
            value={zipCode}
            onChangeText={setField("zipCode")}
            keyboardType="number-pad"
            placeholder="1800"
          />
        </View>

        {/* Save button */}
        <TouchableOpacity
          style={[styles.saveButton, saving && styles.saveButtonDisabled]}
          onPress={handleSave}
          activeOpacity={0.85}
          disabled={saving}
          accessibilityRole="button"
          accessibilityLabel="Save changes"
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.saveButtonText}>Save changes</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#EAF0F8" },
  content: { paddingHorizontal: scale(16) },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: verticalScale(10),
    marginBottom: verticalScale(6),
  },
  backButton: {
    width: scale(32),
    height: scale(32),
    alignItems: "center",
    justifyContent: "center",
    marginRight: scale(8),
  },
  headerTitle: {
    fontSize: moderateScale(16),
    fontWeight: "700",
    color: "#1A2230",
  },
  headerSubtitle: {
    fontSize: moderateScale(11),
    color: "#6B7A90",
    marginTop: verticalScale(2),
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: scale(12),
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#DDE4EE",
  },

  avatarCard: {
    alignItems: "center",
    paddingVertical: verticalScale(24),
    marginBottom: verticalScale(18),
  },
  avatar: {
    width: scale(80),
    height: scale(80),
    borderRadius: scale(40),
  },
  avatarFallback: {
    backgroundColor: "#DCE6F4",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitial: {
    fontSize: moderateScale(28),
    fontWeight: "600",
    color: "#1F3A5F",
  },
  cameraButton: {
    position: "absolute",
    bottom: -2,
    right: -2,
    width: scale(28),
    height: scale(28),
    borderRadius: scale(14),
    backgroundColor: "#2F5D8A",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  avatarHelperText: {
    fontSize: moderateScale(11),
    color: "#6B7A90",
    marginTop: verticalScale(12),
  },

  formCard: {
    padding: scale(16),
    marginBottom: verticalScale(18),
  },
  fieldSpacing: { marginTop: verticalScale(16) },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: verticalScale(6),
  },
  fieldLabel: {
    fontSize: moderateScale(11),
    fontWeight: "500",
    color: "#6B7A90",
    marginBottom: verticalScale(6),
    marginLeft: scale(2),
  },
  fieldHint: {
    fontSize: moderateScale(10.5),
    color: "#8892A2",
    marginTop: verticalScale(5),
    marginLeft: scale(2),
  },

  input: {
    backgroundColor: "#F3F6FB",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#DDE4EE",
    borderRadius: scale(10),
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(11),
    fontSize: moderateScale(13),
    color: "#1A2230",
    justifyContent: "center",
  },
  inputDisabled: { backgroundColor: "#ECEFF4" },
  disabledText: { fontSize: moderateScale(13), color: "#8892A2" },

  verifiedPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#DCE6F4",
    borderRadius: 12,
    paddingHorizontal: scale(8),
    paddingVertical: verticalScale(2),
    gap: scale(3),
  },
  verifiedPillText: {
    fontSize: moderateScale(10),
    fontWeight: "600",
    color: "#2F5D8A",
  },

  saveButton: {
    backgroundColor: "#141D2B",
    borderRadius: 12,
    paddingVertical: verticalScale(14),
    alignItems: "center",
    justifyContent: "center",
    marginBottom: verticalScale(40),
  },
  saveButtonDisabled: { opacity: 0.7 },
  saveButtonText: {
    fontSize: moderateScale(14),
    fontWeight: "600",
    color: "#FFFFFF",
  },
});