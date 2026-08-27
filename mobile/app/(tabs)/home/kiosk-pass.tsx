import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { useRouter } from "expo-router";
import { createDepositPass, type DepositPass } from "@/lib/deposit-pass";

export default function KioskPass() {
  const router = useRouter();
  const [pass, setPass] = useState<DepositPass | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);

  const load = async () => {
    setError(null);
    try {
      const value = await createDepositPass();
      setPass(value);
      setSeconds(
        Math.max(
          0,
          Math.floor((Date.parse(value.expiresAt) - Date.now()) / 1000),
        ),
      );
    } catch (e: any) {
      setError(e?.message ?? "Unable to create a kiosk pass.");
    }
  };

  useEffect(() => {
    void load();
    return () => setPass(null);
  }, []);

  useEffect(() => {
    if (!pass) return;
    const timer = setInterval(
      () =>
        setSeconds((value) => {
          if (value <= 1) {
            clearInterval(timer);
            setPass(null);
            return 0;
          }
          return value - 1;
        }),
      1000,
    );
    return () => clearInterval(timer);
  }, [pass]);

  return (
    <View className="flex-1 items-center justify-center bg-gray-50 px-6">
      <Text className="text-3xl font-bold text-primary mb-2">Kiosk pass</Text>
      <Text className="text-gray-600 text-center mb-8">
        Show this one-use code at the kiosk. It expires in{" "}
        {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}.
      </Text>
      {pass ? (
        <QRCode
          value={JSON.stringify({ depositPass: pass.depositPass })}
          size={240}
        />
      ) : (
        <Text className="text-red-600 mb-4">{error ?? "Pass expired."}</Text>
      )}
      <TouchableOpacity
        className="bg-primary rounded-xl px-8 py-4 mt-8"
        onPress={() => void load()}
      >
        <Text className="text-white font-bold">New pass</Text>
      </TouchableOpacity>
      <TouchableOpacity className="mt-5" onPress={() => router.back()}>
        <Text className="text-primary font-bold">Back</Text>
      </TouchableOpacity>
    </View>
  );
}
