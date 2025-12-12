import React, { useEffect } from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import { useRouter } from "expo-router";

export default function WelcomeScreen() {
  const router = useRouter();

  useEffect(() => {
    // Sau 2.5 giây tự động chuyển sang trang Home trong Tabs
    const timer = setTimeout(() => {
      router.replace("/(tabs)/home");
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <Image
        source={require("../assets/images/logo.png")}
        style={styles.logo}
      />
      <Text style={styles.title}>Wash-Hub</Text>
      <Text style={styles.subtitle}>“Your car deserves the best shine.”</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#ffffff",
  },
  logo: {
    width: 180,
    height: 180,
    resizeMode: "contain",
    marginBottom: 20,
  },
  title: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#007BFF", // xanh dương tươi kiểu sạch sẽ
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    fontStyle: "italic",
    color: "#555",
    textAlign: "center",
    paddingHorizontal: 30,
  },
});
