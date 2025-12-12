import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

export default function StaffProfile() {
  const router = useRouter();
  const [profile, setProfile] = useState({
    fullName: "",
    phone: "",
    address: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // 🟢 Lấy thông tin hồ sơ staff
  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem("accessToken");
      if (!token) {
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

      const data = await res.json();
      if (res.ok) {
        setProfile({
          fullName: data.fullName || "",
          phone: data.phone || "",
          address: data.address || "",
        });
      } else {
        Alert.alert("Error", "Failed to load profile.");
      }
    } catch (err) {
      Alert.alert("Network Error", "Cannot connect to server.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  // 🟠 Cập nhật thông tin hồ sơ
  const handleSave = async () => {
    try {
      if (!profile.fullName.trim() || !profile.phone.trim()) {
        Alert.alert("Validation", "Full name and phone cannot be empty.");
        return;
      }

      setSaving(true);
      const token = await AsyncStorage.getItem("accessToken");
      if (!token) {
        router.replace("/login");
        return;
      }

      const res = await fetch("https://wash-booking.onrender.com/api/v1/me/profile", {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(profile),
      });

      if (res.ok) {
        Alert.alert("✅ Success", "Profile updated successfully!");
        await fetchProfile(); // 🔁 Reload lại thông tin mới
      } else {
        const errMsg = await res.text();
        Alert.alert("❌ Failed", errMsg || "Could not update profile.");
      }
    } catch (err) {
      Alert.alert("⚠️ Network Error", "Please try again later.");
    } finally {
      setSaving(false);
    }
  };

  // 🕐 Loading screen
  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#FCA311" />
        <Text style={{ color: "#666", marginTop: 10 }}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* 🟧 Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#FCA311" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Your Profile</Text>
      </View>

      {/* 🟩 Form chỉnh sửa */}
      <ScrollView contentContainerStyle={styles.formContainer}>
        <Text style={styles.label}>Full Name</Text>
        <TextInput
          style={styles.input}
          value={profile.fullName}
          onChangeText={(text) => setProfile({ ...profile, fullName: text })}
          placeholder="Enter full name"
          placeholderTextColor="#999"
        />

        <Text style={styles.label}>Phone</Text>
        <TextInput
          style={styles.input}
          value={profile.phone}
          onChangeText={(text) => setProfile({ ...profile, phone: text })}
          keyboardType="phone-pad"
          placeholder="Enter phone number"
          placeholderTextColor="#999"
        />

        <Text style={styles.label}>Address</Text>
        <TextInput
          style={[styles.input, { height: 90, textAlignVertical: "top" }]}
          value={profile.address}
          onChangeText={(text) => setProfile({ ...profile, address: text })}
          placeholder="Enter address"
          placeholderTextColor="#999"
          multiline
        />

        <TouchableOpacity
          style={[styles.saveButton, saving && { opacity: 0.7 }]}
          onPress={handleSave}
          disabled={saving}
        >
          <Text style={styles.saveText}>
            {saving ? "Saving..." : "Save Changes"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

/* ===================== STYLES ===================== */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: {
    backgroundColor: "#000",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  headerTitle: {
    color: "#FCA311",
    fontSize: 18,
    fontWeight: "700",
    flex: 1,
    textAlign: "center",
    marginRight: 25,
  },
  formContainer: {
    padding: 20,
    paddingBottom: 60,
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
    color: "#333",
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    fontSize: 14,
    color: "#000",
  },
  saveButton: {
    backgroundColor: "#FCA311",
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 4,
    elevation: 3,
  },
  saveText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  loader: { flex: 1, justifyContent: "center", alignItems: "center" },
});
