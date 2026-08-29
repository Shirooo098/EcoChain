import React from "react";
import { Text, View } from "react-native";

const labels = ["1 Phone Number", "2 Credentials", "3 Address"];

export default function RegistrationProgress({ step }: { step: 1 | 2 | 3 }) {
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={`Registration step ${step} of 3`}
      className="mb-5 flex-row"
    >
      {labels.map((label, index) => (
        <View key={label} className="flex-1 flex-row items-center">
          <Text className={`text-xs font-semibold ${index + 1 <= step ? "text-primary" : "text-gray-400"}`}>
            {label}
          </Text>
          {index < labels.length - 1 && <View className="mx-1 h-px flex-1 bg-gray-300" />}
        </View>
      ))}
    </View>
  );
}
