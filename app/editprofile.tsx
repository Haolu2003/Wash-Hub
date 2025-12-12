import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

export default function EditProfile() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  // =====================
  // GET PROFILE
  // =====================
  const fetchProfile = async () => {
    try {
      const token = await AsyncStorage.getItem("accessToken");
      if (!token) {
        Alert.alert("⚠️ Session expired", "Please login again.");
        router.replace("/login");
        return;
      }

      const res = await fetch("https://wash-booking.onrender.com/api/v1/me/profile", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const raw = await res.text();
      let data = null;
      try {
        data = raw ? JSON.parse(raw) : null;
      } catch {
        data = null;
      }

      console.log("🔹 Profile API:", data);

      if (res.ok && data) {
        setProfile(data);
      } else {
        Alert.alert("❌ Failed to load profile", data?.message || "Error");
      }
    } catch (err) {
      console.error("Profile fetch error:", err);
      Alert.alert("Network error", "Cannot connect to server.");
    } finally {
      setLoading(false);
    }
  };

  // =====================
  // PUT PROFILE
  // =====================
  const handleSave = async () => {
    try {
      setSaving(true);
      const token = await AsyncStorage.getItem("accessToken");
      if (!token) {
        Alert.alert("⚠️ Missing token", "Please login again.");
        router.replace("/login");
        return;
      }

      const body = {
        fullName: profile.fullName,
        phone: profile.phone,
        address: profile.address,
      };

      console.log("📤 Sending PUT body:", body);

      const res = await fetch("https://wash-booking.onrender.com/api/v1/me/profile", {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const raw = await res.text();
      console.log("📦 PUT raw:", raw);
      let data = null;
      try {
        data = raw ? JSON.parse(raw) : null;
      } catch {
        data = null;
      }

      console.log("📊 PUT result:", data);

      if (res.ok) {
        Alert.alert("✅ Profile updated successfully!");
        router.back();
      } else {
        Alert.alert("❌ Failed", data?.message || `Server returned ${res.status}`);
      }
    } catch (err) {
      console.error("Profile update error:", err);
      Alert.alert("Network error", "Cannot connect to server.");
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#FCA311" />
      </View>
    );
  }

  return (
    <ImageBackground
      source={require("../assets/images/bg-pro.png")}
      style={styles.background}
      resizeMode="cover"
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.push("/profile")}>
              <Ionicons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Edit Profile</Text>
            <View style={{ width: 24 }} />
          </View>

          {/* Avatar */}
          <View style={styles.avatarContainer}>
            <Ionicons name="person-circle-outline" size={110} color="#fff" />
          </View>

          {/* Form */}
          <View style={styles.form}>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              style={styles.input}
              value={profile?.fullName || ""}
              onChangeText={(t) => setProfile({ ...profile, fullName: t })}
            />

            <Text style={styles.label}>Phone</Text>
            <TextInput
              style={styles.input}
              keyboardType="phone-pad"
              value={profile?.phone || ""}
              onChangeText={(t) => setProfile({ ...profile, phone: t })}
            />

            <Text style={styles.label}>Address</Text>
            <TextInput
              style={styles.input}
              value={profile?.address || ""}
              onChangeText={(t) => setProfile({ ...profile, address: t })}
            />

            <TouchableOpacity
              style={[styles.button, saving && { opacity: 0.7 }]}
              onPress={handleSave}
              disabled={saving}
            >
              <Ionicons name="checkmark-circle-outline" size={22} color="#fff" />
              <Text style={styles.buttonText}>
                {saving ? "Saving..." : "Change"}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}

// =====================
// STYLES
// =====================
const styles = StyleSheet.create({
  background: {
    flex: 1,
    justifyContent: "flex-start",
    backgroundColor: "#FF8C00",
  },
  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  container: {
    paddingTop: 80,
    paddingHorizontal: 24,
    alignItems: "center",
  },
  header: {
    position: "absolute",
    top: 50,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  headerTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },
  avatarContainer: {
    alignItems: "center",
    marginBottom: 20,
  },
  form: {
    backgroundColor: "#fff",
    width: "100%",
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 5,
    elevation: 3,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginTop: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    color: "#000",
    marginTop: 5,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FCA311",
    marginTop: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
    marginLeft: 6,
  },
});
