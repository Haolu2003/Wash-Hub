import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  ScrollView,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

export default function AdminProfile() {
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchProfile = async () => {
    try {
      const token = await AsyncStorage.getItem("accessToken");
      const res = await fetch("https://wash-booking.onrender.com/api/v1/me/profile", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) setProfile(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const token = await AsyncStorage.getItem("accessToken");
      const res = await fetch("https://wash-booking.onrender.com/api/v1/me/profile", {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(profile),
      });
      if (res.ok) {
        Alert.alert("✅ Updated", "Profile updated successfully!");
      } else {
        const msg = await res.text();
        Alert.alert("❌ Failed", msg || "Error updating profile.");
      }
    } catch (err) {
      console.error("PUT error:", err);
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
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.replace("/admin/dashboardadmin")}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Your Profile</Text>
        <View style={{ width: 20 }} />
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>Full Name</Text>
        <TextInput
          style={styles.input}
          value={profile?.fullName}
          onChangeText={(v) => setProfile({ ...profile, fullName: v })}
        />

        <Text style={styles.label}>Phone</Text>
        <TextInput
          style={styles.input}
          value={profile?.phone}
          onChangeText={(v) => setProfile({ ...profile, phone: v })}
        />

        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          editable={false}
          value={profile?.email}
        />

        <Text style={styles.label}>Address</Text>
        <TextInput
          style={styles.input}
          value={profile?.address}
          onChangeText={(v) => setProfile({ ...profile, address: v })}
        />

        <TouchableOpacity
          style={styles.saveBtn}
          onPress={handleSave}
          disabled={saving}
        >
          <Text style={styles.saveText}>
            {saving ? "Saving..." : "Change"}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  loader: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: {
    backgroundColor: "#14213D",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 50,
    paddingBottom: 14,
    paddingHorizontal: 16,
  },
  headerTitle: { color: "#fff", fontSize: 18, fontWeight: "700" },
  form: { padding: 20 },
  label: { fontSize: 14, fontWeight: "600", color: "#333", marginTop: 10 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginTop: 4,
    color: "#000",
  },
  saveBtn: {
    backgroundColor: "#FCA311",
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: 10,
    marginTop: 25,
  },
  saveText: { color: "#fff", fontWeight: "700", fontSize: 16 },
});
