import React, { useState, useEffect } from "react";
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

  const [displayName, setDisplayName] = useState(name);
  const [handle, setHandle] = useState(username);
  const [phoneNumber, setPhoneNumber] = useState(phoneNumberProp);
  const [houseNo, setHouseNo] = useState(houseNoProp);
  const [street, setStreet] = useState(streetProp);
  const [brgy, setBrgy] = useState(barangayProp);
  const [city, setCity] = useState(cityProp);
  const [province, setProvince] = useState(provinceProp);
  const [zipCode, setZipCode] = useState(zipCodeProp);
  const [localAvatarUri, setLocalAvatarUri] = useState<string | undefined>(
    undefined
  );
  const [saving, setSaving] = useState(false);

  // Keep local form state in sync whenever fresh data arrives from the
  // parent (e.g. after the route refetches the session on focus). Without
  // this, the form stays frozen on whatever props it first mounted with.
  useEffect(() => {
    setDisplayName(name);
  }, [name]);
  useEffect(() => {
    setHandle(username);
  }, [username]);
  useEffect(() => {
    setPhoneNumber(phoneNumberProp);
  }, [phoneNumberProp]);
  useEffect(() => {
    setHouseNo(houseNoProp);
  }, [houseNoProp]);
  useEffect(() => {
    setStreet(streetProp);
  }, [streetProp]);
  useEffect(() => {
    setBrgy(barangayProp);
  }, [barangayProp]);
  useEffect(() => {
    setCity(cityProp);
  }, [cityProp]);
  useEffect(() => {
    setProvince(provinceProp);
  }, [provinceProp]);
  useEffect(() => {
    setZipCode(zipCodeProp);
  }, [zipCodeProp]);

  const previewUri = localAvatarUri ?? avatarUrl;

  const handlePickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== "granted") {
      Alert.alert(
        "Permission needed",
        "Please allow photo library access to change your profile picture."
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets?.[0]?.uri) {
      const asset = result.assets[0];

      // Basic 5MB guard (fileSize isn't always available depending on platform)
      if (asset.fileSize && asset.fileSize > 5 * 1024 * 1024) {
        Alert.alert("Image too large", "Please choose an image under 5MB.");
        return;
      }

      setLocalAvatarUri(asset.uri);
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
        name: displayName.trim(),
        username: handle.trim(),
        phoneNumber: phoneNumber.trim(),
        houseNo: houseNo.trim(),
        street: street.trim(),
        barangay: brgy.trim(),
        city: city.trim(),
        province: province.trim(),
        zipCode: zipCode.trim(),
        avatarUri: localAvatarUri,
      });
    } catch (err) {
      console.error("Failed to save profile:", err);
      Alert.alert(
        "Something went wrong",
        "We couldn't save your changes. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-[#F5F6F5]"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        className="flex-1 bg-[#F5F6F5]"
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top,
            paddingBottom: insets.bottom + verticalScale(24),
          },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View className="flex-row items-center" style={styles.header}>
          <TouchableOpacity
            className="items-center justify-center" style={styles.backButton}
            onPress={onBack}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={moderateScale(20)} color="#1D1D1D" />
          </TouchableOpacity>
          <View>
            <Text className="font-bold text-[#1D1D1D]" style={styles.headerTitle}>Edit Profile</Text>
            <Text style={styles.headerSubtitle}>
              Visible to the EcoLekta community
            </Text>
          </View>
        </View>

        {/* Avatar Card */}
          <View className="items-center rounded-xl bg-white" style={styles.avatarCard}>
          <View style={styles.avatarWrap}>
            {previewUri ? (
              <Image source={{ uri: previewUri }} style={styles.avatar} />
            ) : (
              <View className="items-center justify-center bg-[#F3F4F6]" style={styles.avatar}>
                <Ionicons name="person" size={moderateScale(28)} color="#9CA3AF" />
              </View>
            )}
            <TouchableOpacity
              className="items-center justify-center rounded-full bg-[#6FA8DC]"
              style={styles.cameraButton}
              onPress={handlePickImage}
              activeOpacity={0.8}
            >
              <Ionicons name="camera" size={moderateScale(16)} color="#fff" />
            </TouchableOpacity>
          </View>
          <Text className="text-[#9CA3AF]" style={styles.avatarHelperText}>JPG or PNG, up to 5MB</Text>
        </View>

        {/* Form Card */}
        <View className="rounded-xl bg-white" style={styles.formCard}>
          <Text className="font-semibold tracking-wide text-[#9CA3AF]" style={styles.fieldLabel}>DISPLAY NAME</Text>
          <TextInput
            style={styles.input}
            value={displayName}
            onChangeText={setDisplayName}
            placeholder="Your name"
            placeholderTextColor="#B0B6BE"
          />

          <Text style={[styles.fieldLabel, styles.fieldSpacing]}>USERNAME</Text>
          <TextInput
            style={styles.input}
            value={handle}
            onChangeText={setHandle}
            placeholder="@username"
            placeholderTextColor="#B0B6BE"
            autoCapitalize="none"
          />
          <Text style={styles.fieldHint}>Shown on community leaderboards.</Text>

          {!!email && (
            <>
              <Text style={[styles.fieldLabel, styles.fieldSpacing]}>EMAIL</Text>
              <View className="justify-center bg-[#F1F2F4]" style={styles.input}>
                <Text style={styles.disabledText}>{email}</Text>
              </View>
              <Text className="text-[#9CA3AF]" style={styles.fieldHint}>Email cant be changed.</Text>
            </>
          )}

          <View className="flex-row items-center justify-between" style={styles.fieldSpacing}>
            <Text className="font-semibold tracking-wide text-[#9CA3AF]" style={styles.fieldLabel}>PHONE NUMBER</Text>
            {phoneNumberVerified && !!phoneNumberProp && (
              <View style={styles.verifiedPill}>
                <Ionicons
                  name="checkmark-circle"
                  size={moderateScale(11)}
                  color="#16A34A"
                />
                <Text style={styles.verifiedPillText}>Verified</Text>
              </View>
            )}
          </View>
          <TextInput
            style={[styles.input, { color: "#9CA3AF" }]}
            value={phoneNumber}
            editable={false}
          />
          <Text style={styles.fieldHint}>Phone number cant be changed here.</Text>

          <Text className="font-semibold tracking-wide text-[#9CA3AF]" style={[styles.fieldLabel, styles.fieldSpacing]}>HOUSE NO.</Text>
          <TextInput
            style={styles.input}
            value={houseNo}
            onChangeText={setHouseNo}
            placeholder="123"
            placeholderTextColor="#B0B6BE"
          />

          <Text className="font-semibold tracking-wide text-[#9CA3AF]" style={[styles.fieldLabel, styles.fieldSpacing]}>STREET</Text>
          <TextInput
            style={styles.input}
            value={street}
            onChangeText={setStreet}
            placeholder="Rizal St."
            placeholderTextColor="#B0B6BE"
          />

          <Text className="font-semibold tracking-wide text-[#9CA3AF]" style={[styles.fieldLabel, styles.fieldSpacing]}>BARANGAY</Text>
          <TextInput
            style={styles.input}
            value={brgy}
            onChangeText={setBrgy}
            placeholder="Brgy. San Isidro"
            placeholderTextColor="#B0B6BE"
          />

          <Text className="font-semibold tracking-wide text-[#9CA3AF]" style={[styles.fieldLabel, styles.fieldSpacing]}>
            CITY / MUNICIPALITY
          </Text>
          <TextInput
            style={styles.input}
            value={city}
            onChangeText={setCity}
            placeholder="City"
            placeholderTextColor="#B0B6BE"
          />

          <Text className="font-semibold tracking-wide text-[#9CA3AF]" style={[styles.fieldLabel, styles.fieldSpacing]}>PROVINCE</Text>
          <TextInput
            style={styles.input}
            value={province}
            onChangeText={setProvince}
            placeholder="Province"
            placeholderTextColor="#B0B6BE"
          />

          <Text className="font-semibold tracking-wide text-[#9CA3AF]" style={[styles.fieldLabel, styles.fieldSpacing]}>ZIP CODE</Text>
          <TextInput
            style={styles.input}
            value={zipCode}
            onChangeText={setZipCode}
            keyboardType="number-pad"
            placeholder="1800"
            placeholderTextColor="#B0B6BE"
          />
        </View>

        {/* Save Button */}
        <TouchableOpacity
          className="items-center justify-center rounded-xl"
          style={[styles.saveButton, saving && styles.saveButtonDisabled]}
          onPress={handleSave}
          activeOpacity={0.85}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="font-bold text-white" style={styles.saveButtonText}>Save Changes</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({

  content: {
    paddingHorizontal: scale(20),
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: verticalScale(14),
  },

  backButton: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(12),
    alignItems: "center",
    justifyContent: "center",
    marginRight: scale(12),
  },

  headerTitle: {
    fontSize: moderateScale(18),
    fontWeight: "700",
    color: "#1D1D1D",
  },

  headerSubtitle: {
    fontSize: moderateScale(13),
    color: "#9CA3AF",
    marginTop: verticalScale(2),
  },

  avatarCard: {
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: scale(12),
    paddingVertical: verticalScale(28),
    marginTop: verticalScale(8),
    marginBottom: verticalScale(20),
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 2 },
      },
      android: { elevation: 1 },
    }),
  },

  avatarWrap: {
    position: "relative",
  },

  avatar: {
    width: scale(84),
    height: scale(84),
    borderRadius: scale(42),
  },


  cameraButton: {
    position: "absolute",
    bottom: -2,
    right: -2,
    width: scale(28),
    height: scale(28),
    borderRadius: scale(14),
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#fff",
  },

  avatarHelperText: {
    fontSize: moderateScale(12.5),
    color: "#9CA3AF",
    marginTop: verticalScale(12),
  },

  formCard: {
    backgroundColor: "#fff",
    borderRadius: scale(12),
    padding: scale(16),
    marginBottom: verticalScale(20),
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 2 },
      },
      android: { elevation: 1 },
    }),
  },

  fieldLabel: {
    fontSize: moderateScale(11.5),
    fontWeight: "600",
    color: "#9CA3AF",
    letterSpacing: 0.5,
    marginBottom: verticalScale(8),
  },


  verifiedPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EAFBF0",
    borderRadius: scale(8),
    paddingHorizontal: scale(6),
    paddingVertical: verticalScale(2),
    marginBottom: verticalScale(6),
    gap: scale(3),
  },

  verifiedPillText: {
    fontSize: moderateScale(10),
    fontWeight: "700",
    color: "#16A34A",
  },

  fieldSpacing: {
    marginTop: verticalScale(16),
  },

  fieldHint: {
    fontSize: moderateScale(11.5),
    color: "#9CA3AF",
    marginTop: verticalScale(6),
  },

  fieldHintWarning: {
    fontSize: moderateScale(11.5),
    color: "#D97706",
    marginTop: verticalScale(6),
    lineHeight: moderateScale(16),
  },

  input: {
    backgroundColor: "#F5F6F5",
    borderRadius: scale(12),
    paddingHorizontal: scale(14),
    paddingVertical: verticalScale(12),
    fontSize: moderateScale(14),
    color: "#1D1D1D",
  },


  disabledText: {
    fontSize: moderateScale(14),
    color: "#9CA3AF",
  },

  textArea: {
    minHeight: verticalScale(80),
    paddingTop: verticalScale(12),
  },

  saveButton: {
    backgroundColor: "#6FA8DC",
    borderRadius: scale(12),
    paddingVertical: verticalScale(16),
    alignItems: "center",
    justifyContent: "center",
    marginBottom: verticalScale(50),
  },

  saveButtonDisabled: {
    opacity: 0.7,
  },

  saveButtonText: {
    fontSize: moderateScale(15),
    fontWeight: "700",
    color: "#fff",
  },
});
