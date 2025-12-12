import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  ScrollView,
  Modal,
  FlatList,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

export default function BookingProgress() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [bookings, setBookings] = useState<any[]>([]);
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [progressData, setProgressData] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");

const formatDateRaw = (isoString: string) => {
  try {
    if (!isoString) return "";
    return isoString.replace("T", " ").replace("Z", "");
  } catch {
    return isoString;
  }
};

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem("accessToken");
      if (!token) {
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

      if (!res.ok || !Array.isArray(json)) {
        setError("Failed to load bookings");
        setLoading(false);
        return;
      }

      const sorted = [...json].sort((a, b) => {
        const dateA = new Date(a.bookingDateTime).getTime();
        const dateB = new Date(b.bookingDateTime).getTime();
        return sortOrder === "newest" ? dateB - dateA : dateA - dateB;
      });

      setBookings(sorted);

      if (sorted.length > 0) {
        setSelectedBooking(sorted[0]);
        fetchProgress(sorted[0].id, sorted[0].details[0]?.id);
      }
    } catch (err) {
      console.error("Booking fetch error:", err);
      setError("Network error while fetching bookings.");
    } finally {
      setLoading(false);
    }
  };

  const fetchProgress = async (bookingId: string, detailId: string) => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem("accessToken");

      const res = await fetch(
        `https://wash-booking.onrender.com/api/v1/bookings/${bookingId}/details/${detailId}/progress`,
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
        setProgressData(json);
      } else {
        setProgressData(null);
      }
    } catch (err) {
      console.error("Progress fetch error:", err);
      setError("Network error while fetching progress.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [sortOrder]);

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#FCA311" />
        <Text style={{ color: "#666", marginTop: 10 }}>Loading...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.loader}>
        <Ionicons name="alert-circle-outline" size={60} color="#ccc" />
        <Text style={{ color: "#555", marginTop: 8 }}>{error}</Text>
      </View>
    );
  }

    // 🎨 Màu cho từng trạng thái booking
  const getStatusColor = (status: string) => {
    if (!status) return "#9E9E9E";
    switch (status.toLowerCase()) {
      case "scheduled":
        return "#2196F3"; // Xanh dương
      case "checkedin":
        return "#42A5F5"; // Xanh dương sáng
      case "serviceinprogress":
        return "#FFC107"; // Vàng cam
      case "qualitycheck":
        return "#00BCD4"; // Xanh ngọc
      case "readyforpickup":
        return "#8BC34A"; // Xanh lá nhạt
      case "issuereported":
        return "#E91E63"; // Hồng đậm
      case "completed":
        return "#4CAF50"; // Xanh lá đậm ✅
      case "cancelled":
        return "#F44336"; // Đỏ ❌
      default:
        return "#FCA311"; // Mặc định màu chủ đạo app
    }
  };

  const booking = selectedBooking;
  const detail = booking?.details?.[0];
  const progress = progressData;

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.push("/(tabs)/home")}>
          <Ionicons name="arrow-back" size={22} color="#FCA311" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Booking Progress</Text>
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        {/* Dropdown chọn booking */}
        <TouchableOpacity style={styles.dropdown} onPress={() => setShowModal(true)}>
          <Text style={styles.dropdownText}>
            {booking ? `#${booking.bookingCode}` : "Select Booking"}
          </Text>
          <Ionicons name="chevron-down" size={18} color="#555" />
        </TouchableOpacity>

        {/* Sort */}
        <View style={styles.sortContainer}>
          <Text style={styles.sortLabel}>Sort by:</Text>
          <TouchableOpacity
            style={[styles.sortButton, sortOrder === "newest" && styles.sortActive]}
            onPress={() => setSortOrder("newest")}
          >
            <Text
              style={[styles.sortText, sortOrder === "newest" && styles.sortTextActive]}
            >
              Newest
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.sortButton, sortOrder === "oldest" && styles.sortActive]}
            onPress={() => setSortOrder("oldest")}
          >
            <Text
              style={[styles.sortText, sortOrder === "oldest" && styles.sortTextActive]}
            >
              Oldest
            </Text>
          </TouchableOpacity>
        </View>

        {/* Booking Info */}
        {booking && (
          <>
            <Text style={styles.sectionTitle}>Customer</Text>
            <View style={styles.infoBox}>
              <Text style={styles.infoText}>👤 {booking.customerName}</Text>
              <Text style={styles.infoText}>📞 {booking.customerPhone}</Text>
            </View>

            <Text style={styles.sectionTitle}>Booking Info</Text>
            <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            🗓 Date: {formatDateRaw(booking.bookingDateTime)}
          </Text>

              <Text style={styles.infoText}>
                💰 Total: {booking.totalAmount.toLocaleString()}₫
              </Text>
              <Text style={styles.infoText}>📦 Status: {booking.status}</Text>
              <Text style={styles.infoText}>
                🧾 Payment: {booking.paymentStatus}
              </Text>
            </View>

            <Text style={styles.sectionTitle}>Service</Text>
            <View style={styles.infoBox}>
              <Text style={styles.infoText}>🔧 {detail?.serviceName || "N/A"}</Text>
              <Text style={styles.infoText}>
                🚗 {detail?.vehicleDescription || "No description"}
              </Text>
              <Text style={styles.infoText}>
                👨‍🔧 Assigned to: {detail?.assigneeName || "Unassigned"}
              </Text>
              <Text style={styles.infoText}>
                ⏱ Duration: {detail?.durationMinutes || 0} mins
              </Text>
            </View>

              <Text style={styles.sectionTitle}>Current Status</Text>
              <View
                style={[
                  styles.statusBox,
                  { backgroundColor: getStatusColor(selectedBooking?.status) },
                ]}
              >
                <Text style={styles.statusText}>
                  {selectedBooking?.status || "Unknown"}
                </Text>
              </View>

            <Text style={styles.sectionTitle}>Timeline</Text>
            {progress?.timeLine ? (
              <View style={styles.timelineBox}>
                <Text style={styles.timelineText}>
                  Status: {progress.timeLine.status}
                </Text>
                <Text style={styles.timelineText}>
                  Note: {progress.timeLine.note || "(none)"}
                </Text>
                <Text style={styles.timelineText}>
                  Time: {new Date(progress.timeLine.timestamp).toLocaleString()}
                </Text>
              </View>
            ) : (
              <Text style={{ color: "#555", marginTop: 6 }}>No timeline data</Text>
            )}
          </>
        )}
      </ScrollView>

      {/* Modal chọn booking */}
      <Modal visible={showModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Select Booking</Text>
            <FlatList
              data={bookings}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.bookingItem}
                  onPress={() => {
                    setShowModal(false);
                    setSelectedBooking(item);
                    fetchProgress(item.id, item.details[0]?.id);
                  }}
                >
                  <Text style={styles.bookingCode}>#{item.bookingCode}</Text>
                  <Text style={styles.bookingStatus}>{item.status}</Text>
                </TouchableOpacity>
              )}
            />
            <TouchableOpacity style={styles.closeButton} onPress={() => setShowModal(false)}>
              <Text style={styles.closeText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// 🧱 Styles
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
    position: "absolute",
    left: 0,
    right: 0,
    textAlign: "center",
  },
  backButton: { zIndex: 10, padding: 10 },
  loader: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff" },
  container: { padding: 20 },
  dropdown: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  dropdownText: { fontSize: 14, color: "#333" },
  sortContainer: { flexDirection: "row", alignItems: "center", marginBottom: 20 },
  sortLabel: { color: "#555", fontWeight: "600", marginRight: 10 },
  sortButton: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginHorizontal: 5,
  },
  sortActive: { backgroundColor: "#FCA311", borderColor: "#FCA311" },
  sortText: { color: "#333", fontWeight: "600" },
  sortTextActive: { color: "#fff" },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: "#FCA311", marginTop: 15 },
  infoBox: {
    backgroundColor: "#f9f9f9",
    padding: 12,
    borderRadius: 8,
    marginTop: 6,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  infoText: { fontSize: 15, color: "#333", marginBottom: 4 },
  statusBox: {
    backgroundColor: "#FCA311",
    padding: 12,
    borderRadius: 8,
    marginTop: 6,
  },
  statusText: { color: "#fff", fontWeight: "700", fontSize: 15, textAlign: "center" },
  timelineBox: {
    backgroundColor: "#f3f3f3",
    padding: 12,
    borderRadius: 8,
    marginTop: 6,
  },
  timelineText: { fontSize: 14, color: "#333", marginBottom: 4 },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalBox: {
    width: "85%",
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 16,
  },
  modalTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 10, textAlign: "center" },
  bookingItem: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "#eee" },
  bookingCode: { fontWeight: "600", color: "#000" },
  bookingStatus: { color: "#FCA311", fontWeight: "600" },
  closeButton: {
    marginTop: 15,
    backgroundColor: "#FCA311",
    borderRadius: 6,
    paddingVertical: 10,
  },
  closeText: { color: "#fff", textAlign: "center", fontWeight: "700" },
});
