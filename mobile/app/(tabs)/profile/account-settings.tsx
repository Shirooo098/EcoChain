import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useRef, useState } from "react";
import { Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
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
  const [step, setStep] = useState<2 | 3>(2);

  useEffect(() => {
    setStep(access?.nextStep === "address" ? 3 : 2);
  }, [access?.nextStep]);

  useEffect(() => {
    const generation = ++draftGeneration.current;
    setLoadedDraftKey(null);
    setDraftStorageUnavailableKey(null);
    setEditing({});
    if (!user) {
      setForm(draftFromUser(null));
      return;
    }
    const key = draftKey(user);
    setForm(draftFromUser(user));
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
      setForm(merged);
      setLoadedDraftKey(key);
    });
    draftOperations.current = operation.catch(() => undefined);
    void operation.catch(() => {
      if (draftGeneration.current !== generation) return;
      setForm(draftFromUser(user));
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
      <View className="mb-4">
        <View className="mb-1 flex-row items-center justify-between">
          <Text className="font-semibold text-gray-700">{label}</Text>
          {locked && (
            <TouchableOpacity onPress={() => setEditing((value) => ({ ...value, [key]: true }))}>
              <Text className="font-semibold text-primary">Edit</Text>
            </TouchableOpacity>
          )}
        </View>
        <TextInput
          className={`rounded-xl border p-4 ${locked ? "border-gray-200 bg-gray-100 text-gray-500" : "border-gray-300 bg-white"}`}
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
    setStep(3);
  };

  const currentDraftKey = user ? draftKey(user) : null;
  const draftStorageUnavailable = currentDraftKey !== null && draftStorageUnavailableKey === currentDraftKey;
  if (!user || (!draftStorageUnavailable && loadedDraftKey !== currentDraftKey)) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50 p-6">
        <Text className="text-gray-600">Loading registration…</Text>
      </View>
    );
  }

  return (
      <ScrollView className="flex-1 bg-gray-50" contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 48, paddingTop: 64 }}>
        <Text className="text-3xl font-bold text-primary">Register</Text>
        <Text className="mb-5 mt-2 text-gray-600">
          Complete the steps below to access EcoChain.
        </Text>
        <RegistrationProgress step={step} />
        {draftStorageUnavailable && (
          <View className="mb-4 rounded-xl bg-amber-50 p-4">
            <Text className="text-amber-900">
              Draft saving is unavailable. Keep this screen open until registration is complete.
            </Text>
          </View>
        )}
        <View className="mb-4 rounded-xl bg-gray-100 p-4">
          <Text className="font-semibold text-gray-700">Verified phone</Text>
          <Text className="mt-1 text-gray-500">{user?.phoneNumber ?? "Unavailable"}</Text>
        </View>
        {step === 2 ? <>
          {renderField("name", "Full name", { profileField: "name" })}
          {renderField("username", "Username", { profileField: "username" })}
          {renderField("email", "Email", { keyboardType: "email-address", profileField: "email" })}
          {credentialMissing && renderField("password", "Password", { secure: true })}
          {credentialMissing && renderField("confirmPassword", "Confirm password", { secure: true })}
          <TouchableOpacity className="rounded-xl bg-primary p-4" onPress={advance}>
            <Text className="text-center font-bold text-white">Continue to Address</Text>
          </TouchableOpacity>
        </> : <>
          {renderField("barangay", "Barangay", { profileField: "barangay" })}
          {renderField("city", "City", { profileField: "city" })}
          {renderField("stateOrProvince", "Province or Region", { profileField: "stateOrProvince" })}
          {renderField("zipCode", "4-digit ZIP code", { keyboardType: "number-pad", profileField: "zipCode" })}
          {renderField("lot", "Lot (optional)", { persistedValue: user?.lot })}
          {renderField("houseNo", "House number (optional)", { persistedValue: user?.houseNo })}
          {renderField("street", "Street (optional)", { persistedValue: user?.street })}
          <TouchableOpacity className="mb-5" onPress={() => update("termsAccepted", !form.termsAccepted)}>
            <Text className="text-gray-700">{form.termsAccepted ? "☑" : "☐"} I accept the current Terms and Privacy Policy</Text>
          </TouchableOpacity>
          <View className="flex-row gap-3">
            <TouchableOpacity className="flex-1 rounded-xl border border-primary p-4" onPress={() => setStep(2)}>
              <Text className="text-center font-bold text-primary">Back</Text>
            </TouchableOpacity>
            <TouchableOpacity className="flex-1 rounded-xl bg-primary p-4" disabled={busy} onPress={() => void submit()}>
              <Text className="text-center font-bold text-white">{busy ? "Saving…" : "Finish registration"}</Text>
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
