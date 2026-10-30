import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";

import AccountSettingsScreen from "../../../components/profile/accountSetting/accountSettingsScreen";
import { useProfile } from "@/hooks/useProfile";
import { useAuth } from "@/hooks/use-auth";
import { ApiError, apiRequest } from "@/lib/client";
import { completeProfileSchema, completeProfileWithCredentialSchema } from "@/utils/validation";
import RegistrationProgress from "@/components/registration-progress";
import {
  CURRENT_TERMS_VERSION,
  isProfileComplete,
  isValidProfileField,
  type RequiredProfileField,
} from "@/utils/profileVerification";

const phoneScope = (phone: string) =>
  [...phone.replace(/\D/g, "")].reduce(
    (hash, digit) => Math.imul(hash ^ digit.charCodeAt(0), 16777619) >>> 0,
    2166136261,
  ).toString(36);

const draftKey = (user: ReturnType<typeof useAuth>["user"]) =>
  `ecochain:registration-draft:${user?.id ?? "unknown"}:${phoneScope(user?.phoneNumber ?? "")}`;

const draftOwnerKey = "ecochain:registration-draft-owner";

type CompletionDraft = {
  name: string;
  username: string;
  email: string;
  barangay: string;
  city: string;
  stateOrProvince: string;
  zipCode: string;
  lot: string;
  houseNo: string;
  street: string;
  password: string;
  confirmPassword: string;
  termsAccepted: boolean;
};

const draftFromUser = (user: ReturnType<typeof useAuth>["user"]): CompletionDraft => ({
  name: user?.name ?? "",
  username: user?.username ?? "",
  email: user?.email?.endsWith("@phone.ecochain.internal") ? "" : user?.email ?? "",
  barangay: user?.barangay ?? "",
  city: user?.city ?? "",
  stateOrProvince: user?.stateOrProvince ?? "",
  zipCode: user?.zipCode ?? "",
  lot: user?.lot ?? "",
  houseNo: user?.houseNo ?? "",
  street: user?.street ?? "",
  password: "",
  confirmPassword: "",
  termsAccepted: false,
});

export function RegistrationFlow() {
  const router = useRouter();
  const { user, access, refetchSession } = useAuth();
  const [form, setForm] = useState<CompletionDraft>(() => draftFromUser(user));
  const [editing, setEditing] = useState<Record<string, boolean>>({});
  const [loadedDraftKey, setLoadedDraftKey] = useState<string | null>(null);
  const [draftStorageUnavailableKey, setDraftStorageUnavailableKey] = useState<string | null>(null);
  const draftGeneration = useRef(0);
  const draftOperations = useRef<Promise<void>>(Promise.resolve());
  const [busy, setBusy] = useState(false);
  const [selectedStep, setSelectedStep] = useState<2 | 3 | null>(null);
  const step = selectedStep ?? (access?.nextStep === "address" ? 3 : 2);

  useEffect(() => {
    const generation = ++draftGeneration.current;

    if (!user) return;
    const key = draftKey(user);

    const operation = draftOperations.current.then(async () => {
      if (draftGeneration.current !== generation) return;
      const previousKey = await AsyncStorage.getItem(draftOwnerKey);

      if (draftGeneration.current !== generation) return;

      if (previousKey && previousKey !== key) await AsyncStorage.removeItem(previousKey);

      if (draftGeneration.current !== generation) return;
      await AsyncStorage.setItem(draftOwnerKey, key);

      if (draftGeneration.current !== generation) return;
      const raw = await AsyncStorage.getItem(key);

      if (draftGeneration.current !== generation) return;
      let saved: Partial<CompletionDraft> = {};

      try {
        saved = raw ? JSON.parse(raw) as Partial<CompletionDraft> : {};
      } catch {
        await AsyncStorage.removeItem(key);
      }

      const persisted = draftFromUser(user);
      const merged = { ...persisted };

      for (const key of ["name", "username", "email", "barangay", "city", "stateOrProvince", "zipCode"] as const) {
        if (!isValidProfileField(key, user[key]) && typeof saved[key] === "string") {
          (merged as Record<string, unknown>)[key] = saved[key];
        }
      }

      for (const key of ["lot", "houseNo", "street"] as const) {
        if (typeof saved[key] === "string") merged[key] = saved[key];
      }

      if (draftGeneration.current !== generation) return;
      setEditing({});
      setForm(merged);
      setLoadedDraftKey(key);
      setDraftStorageUnavailableKey(null);
    });

    draftOperations.current = operation.catch(() => undefined);
    void operation.catch(() => {
      if (draftGeneration.current !== generation) return;
      setEditing({});
      setForm(draftFromUser(user));
      setLoadedDraftKey(null);
      setDraftStorageUnavailableKey(key);
    });
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const key = draftKey(user);

    if (loadedDraftKey !== key) return;
    const { password: _password, confirmPassword: _confirmPassword, termsAccepted: _termsAccepted, ...safeDraft } = form;
    const generation = draftGeneration.current;

    const operation = draftOperations.current.then(async () => {
      if (draftGeneration.current !== generation) return;
      await AsyncStorage.setItem(key, JSON.stringify(safeDraft));
    });

    draftOperations.current = operation.catch(() => undefined);
    void operation.catch(() => {
      if (draftGeneration.current !== generation) return;
      setLoadedDraftKey(null);
      setDraftStorageUnavailableKey(key);
    });
  }, [loadedDraftKey, form, user]);

  const credentialMissing = access?.missing?.includes("credentials") ?? true;

  const update = (key: keyof CompletionDraft, value: string | boolean) =>
    setForm((current) => ({ ...current, [key]: value }));

  const renderField = (
    key: keyof CompletionDraft,
    label: string,
    options: { secure?: boolean; keyboardType?: "default" | "email-address" | "number-pad"; profileField?: RequiredProfileField; persistedValue?: unknown } = {},
  ) => {
    const validPersistedValue = options.profileField
      ? isValidProfileField(options.profileField, user?.[options.profileField])
      : typeof options.persistedValue === "string" && options.persistedValue.trim().length > 0;

    const locked = validPersistedValue && !editing[key];

    return (
      <View className="mb-5">
        <View className="flex-row items-center justify-between mb-2">
          <Text className="text-[#111827] text-sm font-semibold">{label}</Text>
          {locked && (
            <TouchableOpacity
              className="min-w-[48px] min-h-[48px] items-end justify-center -my-4"
              accessibilityRole="button"
              accessibilityLabel={`Edit ${label}`}
              onPress={() =>
                setEditing((value) => ({ ...value, [key]: true }))
              }
            >
              <Text className="text-[#4C82B4] text-sm font-semibold">Edit</Text>
            </TouchableOpacity>
          )}
        </View>
        <TextInput
          className={`min-h-[52px] border rounded-xl px-4 text-base ${locked ? "bg-[#E5E7EB] border-[#D1D5DB] text-[#4B5563]" : "bg-white border-[#D1D5DB] text-[#111827]"}`}
          accessibilityLabel={label}
          value={String(form[key])}
          editable={!locked}
          secureTextEntry={options.secure}
          keyboardType={options.keyboardType ?? "default"}
          autoCapitalize={key === "email" || key === "username" ? "none" : "sentences"}
          onChangeText={(value) => update(key, value)}
        />
      </View>
    );
  };

  const resumeVerification = async () => {
    const phoneNumber = user?.phoneNumber;
    router.replace({
      pathname: "/(auth)/sign-up" as any,
      params: { continueRegistration: "1", ...(phoneNumber ? { phoneNumber } : {}) },
    });
  };

  const submit = async () => {
    const parsed = (credentialMissing ? completeProfileSchema : completeProfileWithCredentialSchema).safeParse({
      ...form,
      termsVersion: CURRENT_TERMS_VERSION,
    });

    if (!parsed.success) {
      Alert.alert("Incomplete profile", parsed.error.issues[0]?.message ?? "Check the required fields.");

      return;
    }

    setBusy(true);

    try {
      await apiRequest("/api/v1/user/registration/complete", {
        method: "POST",
        body: JSON.stringify(parsed.data),
      });
      await AsyncStorage.removeItem(draftKey(user));
      await AsyncStorage.removeItem(draftOwnerKey);
      await refetchSession();
      router.replace("/(tabs)/home");
    } catch (error) {
      if (error instanceof ApiError && error.code === "REGISTRATION_SESSION_EXPIRED") {
        Alert.alert(
          "Verification expired",
          "Verify the same phone number again. Your profile draft is saved on this device.",
          [{ text: "Verify again", onPress: () => void resumeVerification() }],
        );
      } else {
        Alert.alert("Unable to finish profile", error instanceof Error ? error.message : "Try again.");
      }
    } finally {
      setBusy(false);
    }
  };

  const advance = () => {
    const schema = credentialMissing ? completeProfileSchema : completeProfileWithCredentialSchema;
    const parsed = schema.safeParse({ ...form, termsAccepted: true, termsVersion: CURRENT_TERMS_VERSION });

    const stepFields = credentialMissing
      ? ["name", "username", "email", "password", "confirmPassword"]
      : ["name", "username", "email"];

    const issue = parsed.success ? undefined : parsed.error.issues.find((item) => stepFields.includes(String(item.path[0])));

    if (issue) {
      Alert.alert("Check your credentials", issue.message);

      return;
    }

    setSelectedStep(3);
  };

  const currentDraftKey = user ? draftKey(user) : null;
  const draftStorageUnavailable = currentDraftKey !== null && draftStorageUnavailableKey === currentDraftKey;

  if (!user || (!draftStorageUnavailable && loadedDraftKey !== currentDraftKey)) {
    return (
      <View className="flex-1 items-center justify-center gap-3 p-6 bg-[#F9FAFB]">
        <ActivityIndicator color="#6EA4D7" />
        <Text className="text-[#4B5563] text-[15px]">Loading registration…</Text>
      </View>
    );
  }

  return (
      <ScrollView
        className="flex-1 bg-[#F9FAFB]"
        contentContainerClassName="flex-grow w-full max-w-[560px] self-center px-6 pt-8 pb-12"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text className="text-[#111827] text-[30px] font-bold">Complete your account</Text>
        <Text className="text-[#4B5563] text-base leading-6 mt-2 mb-6">
          Complete the steps below to access EcoChain.
        </Text>
        <RegistrationProgress step={step} />
        {draftStorageUnavailable && (
          <View className="bg-[#FFFBEB] rounded-xl p-4 mt-5 mb-1">
            <Text className="text-[#78350F] text-sm leading-5">
              Draft saving is unavailable. Keep this screen open until registration is complete.
            </Text>
          </View>
        )}
        <View className="bg-[#F3F4F6] rounded-xl p-4 my-5">
          <Text className="text-[#111827] text-[13px] font-semibold">Verified phone</Text>
          <Text className="text-[#4B5563] text-[15px] mt-1">{user?.phoneNumber ?? "Unavailable"}</Text>
        </View>
        {step === 2 ? <>
          {renderField("name", "Full name", { profileField: "name" })}
          {renderField("username", "Username", { profileField: "username" })}
          {renderField("email", "Email", { keyboardType: "email-address", profileField: "email" })}
          {credentialMissing && renderField("password", "Password", { secure: true })}
          {credentialMissing && renderField("confirmPassword", "Confirm password", { secure: true })}
          <TouchableOpacity
            className="min-h-[52px] items-center justify-center rounded-xl bg-[#6EA4D7]"
            accessibilityRole="button"
            onPress={advance}
          >
            <Text className="text-white text-base font-bold">Continue to address</Text>
          </TouchableOpacity>
        </> : <>
          {renderField("barangay", "Barangay", { profileField: "barangay" })}
          {renderField("city", "City", { profileField: "city" })}
          {renderField("stateOrProvince", "Province or Region", { profileField: "stateOrProvince" })}
          {renderField("zipCode", "4-digit ZIP code", { keyboardType: "number-pad", profileField: "zipCode" })}
          {renderField("lot", "Lot (optional)", { persistedValue: user?.lot })}
          {renderField("houseNo", "House number (optional)", { persistedValue: user?.houseNo })}
          {renderField("street", "Street (optional)", { persistedValue: user?.street })}
          <TouchableOpacity
            className="min-h-[48px] flex-row items-center gap-2.5 mb-5"
            accessibilityRole="checkbox"
            accessibilityState={{ checked: form.termsAccepted }}
            onPress={() => update("termsAccepted", !form.termsAccepted)}
          >
            <Ionicons
              name={form.termsAccepted ? "checkbox" : "square-outline"}
              size={24}
              color="#4C82B4"
            />
            <Text className="flex-1 text-[#111827] text-sm leading-5">
              I accept the current Terms and Privacy Policy
            </Text>
          </TouchableOpacity>
          <View className="flex-row gap-3">
            <TouchableOpacity
              className="flex-1 min-h-[52px] items-center justify-center rounded-xl border border-[#6EA4D7] bg-white"
              accessibilityRole="button"
              onPress={() => setSelectedStep(2)}
            >
              <Text className="text-[#4C82B4] text-base font-bold">Back</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className={`flex-1 min-h-[52px] items-center justify-center rounded-xl bg-[#6EA4D7] ${busy ? "opacity-60" : ""}`}
              accessibilityRole="button"
              accessibilityState={{ busy, disabled: busy }}
              disabled={busy}
              onPress={() => void submit()}
            >
              {busy ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text className="text-white text-base font-bold">Finish registration</Text>
              )}
            </TouchableOpacity>
          </View>
        </>}
      </ScrollView>
    );
}

export default function AccountSettingsRoute() {
  const router = useRouter();
  const { state } = useProfile();
  const { profile } = state;
  const { user } = useAuth();
  const isVerified = isProfileComplete(profile ?? user);

  return (
    <AccountSettingsScreen
      onBack={() => router.back()}
      name={profile?.name}
      email={profile?.email}
      avatarUrl={profile?.image ?? undefined}
      isVerified={isVerified}
      onEditProfile={() => router.push("/(tabs)/profile/editProfile" as any)}
      onChangePassword={() => router.push("/(tabs)/profile/changePassword" as any)}
      onLinkedAccounts={() => router.push("/(tabs)/profile/linked-accounts" as any)}
    />
  );
}
