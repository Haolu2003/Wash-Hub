import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons, MaterialIcons, FontAwesome5 } from "@expo/vector-icons";
import { useRouter } from "expo-router";

export default function BookingHistoryScreen() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const router = useRouter();

  // 🟢 Lấy danh sách tất cả booking
  const fetchBookings = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem("accessToken");
      if (!token) {
        Alert.alert("Session expired", "Please log in again.");
        router.replace("/login");
        return;
      }

      const res = await fetch("https://wash-booking.onrender.com/api/v1/me/bookings", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const text = await res.text();
      const json = text ? JSON.parse(text) : [];

      if (res.ok && Array.isArray(json)) {
        // 🟢 Sắp xếp đơn mới nhất lên đầu
        const sorted = [...json].sort((a, b) => {
          const dateA = new Date(a.bookingDateTime).getTime();
          const dateB = new Date(b.bookingDateTime).getTime();
          return dateB - dateA;
        });

        setBookings(sorted);
      } else {
        Alert.alert("No data", json?.message || "No bookings found.");
      }
    } catch (err) {
      console.error("Booking fetch error:", err);
      Alert.alert("Network error", "Cannot connect to server.");
    } finally {
      setLoading(false);
    }
  };

  // 🟠 Lấy chi tiết booking theo bookingCode
  const fetchBookingDetail = async (bookingCode: string) => {
    try {
      setDetailLoading(true);
      const token = await AsyncStorage.getItem("accessToken");
      const res = await fetch(
        `https://wash-booking.onrender.com/api/v1/booking/${bookingCode}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      const text = await res.text();
      const json = text ? JSON.parse(text) : null;

      if (res.ok && json) {
        setSelectedBooking(json);
        setModalVisible(true);
      } else {
        Alert.alert("Error", json?.message || "Cannot load booking detail");
      }
    } catch (error) {
      console.error("Detail fetch error:", error);
      Alert.alert("Network error", "Failed to connect to server.");
    } finally {
      setDetailLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#FCA311" />
      </View>
    );
  }

  if (!bookings.length) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="alert-circle-outline" size={60} color="#ccc" />
        <Text style={styles.emptyText}>You haven't made any bookings yet.</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      {/* 🟣 HEADER BAR */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push("/profile")}>
          <Ionicons name="arrow-back" size={25} color="#FCA311" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Wash History</Text>
      </View>

      {/* 🟢 DANH SÁCH */}
      <ScrollView style={styles.container}>
        {bookings.map((item, index) => (
          <View key={index} style={styles.card}>
            <View style={styles.statusRow}>
              <View
                style={[
                  styles.statusBadge,
                  item.status === "Completed"
                    ? { backgroundColor: "#D4EDDA" }
                    : item.status === "Canceled"
                    ? { backgroundColor: "#F8D7DA" }
                    : { backgroundColor: "#FFF3CD" },
                ]}
              >
                <Text
                  style={[
                    styles.statusText,
                    item.status === "Completed"
                      ? { color: "#155724" }
                      : item.status === "Canceled"
                      ? { color: "#721C24" }
                      : { color: "#856404" },
                  ]}
                >
                  {item.status}
                </Text>
              </View>

              <Text style={styles.bookingId}>ID: #{item.bookingCode}</Text>
            </View>

            <View style={styles.infoRow}>
              <Ionicons name="calendar" size={18} color="#333" />
              <Text style={styles.infoText}>
                {new Date(item.bookingDateTime).toLocaleString()}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <MaterialIcons name="build" size={18} color="#333" />
              <Text style={styles.infoText}>
                Service: {item.details?.[0]?.serviceName || "Unknown"}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.detailButton}
              onPress={() => fetchBookingDetail(item.bookingCode)}
            >
              <Ionicons name="eye-outline" size={16} color="#fff" />
              <Text style={styles.detailText}>View Detail</Text>
            </TouchableOpacity>
          </View>
        ))}

        <View style={{ height: 30 }} />
      </ScrollView>

      {/* 🟠 MODAL HIỂN THỊ CHI TIẾT */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {detailLoading ? (
              <ActivityIndicator size="large" color="#FCA311" />
            ) : selectedBooking ? (
              <>
                <Text style={styles.modalTitle}>Booking Details</Text>
                <Text style={styles.modalText}>
                  Booking Code: {selectedBooking.bookingCode}
                </Text>
                <Text style={styles.modalText}>
                  Customer: {selectedBooking.customerName}
                </Text>
                <Text style={styles.modalText}>
                  Date:{" "}
                  {new Date(selectedBooking.bookingDateTime).toLocaleString()}
                </Text>
                <Text style={styles.modalText}>
                  Status: {selectedBooking.status}
                </Text>
                <Text style={styles.modalText}>
                  Total: {selectedBooking.totalAmount}đ
                </Text>
                <Text style={styles.modalText}>
                  Note: {selectedBooking.note || "(none)"}
                </Text>

                <Text style={[styles.modalTitle, { marginTop: 10 }]}>
                  Service Details:
                </Text>
                {selectedBooking.details?.map((d: any, i: number) => (
                  <View key={i} style={styles.detailBox}>
                    <Text style={styles.modalText}>• {d.serviceName}</Text>
                    <Text style={styles.modalText}>Price: {d.price}đ</Text>
                    <Text style={styles.modalText}>
                      Duration: {d.durationMinutes} mins
                    </Text>
                    <Text style={styles.modalText}>
                      Staff: {d.assigneeName || "N/A"}
                    </Text>
                  </View>
                ))}

                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={styles.closeText}>Close</Text>
                </TouchableOpacity>
              </>
            ) : (
              <Text>No booking detail found.</Text>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

/* ========================= STYLES ========================= */
const styles = StyleSheet.create({
  header: {
    backgroundColor: "#000",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
headerTitle: {
  color: "#FCA311",
  fontSize: 16,
  fontWeight: "600",
  flex: 1,
  textAlign: "center",
  marginRight: 25, 
},
  container: { flex: 1, backgroundColor: "#f9f9f9", padding: 12 },
  loader: { flex: 1, justifyContent: "center", alignItems: "center" },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 15,
    marginVertical: 8,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 3,
    elevation: 3,
  },
  statusRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  statusBadge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 },
  statusText: { fontWeight: "700", fontSize: 13 },
  bookingId: { fontSize: 13, color: "#333", fontWeight: "600" },
  infoRow: { flexDirection: "row", alignItems: "center", marginTop: 4 },
  infoText: { marginLeft: 6, color: "#333", fontSize: 14 },
  detailButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FCA311",
    marginTop: 10,
    borderRadius: 6,
    paddingVertical: 8,
  },
  detailText: { color: "#fff", fontWeight: "600", marginLeft: 5 },
  emptyContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  emptyText: { fontSize: 16, color: "#888", marginTop: 10 },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#fff",
    width: "90%",
    borderRadius: 12,
    padding: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FCA311",
    marginBottom: 6,
  },
  modalText: { color: "#333", fontSize: 14, marginVertical: 2 },
  detailBox: {
    borderWidth: 1,
    borderColor: "#FCA311",
    borderRadius: 8,
    padding: 8,
    marginTop: 5,
  },
  closeButton: {
    backgroundColor: "#FCA311",
    marginTop: 15,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  closeText: { color: "#fff", fontWeight: "700" },
});
