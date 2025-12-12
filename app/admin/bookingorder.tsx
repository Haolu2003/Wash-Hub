import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  Modal,
  Pressable,
  Alert,
  TextInput,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";

export default function BookingOrder() {
  const router = useRouter();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);

  // Form fields for PUT
  const [serviceName, setServiceName] = useState("");
  const [vehicleDescription, setVehicleDescription] = useState("");
  const [assigneeName, setAssigneeName] = useState("");

  // 🔹 Fetch list bookings
  const fetchBookings = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem("accessToken");
      const res = await fetch(
        "https://wash-booking.onrender.com/api/v1/booking?PageIndex=1&PageSize=50",
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = await res.json();
      const list = Array.isArray(data)
        ? data
        : Array.isArray(data.items)
        ? data.items
        : [];
      setBookings(list);
    } catch (err) {
      console.log("❌ Fetch bookings error:", err);
      Alert.alert("Error", "Cannot load bookings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  // 🔹 Delete booking
  const handleDelete = async (id: string) => {
    Alert.alert("Confirm Delete", "Are you sure you want to delete this booking?", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            const token = await AsyncStorage.getItem("accessToken");
            await fetch(`https://wash-booking.onrender.com/api/v1/booking/${id}`, {
              method: "DELETE",
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
            });
            Alert.alert("✅ Deleted successfully");
            fetchBookings(); // reload
          } catch (err) {
            Alert.alert("⚠️ Delete failed", String(err));
          }
        },
      },
    ]);
  };

  // 🔹 View detail
  const handleViewDetail = async (id: string) => {
    try {
      const token = await AsyncStorage.getItem("accessToken");
      const res = await fetch(
        `https://wash-booking.onrender.com/api/v1/booking/${id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data = await res.json();
      setSelectedBooking(data);
      setServiceName(data?.details?.[0]?.serviceName || "");
      setVehicleDescription(data?.details?.[0]?.vehicleDescription || "");
      setAssigneeName(data?.details?.[0]?.assigneeName || "");
      setModalVisible(true);
    } catch (err) {
      Alert.alert("⚠️ Failed to fetch detail");
    }
  };

  // 🔹 Save updated data (PUT)
  const handleSave = async () => {
    if (!selectedBooking) return;
    try {
      const token = await AsyncStorage.getItem("accessToken");
      const body = {
        bookingDateTime: selectedBooking.bookingDateTime,
        items: [
          {
            id: selectedBooking.details?.[0]?.id,
            serviceId: selectedBooking.details?.[0]?.serviceId,
            vehicleDescription,
          },
        ],
        note: "Updated by admin",
      };

      await fetch(
        `https://wash-booking.onrender.com/api/v1/booking/${selectedBooking.id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        }
      );

      Alert.alert("✅ Updated successfully");
      setModalVisible(false);
      fetchBookings();
    } catch (err) {
      Alert.alert("⚠️ Update failed", String(err));
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.rowBetween}>
        <Text style={styles.code}>{item.bookingCode}</Text>
        <TouchableOpacity onPress={() => handleDelete(item.id)}>
          <Ionicons name="trash-outline" size={20} color="red" />
        </TouchableOpacity>
      </View>

      <Text style={styles.name}>Customer: {item.customerName}</Text>
      <Text style={styles.phone}>Phone: {item.customerPhone}</Text>
      <Text style={styles.info}>Date: {new Date(item.bookingDateTime).toLocaleString()}</Text>
      <Text style={styles.info}>Total: {item.totalAmount}đ</Text>
      <Text style={styles.status}>Status: {item.status}</Text>

      <TouchableOpacity
        style={styles.viewBtn}
        onPress={() => handleViewDetail(item.id)}
      >
        <Text style={styles.viewText}>View Detail</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Booking Order</Text>
        <View style={{ width: 22 }} />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#FCA311" />
        </View>
      ) : (
        <FlatList
          data={bookings}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 16 }}
        />
      )}

      {/* Modal detail */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Booking Detail</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={22} color="#000" />
              </TouchableOpacity>
            </View>

            {selectedBooking ? (
              <ScrollView>
                <Text style={styles.label}>Service Name</Text>
                <TextInput
                  style={styles.input}
                  value={serviceName}
                  onChangeText={setServiceName}
                  editable={false} // chỉ xem
                />

                <Text style={styles.label}>Vehicle Description</Text>
                <TextInput
                  style={styles.input}
                  value={vehicleDescription}
                  onChangeText={setVehicleDescription}
                />

                <Text style={styles.label}>Assignee (Staff)</Text>
                <TextInput
                  style={styles.input}
                  value={assigneeName}
                  editable={false}
                />

                <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                  <Text style={styles.saveText}>Save Changes</Text>
                </TouchableOpacity>
              </ScrollView>
            ) : (
              <View style={styles.center}>
                <ActivityIndicator size="large" color="#FCA311" />
              </View>
            )}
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
    paddingTop: 50,
    paddingBottom: 14,
    paddingHorizontal: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: { color: "#fff", fontSize: 18, fontWeight: "700" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },

  card: {
    backgroundColor: "#f0f0f0ff",
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
    elevation: 3,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  code: { fontWeight: "bold", fontSize: 14, color: "#333" },
  name: { fontSize: 14, color: "#444", marginTop: 4 },
  phone: { fontSize: 13, color: "#555" },
  info: { fontSize: 13, color: "#666" },
  status: { fontSize: 13, color: "#FCA311", marginTop: 4 },
  viewBtn: {
    backgroundColor: "#FCA311",
    borderRadius: 8,
    paddingVertical: 6,
    alignItems: "center",
    marginTop: 8,
  },
  viewText: { color: "#fff", fontWeight: "600" },

  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  modal: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
    elevation: 6,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  modalTitle: { fontSize: 18, fontWeight: "700", color: "#000" },
  label: { marginTop: 12, fontWeight: "600", color: "#000" },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 8,
    marginTop: 4,
  },
  saveBtn: {
    backgroundColor: "#FCA311",
    padding: 10,
    borderRadius: 10,
    marginTop: 20,
    alignItems: "center",
  },
  saveText: { color: "#fff", fontWeight: "700" },
});
