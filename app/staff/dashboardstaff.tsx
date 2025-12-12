import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  TouchableWithoutFeedback,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInDown, FadeOutUp } from "react-native-reanimated";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function DashboardStaff() {
  const router = useRouter();
  const [menuVisible, setMenuVisible] = useState(false);
  const [profile, setProfile] = useState<any>(null);

  // 🟩 Các mục trong dashboard
  const menuItems = [
    {
      title: "User Booking",
      icon: "phone-portrait-outline", // 📱
      route: "/staff/userbooking",
    },
    {
      title: "Your Task",
      icon: "clipboard-outline", // 📋
      route: "/staff/stafftaskscreen",
    },
  ];

  // 🟢 Lấy thông tin profile staff
  const fetchProfile = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem("accessToken");
      if (!token) return;
      const res = await fetch("https://wash-booking.onrender.com/api/v1/me/profile", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) setProfile(data);
    } catch (err) {
      console.warn("⚠️ Lỗi tải profile:", err);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  // 🔴 Đăng xuất
  const handleLogout = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem("accessToken");
      const refreshToken = await AsyncStorage.getItem("refreshToken");

      if (!token || !refreshToken) {
        router.replace("/login");
        return;
      }

      await fetch("https://wash-booking.onrender.com/api/v1/auth/logout", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ refreshToken }),
      });

      await AsyncStorage.clear();
      Alert.alert("✅ Logged out successfully");
      router.replace("/login");
    } catch (err) {
      Alert.alert("⚠️ Network error", "Unable to logout. Please try again.");
    }
  }, [router]);

  return (
    <View style={styles.container}>
      {/* 🟧 HEADER */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Staff Dashboard</Text>
        <TouchableOpacity onPress={() => setMenuVisible(!menuVisible)}>
          <Ionicons name="person-circle" size={42} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* 🩶 Dropdown menu */}
      {menuVisible && (
        <TouchableWithoutFeedback onPress={() => setMenuVisible(false)}>
          <View style={styles.overlay}>
            <Animated.View
              entering={FadeInDown}
              exiting={FadeOutUp}
              style={styles.dropdown}
            >
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => {
                  setMenuVisible(false);
                  router.push("/staff/staffprofile");
                }}
              >
                <Text style={styles.menuText}>Your Profile</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
                <Text style={[styles.menuText, { color: "#D9534F" }]}>
                  Log out
                </Text>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </TouchableWithoutFeedback>
      )}

      {/* 🟩 DANH SÁCH MENU */}
      <ScrollView contentContainerStyle={styles.menuContainer}>
        {menuItems.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.card}
            onPress={() => router.push(item.route)}
          >
            <Ionicons name={item.icon as any} size={48} color="#FCA311" />
            <Text style={styles.cardText}>{item.title}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* 🟦 FOOTER */}
      <View style={styles.footer}>
        <Text style={styles.welcomeText}>
          Welcome back, {profile?.fullName || "Staff"}!
        </Text>
      </View>
    </View>
  );
}

/* 🎨 STYLES */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f9fa" },
  header: {
    backgroundColor: "#FCA311",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 20,
    paddingHorizontal: 16,
    elevation: 4,
  },
  headerTitle: { fontSize: 22, fontWeight: "bold", color: "#fff" },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 100,
  },
  dropdown: {
    position: "absolute",
    right: 16,
    top: 90,
    width: 160,
    backgroundColor: "#fff",
    borderRadius: 12,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 5,
    elevation: 6,
  },
  menuItem: { paddingVertical: 10, paddingHorizontal: 14 },
  menuText: { fontSize: 15, fontWeight: "600", color: "#000" },
  menuContainer: {
    padding: 20,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  card: {
    width: "47%",
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingVertical: 25,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 3,
  },
  cardText: { fontWeight: "600", color: "#333", fontSize: 15, marginTop: 10 },
  footer: {
    alignItems: "center",
    paddingVertical: 10,
    borderTopWidth: 1,
    borderColor: "#ddd",
  },
  welcomeText: { color: "#555", fontSize: 14 },
});
