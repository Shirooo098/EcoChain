<<<<<<< HEAD
import React, { useState, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  SafeAreaView,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { Ionicons } from "@expo/vector-icons";
import { uploadScanImage } from "../../../lib/scan-service";
import { ParsedDetectionItem } from "../../../utils/scan-mapper";

interface BoundingBoxStyle {
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * Calculates isotropic letterboxed bounding box screen coordinates
 * to ensure zero geometric distortion over contain-resized image views.
 */
function calculateIsotropicBounds(
  box: { x1: number; y1: number; x2: number; y2: number },
  origW: number,
  origH: number,
  viewW: number,
  viewH: number
): BoundingBoxStyle {
  const imgAspect = origW / origH;
  const viewAspect = viewW / viewH;
  let displayWidth = viewW;
  let displayHeight = viewH;
  let offsetX = 0;
  let offsetY = 0;

  if (viewAspect > imgAspect) {
    // Container is wider than photo -> height bounding, horizontal pillarbox padding
    displayWidth = viewH * imgAspect;
    offsetX = (viewW - displayWidth) / 2;
  } else {
    // Container is taller than photo -> width bounding, vertical letterbox padding
    displayHeight = viewW / imgAspect;
    offsetY = (viewH - displayHeight) / 2;
  }

  const scale = displayWidth / origW;
  return {
    left: offsetX + box.x1 * scale,
    top: offsetY + box.y1 * scale,
    width: (box.x2 - box.x1) * scale,
    height: (box.y2 - box.y1) * scale,
  };
}

export default function ScanScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);

  const [capturedPhoto, setCapturedPhoto] = useState<{ uri: string; width?: number; height?: number } | null>(null);
  const [detections, setDetections] = useState<ParsedDetectionItem[]>([]);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [viewDimensions, setViewDimensions] = useState<{ width: number; height: number } | null>(null);

  // Camera permissions loading state
  if (!permission) {
    return (
      <View className="items-center justify-center flex-1 bg-gray-900">
        <ActivityIndicator size="large" color="#22c55e" />
        <Text className="mt-2 text-gray-400">Initializing Camera Hardware...</Text>
      </View>
    );
  }

  // Explanatory screen when hardware camera access is not yet granted
  if (!permission.granted) {
    return (
      <SafeAreaView className="items-center justify-center flex-1 px-6 bg-gray-900">
        <View className="items-center justify-center w-24 h-24 mb-6 bg-gray-800 border border-gray-700 rounded-full shadow-xl">
          <Ionicons name="camera" size={48} color="#22c55e" />
        </View>
        <Text className="mb-3 text-2xl font-extrabold text-center text-white">
          Camera Access Required
        </Text>
        <Text className="mb-8 text-base leading-6 text-center text-gray-300">
          To capture physical items, plot bounding box detection overlays, and provide educational sustainability guidance, EcoChain requires access to your device&apos;s camera hardware.
        </Text>
        <TouchableOpacity
          onPress={requestPermission}
          activeOpacity={0.8}
          className="flex-row items-center justify-center w-full max-w-xs px-8 py-4 bg-green-600 shadow-lg rounded-2xl"
        >
          <Ionicons name="lock-open" size={20} color="white" />
          <Text className="ml-2 text-lg font-bold text-white">Grant Camera Access</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const handleSingleTapScan = async () => {
    if (!cameraRef.current || isScanning) return;

    try {
      setIsScanning(true);
      setDetections([]);

      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.85,
      });

      if (!photo || !photo.uri) {
        throw new Error("Failed to capture static photo snapshot from hardware viewfinder.");
      }

      // Freeze viewfinder immediately on the captured still photograph
      setCapturedPhoto(photo);

      // Transfer image via active stateless Bearer token to backend gateway
      const results = await uploadScanImage(photo.uri);
      setDetections(results);
    } catch (error: any) {
      console.error("Scan integration failure:", error);
      const msg = error?.message || "Failed to communicate with scanning gateway.";
      Alert.alert(
        "Scanning Failed",
        `${msg}\n\nThe viewfinder remains on your still frame so you can inspect or scan another item without losing context.`
      );
    } finally {
      setIsScanning(false);
    }
  };

  const handleResetScan = () => {
    // Clear image memory, reset detection variables, and reactivate live camera viewfinder
    if (capturedPhoto?.uri && typeof URL !== "undefined" && URL.revokeObjectURL) {
      try {
        URL.revokeObjectURL(capturedPhoto.uri);
      } catch (e) {
        // Ignore unsupported memory revocation protocols on native targets
      }
    }
    setCapturedPhoto(null);
    setDetections([]);
  };

  // Viewfinder frozen on still photo snapshot with bounding box overlays & educational guidance card
  if (capturedPhoto) {
    return (
      <View
        className="flex-1 bg-black"
        onLayout={(e) => {
          setViewDimensions({
            width: e.nativeEvent.layout.width,
            height: e.nativeEvent.layout.height,
          });
        }}
      >
        <Image
          source={{ uri: capturedPhoto.uri }}
          style={{ width: "100%", height: "100%" }}
          resizeMode="contain"
        />

        {/* Activity loading indicator rendered over captured still frame during inference */}
        {isScanning && (
          <View className="absolute inset-0 z-10 items-center justify-center px-6 bg-black/70">
            <ActivityIndicator size="large" color="#22c55e" />
            <Text className="mt-4 text-xl font-extrabold text-center text-white">
              Analyzing Recyclability...
            </Text>
            <Text className="mt-2 text-sm text-center text-green-400">
              Streaming directly in RAM via Stateless Scanning Gateway
            </Text>
          </View>
        )}

        {/* Uniform Green Bounding Box Overlays (#22c55e) correctly scaled isotropically */}
        {!isScanning && detections.length > 0 && viewDimensions && (
          <View className="absolute inset-0 pointer-events-none">
            {detections.map((item, index) => {
              const origW = capturedPhoto.width || 640;
              const origH = capturedPhoto.height || 640;
              const bounds = calculateIsotropicBounds(
                item.boundingBox,
                origW,
                origH,
                viewDimensions.width,
                viewDimensions.height
              );

              return (
                <View
                  key={index}
                  style={{
                    position: "absolute",
                    left: bounds.left,
                    top: bounds.top,
                    width: bounds.width,
                    height: bounds.height,
                    borderColor: "#22c55e",
                    borderWidth: 3,
                    borderRadius: 8,
                    backgroundColor: "rgba(34, 197, 94, 0.2)",
                  }}
                >
                  <View
                    style={{
                      backgroundColor: "#22c55e",
                      paddingHorizontal: 8,
                      paddingVertical: 3,
                      alignSelf: "flex-start",
                      borderBottomRightRadius: 6,
                    }}
                  >
                    <Text style={{ color: "white", fontWeight: "900", fontSize: 13 }}>
                      {item.consumerGuidance.label} ({Math.round(item.confidence * 100)}%)
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* Bottom Summary Card with Educational Sustainability Guidance & Disclaimer */}
        {!isScanning && (
          <View className="absolute bottom-0 left-0 right-0 max-h-[55%] bg-gray-900 border-t border-gray-700 rounded-t-3xl shadow-2xl overflow-hidden">
            <ScrollView className="px-6 pt-5 pb-6">
              {detections.length > 0 ? (
                <View className="mb-4">
                  <View className="flex-row items-center mb-1">
                    <Text className="flex-1 text-xl font-extrabold text-white">
                      ♻️ Recyclable Material Recognized!
                    </Text>
                  </View>
                  <Text className="mb-4 text-sm font-semibold text-green-400">
                    Total recognized items found: {detections.length}
                  </Text>

                  {detections.map((item, i) => (
                    <View key={i} className="p-4 mb-3 border shadow bg-gray-800/90 rounded-2xl border-gray-700/80">
                      <View className="flex-row items-center mb-1">
                        <View className="w-3 h-3 mr-2 bg-green-500 rounded-full" />
                        <Text className="text-lg font-bold text-white">
                          {item.consumerGuidance.label}
                        </Text>
                      </View>
                      <Text className="pl-5 text-sm leading-5 text-gray-300">
                        {item.consumerGuidance.tip}
                      </Text>
                    </View>
                  ))}
                </View>
              ) : (
                <View className="p-4 mb-4 border bg-amber-950/30 rounded-2xl border-amber-700/50">
                  <View className="flex-row items-center mb-2">
                    <Ionicons name="information-circle-outline" size={26} color="#f59e0b" />
                    <Text className="ml-2 text-lg font-extrabold text-amber-400">
                      No Recyclable Items Recognized
                    </Text>
                  </View>
                  <Text className="text-sm leading-5 text-gray-300">
                    We did not identify recognized recyclable materials in this photo. Please reposition the item to be clearly centered, improve surrounding lighting, or consult municipal guidelines for non-recyclable waste disposal.
                  </Text>
                </View>
              )}

              {/* Explicit Educational Disclaimer */}
              <View className="flex-row p-3 mb-6 border bg-gray-800/60 rounded-xl border-gray-700/50">
                <Text className="text-xs leading-4 text-gray-400">
                  ℹ️ <Text className="font-bold text-gray-300">Educational Disclaimer:</Text> Camera scans function purely as instructional sustainability tools to foster recycling habits and do not directly execute ledger database transactions or modify ECO token account balances.
                </Text>
              </View>

              {/* Primary Action Button: Scan Another Item */}
              <TouchableOpacity
                onPress={handleResetScan}
                activeOpacity={0.85}
                className="flex-row items-center justify-center py-4 mb-4 bg-green-600 shadow-xl rounded-2xl"
              >
                <Ionicons name="refresh" size={22} color="white" />
                <Text className="ml-2 text-lg font-extrabold text-white">Scan Another Item</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        )}
      </View>
    );
  }

  // Active Live Camera Viewport with single-tap "Scan" control
  return (
    <View className="flex-1 bg-black">
      <CameraView ref={cameraRef} className="justify-between flex-1">
        {/* Top Header Overlay */}
        <SafeAreaView>
          <View className="flex-row items-center justify-between px-6 py-4 bg-gradient-to-b from-black/60 to-transparent">
            <View className="flex-row items-center">
              <View className="bg-green-500/20 px-3 py-1.5 rounded-full border border-green-500/40 flex-row items-center">
                <View className="w-2 h-2 mr-2 bg-green-500 rounded-full" />
                <Text className="text-xs font-bold tracking-wider text-green-400 uppercase">Live AI Scanner</Text>
              </View>
            </View>
            <Text className="text-xs font-semibold text-gray-300">Single-Tap Snapshot</Text>
          </View>
        </SafeAreaView>

        {/* Viewfinder Center Reticle */}
        <View className="items-center justify-center flex-1 px-12 pointer-events-none">
          <View className="relative items-center justify-center border-2 w-72 h-72 border-green-500/50 rounded-3xl bg-white/5">
            <View className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-green-400 rounded-tl-3xl" />
            <View className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-green-400 rounded-tr-3xl" />
            <View className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-green-400 rounded-bl-3xl" />
            <View className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-green-400 rounded-br-3xl" />
            <Text className="px-4 mt-2 text-xs font-semibold text-center text-white/70">
              Position recyclable item within frame
            </Text>
          </View>
        </View>

        {/* Bottom Controls */}
        <SafeAreaView className="flex-row items-center justify-center px-6 pt-4 pb-8 bg-black/60">
          <TouchableOpacity
            onPress={handleSingleTapScan}
            disabled={isScanning}
            activeOpacity={0.8}
            className="items-center justify-center w-20 h-20 bg-white border-4 border-green-500 rounded-full shadow-2xl"
          >
            <View className="items-center justify-center w-16 h-16 bg-green-600 rounded-full">
              <Ionicons name="camera" size={32} color="white" />
            </View>
          </TouchableOpacity>
        </SafeAreaView>
      </CameraView>
    </View>
  );
=======
import Scan from "@/components/scan/scan";

export default function ScanScreen() {
  return <Scan />;
>>>>>>> origin/feature/mobile
}