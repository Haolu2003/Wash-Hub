import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  ScrollView,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

export default function UserProfile() {
  const router = useRouter();
  const [userList, setUserList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [editData, setEditData] = useState({ fullName: "", phone: "", address: "" });

  // Fetch danh sách Customer
  const fetchUsers = async () => {
    try {
      const token = await AsyncStorage.getItem("accessToken");
      if (!token) return;

      const res = await fetch(
        "https://wash-booking.onrender.com/api/v1/userprofile?PageIndex=1&PageSize=100",
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await res.json();
      if (res.ok && data?.items) {
        const customers = data.items.filter((u) => u.role === "Customer");
        setUserList(customers);
      } else {
        setUserList([]);
      }
    } catch (err) {
      console.warn("⚠️ Fetch user list error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Khi click 1 user → mở modal
  const handleOpenUser = async (id) => {
    try {
      const token = await AsyncStorage.getItem("accessToken");
      if (!token) return;

      const res = await fetch(`https://wash-booking.onrender.com/api/v1/userprofile/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await res.json();
      if (res.ok) {
        setSelectedUser(data);
        setEditData({
          fullName: data.fullName || "",
          phone: data.phone || "",
          address: data.address || "",
        });
        setModalVisible(true);
      } else {
        Alert.alert("Error", "Unable to fetch user detail.");
      }
    } catch (err) {
      console.warn("⚠️ Fetch user detail error:", err);
    }
  };

  // Cập nhật thông tin
  const handleUpdate = async () => {
    try {
      const token = await AsyncStorage.getItem("accessToken");
      if (!token) return;

      const res = await fetch(
        `https://wash-booking.onrender.com/api/v1/userprofile/admin/${selectedUser.id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(editData),
        }
      );

      if (res.ok) {
        Alert.alert("✅ Success", "User information updated successfully!");
        setModalVisible(false);
        fetchUsers();
      } else {
        Alert.alert("❌ Error", "Failed to update user info.");
      }
    } catch (err) {
      console.warn("⚠️ Update user error:", err);
      Alert.alert("⚠️ Network Error", "Unable to update user info.");
    }
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity onPress={() => handleOpenUser(item.id)} style={styles.card}>
      <View style={styles.row}>
        <Ionicons name="person-circle-outline" size={32} color="#FCA311" />
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{item.fullName}</Text>
          <Text style={styles.email}>{item.email}</Text>
          <Text style={styles.phone}>{item.phone}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.replace("/admin/dashboardadmin")}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Customer List</Text>
        <View style={{ width: 22 }} />
      </View>

      {/* BODY */}
      {loading ? (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color="#FCA311" />
        </View>
      ) : userList.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No users found.</Text>
        </View>
      ) : (
        <FlatList
          data={userList}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 40 }}
        />
      )}

      {/* MODAL */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>User Information</Text>

            <ScrollView>
              <TextInput
                style={styles.input}
                value={editData.fullName}
                placeholder="Full Name"
                onChangeText={(t) => setEditData({ ...editData, fullName: t })}
              />
              <TextInput
                style={styles.input}
                value={editData.phone}
                placeholder="Phone"
                onChangeText={(t) => setEditData({ ...editData, phone: t })}
              />
              <TextInput
                style={styles.input}
                value={editData.address}
                placeholder="Address"
                onChangeText={(t) => setEditData({ ...editData, address: t })}
              />

              <View style={styles.modalButtons}>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                  <Text style={styles.btnText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.saveBtn} onPress={handleUpdate}>
                  <Text style={[styles.btnText, { color: "#fff" }]}>Change</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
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
    paddingTop: 50,
    paddingBottom: 14,
    paddingHorizontal: 16,
    elevation: 4,
  },
  headerTitle: { color: "#fff", fontSize: 18, fontWeight: "700" },
  loader: { flex: 1, justifyContent: "center", alignItems: "center" },
  empty: { flex: 1, justifyContent: "center", alignItems: "center" },
  emptyText: { fontSize: 16, color: "#888" },

  card: {
    backgroundColor: "#FFF8E1",
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 12,
    padding: 14,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 4,
    elevation: 3,
  },
  row: { flexDirection: "row", alignItems: "center" },
  name: { fontSize: 16, fontWeight: "700", color: "#333" },
  email: { fontSize: 14, color: "#666" },
  phone: { fontSize: 14, color: "#444" },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    width: "85%",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FCA311",
    marginBottom: 10,
    textAlign: "center",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 10,
    marginVertical: 6,
    fontSize: 14,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 15,
  },
  cancelBtn: {
    flex: 1,
    marginRight: 5,
    borderWidth: 1,
    borderColor: "#999",
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: "center",
  },
  saveBtn: {
    flex: 1,
    marginLeft: 5,
    backgroundColor: "#FCA311",
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: "center",
  },
  btnText: { fontSize: 15, fontWeight: "600" },
});
