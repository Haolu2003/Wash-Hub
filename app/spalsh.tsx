import React, { useEffect } from "react";
import { View, Text, Image, StyleSheet, ActivityIndicator, ImageBackground } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";

export default function SplashScreen() {
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = await AsyncStorage.getItem("accessToken");
        const profile = await AsyncStorage.getItem("userProfile");
        const user = profile ? JSON.parse(profile) : null;

        if (token && user?.role) {
          const role = user.role?.toUpperCase();

          let targetRoute = "/(tabs)/home";
          if (role === "ADMIN") targetRoute = "/admin/dashboard";
          else if (role === "STAFF") targetRoute = "/staff/dashboard";

          // Thêm delay nhẹ cho hiệu ứng splash
          setTimeout(() => {
            router.replace(targetRoute as any);
          }, 1200);
        } else {
          // Nếu chưa login
          setTimeout(() => {
            router.replace("/login");
          }, 1200);
        }
      } catch (err) {
        console.error("Splash auth error:", err);
        setTimeout(() => {
          router.replace("/login");
        }, 1200);
      }
    };

    checkAuth();
  }, []);

  return (
    <ImageBackground
      source={require("../assets/images/background-lg.png")}
      style={styles.container}
      resizeMode="cover"
    >
      <View style={styles.centerBox}>
        <Image
          source={require("../assets/images/logo-lg.png")}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.text}>WashHub</Text>
        <ActivityIndicator size="large" color="#FCA311" style={{ marginTop: 20 }} />
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center" },
  centerBox: { alignItems: "center" },
  logo: { width: 150, height: 150 },
  text: { color: "#fff", fontSize: 26, fontWeight: "bold", marginTop: 10 },
});
