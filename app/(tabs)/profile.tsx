import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ImageBackground,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function ProfileScreen() {
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // ======================
  // FETCH PROFILE
  // ======================
  const fetchProfile = async () => {
    try {
      const token = await AsyncStorage.getItem("accessToken");
      if (!token) {
        Alert.alert("⚠️ Not logged in", "Please log in to view your profile.");
        router.replace("/login");
        return;
      }

      const res = await fetch(
        "https://wash-booking.onrender.com/api/v1/me/profile",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await res.json();
      console.log("🔹 Profile API:", data);

      if (res.ok) {
        setProfile(data);
      } else {
        Alert.alert("❌ Failed to load profile", data?.message || "Error");
      }
    } catch (error) {
      console.error("⚠️ Profile error:", error);
      Alert.alert("Network Error", "Cannot connect to server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // ======================
  // HANDLE LOGOUT
  // ======================
  const handleLogout = async () => {
    try {
      const refreshToken = await AsyncStorage.getItem("refreshToken");
      if (!refreshToken) {
        Alert.alert("Already logged out");
        router.replace("/login");
        return;
      }

      const res = await fetch(
        "https://wash-booking.onrender.com/api/v1/auth/logout",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ refreshToken }),
        }
      );

      const data = await res.json();
      console.log("🔸 Logout API:", data);

      if (res.ok) {
        await AsyncStorage.removeItem("accessToken");
        await AsyncStorage.removeItem("refreshToken");
        Alert.alert("✅ Logged out successfully");
        router.replace("/login");
      } else {
        Alert.alert("⚠️ Logout failed", data?.message || "Unknown error");
      }
    } catch (error) {
      console.error("⚠️ Logout error:", error);
      Alert.alert("Network Error", "Cannot connect to server.");
    }
  };

  // ======================
  // RENDER UI
  // ======================
  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#FF8C00" />
      </View>
    );
  }

  return (
    <ImageBackground
      source={require("../../assets/images/bg-pro.png")}
      style={styles.background}
      resizeMode="cover"
    >
      <View style={styles.container}>
        {/* Avatar */}
        <View style={styles.avatarContainer}>
          <Ionicons name="person-circle-outline" size={110} color="#ffffffff" />
          <Text style={styles.nameText}>{profile?.fullName || "User"}</Text>
        </View>

        {/* Options */}
        <View style={styles.optionBox}>
          <TouchableOpacity style={styles.optionItem} onPress={() => router.push("/editprofile")}>
            <View style={styles.optionLeft}>
              <Ionicons name="create-outline" size={24} color="#000" />
              <Text style={styles.optionText}>Edit Profile</Text>
            </View>
            <Ionicons name="chevron-forward" size={22} color="#000" />
          </TouchableOpacity>

        <TouchableOpacity
          style={styles.optionItem}
          onPress={() => router.push("/bookinghistory")} // ✅ thêm điều hướng
        >
          <View style={styles.optionLeft}>
            <Ionicons name="cart-outline" size={24} color="#000" />
            <Text style={styles.optionText}>Booking History</Text>
          </View>
          <Ionicons name="chevron-forward" size={22} color="#000" />
        </TouchableOpacity>

          <TouchableOpacity style={styles.optionItem} onPress={handleLogout}>
            <View style={styles.optionLeft}>
              <Ionicons name="log-out-outline" size={24} color="#000" />
              <Text style={[styles.optionText, { color: "#D9534F" }]}>
                Log out
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={22} color="#D9534F" />
          </TouchableOpacity>
        </View>
      </View>
    </ImageBackground>
  );
}

// ======================
// STYLES
// ======================
const styles = StyleSheet.create({
  background: {
    flex: 1,
    justifyContent: "flex-start",
    alignItems: "center",
    backgroundColor: "#FF8C00",
  },
  container: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    paddingTop: 90,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  avatarContainer: {
    alignItems: "center",
    marginBottom: 30,
  },
  nameText: {
    fontSize: 20,
    fontWeight: "600",
    color: "#000",
    marginTop: 8,
  },
  optionBox: {
    backgroundColor: "#fff",
    width: "100%",
    height: "80%",
    borderRadius: 40,
    paddingVertical: 10,
    paddingHorizontal: 15,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 6,
    elevation: 4,
  },
  optionItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderColor: "#eee",
  },
  optionLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  optionText: {
    fontSize: 16,
    fontWeight: "500",
    color: "#000",
  },
});
