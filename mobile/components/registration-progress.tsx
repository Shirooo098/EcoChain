import React from "react";
import { Text, View } from "react-native";

const labels = ["Phone", "Account", "Address"];

export default function RegistrationProgress({ step }: { step: 1 | 2 | 3 }) {
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={`Registration step ${step} of 3`}
      accessibilityValue={{ min: 1, max: 3, now: step }}
      className="flex-row items-start mb-1"
    >
      {labels.map((label, index) => {
        const reached = index + 1 <= step;

        return (
          <React.Fragment key={label}>
            <View className="w-16 items-center">
              <View
                className={`w-8 h-8 rounded-full border items-center justify-center ${
                  reached
                    ? "border-[#6EA4D7] bg-[#6EA4D7]"
                    : "border-[#D1D5DB] bg-white"
                }`}
              >
                <Text
                  className={`text-[13px] font-bold ${
                    reached ? "text-white" : "text-[#6B7280]"
                  }`}
                >
                  {index + 1}
                </Text>
              </View>
              <Text
                className={`text-xs font-semibold mt-[7px] ${
                  reached ? "text-[#111827]" : "text-[#6B7280]"
                }`}
              >
                {label}
              </Text>
            </View>
            {index < labels.length - 1 ? (
              <View
                className={`flex-1 h-[2px] mx-1 mt-[15px] ${
                  index + 1 < step ? "bg-[#6EA4D7]" : "bg-[#E5E7EB]"
                }`}
              />
            ) : null}
          </React.Fragment>
        );
      })}
    </View>
  );
}
