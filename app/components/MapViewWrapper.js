import React from "react";
import { Platform, View } from "react-native";
import { WebView } from "react-native-webview";
import { GoogleMap, MarkerF, useJsApiLoader } from "@react-google-maps/api";

export default function MapViewWrapper({ initialRegion }) {
  const isWeb = Platform.OS === "web";

  // ❗ CHẶN SSR (Expo Router)
  const isSSR = typeof window === "undefined";

  // ❗ Hook phải nằm ở TOP LEVEL — không được bỏ vào if
  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: "AIzaSyDKc1ZycpFb07zgtohRC9MOVrC62V7it6M",
  });

  // Nếu SSR → không render gì
  if (isSSR) {
    return <View style={{ flex: 1, backgroundColor: "#000" }} />;
  }

  // -------- WEB (Google Maps API) --------
  if (isWeb) {
    if (!isLoaded) {
      return <View style={{ flex: 1, backgroundColor: "#111" }} />;
    }

    return (
      <GoogleMap
        center={{
          lat: initialRegion.latitude,
          lng: initialRegion.longitude,
        }}
        zoom={16}
        mapContainerStyle={{ width: "100%", height: "100%" }}
      >
        <MarkerF
          position={{
            lat: initialRegion.latitude,
            lng: initialRegion.longitude,
          }}
        />
      </GoogleMap>
    );
  }

  // -------- MOBILE (WebView) --------
  const mapUrl = `https://www.google.com/maps?q=${initialRegion.latitude},${initialRegion.longitude}&z=16&output=embed`;

  return (
    <WebView
      source={{ uri: mapUrl }}
      style={{ flex: 1 }}
      javaScriptEnabled
      domStorageEnabled
    />
  );
}
