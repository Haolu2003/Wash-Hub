import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  TouchableWithoutFeedback,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import Animated, {
  FadeInDown,
  FadeOutUp,
} from "react-native-reanimated";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function DashboardAdmin() {
  const router = useRouter();
  const [menuVisible, setMenuVisible] = useState(false);

  // Lấy tên admin nếu cần trong tương lai
  useEffect(() => {
    (async () => {
      try {
        const token = await AsyncStorage.getItem("accessToken");
        if (!token) return;
        await fetch("https://wash-booking.onrender.com/api/v1/me/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch (err) {
        console.warn("⚠️ Fetch admin profile error:", err);
      }
    })();
  }, []);

  const handleLogout = async () => {
    try {
      const token = await AsyncStorage.getItem("accessToken");
      const refreshToken = await AsyncStorage.getItem("refreshToken");

      if (!token || !refreshToken) {
        router.replace("/login");
        return;
      }

      const res = await fetch(
        "https://wash-booking.onrender.com/api/v1/auth/logout",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ refreshToken }),
        }
      );

      await AsyncStorage.clear();
      Alert.alert("✅ Logged out successfully");
      router.replace("/login");
    } catch {
      Alert.alert("⚠️ Network error", "Unable to logout.");
    }
  };

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Admin Dashboard</Text>

        <TouchableOpacity onPress={() => setMenuVisible(!menuVisible)}>
          <Image
            source={require("../../assets/images/avatar.png")}
            style={styles.avatar}
          />
        </TouchableOpacity>
      </View>

      {/* OVERLAY khi mở menu */}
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
                  router.push("/admin/adminprofile");
                }}
              >
                <Text style={styles.menuText}>Your Profile</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.menuItem}
                onPress={handleLogout}
              >
                <Text style={[styles.menuText, { color: "#D9534F" }]}>
                  Log out
                </Text>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </TouchableWithoutFeedback>
      )}

      {/* MAIN CONTENT */}
      <View style={styles.menuGrid}>
        {/* CUSTOMER */}
        <TouchableOpacity
          style={styles.menuBox}
          onPress={() => router.push("/admin/userprofile")}
        >
          <Ionicons name="people-outline" size={50} color="#FCA311" />
          <Text style={styles.menuLabel}>User Profile</Text>
        </TouchableOpacity>

        {/* STAFF */}
        <TouchableOpacity
          style={styles.menuBox}
          onPress={() => router.push("/admin/staffprofile")}
        >
          <Ionicons name="person-outline" size={50} color="#FCA311" />
          <Text style={styles.menuLabel}>Staff</Text>
        </TouchableOpacity>

        {/* BOOKING ORDER */}
        <TouchableOpacity
          style={styles.menuBox}
          onPress={() => router.push("/admin/bookingorder")}
        >
          <Ionicons name="file-tray-full-outline" size={50} color="#FCA311" />
          <Text style={styles.menuLabel}>Booking Order</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuBox}
          onPress={() => router.push("/admin/stafftask")}
        >
          <Ionicons name="accessibility-outline" size={50} color="#FCA311" />
          <Text style={styles.menuLabel}>Staff's Task</Text>
        </TouchableOpacity>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },

  header: {
    backgroundColor: "#FCA311",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 14,
    elevation: 4,
  },

  headerTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
  },

  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 2,
    borderColor: "#000000ff",
  },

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
    top: 95,
    width: 160,
    backgroundColor: "#fdfdfdff",
    borderRadius: 12,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 5,
    elevation: 6,
    overflow: "hidden",
  },

  menuItem: {
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  menuText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#000",
  },

  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  menuGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
  },

  menuBox: {
    width: 150,
    height: 150,
    backgroundColor: "#ecececff",
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    margin: 10,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 4,
    elevation: 3,
  },
  menuLabel: {
    marginTop: 8,
    fontSize: 15,
    fontWeight: "600",
    color: "#333",
  },
});
