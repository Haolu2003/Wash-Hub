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

/* ================= UTIL ================= */

const formatDate = (iso: string) => {
  if (!iso) return "";
  return iso.replace("T", " ").replace("Z", "");
};

const getStatusColor = (status?: string) => {
  if (!status) return "#9E9E9E";
  switch (status.toLowerCase()) {
    case "scheduled":
      return "#2196F3";
    case "checkedin":
      return "#42A5F5";
    case "serviceinprogress":
      return "#FFC107";
    case "qualitycheck":
      return "#00BCD4";
    case "readyforpickup":
      return "#8BC34A";
    case "issuereported":
      return "#E91E63";
    case "completed":
      return "#4CAF50";
    case "cancelled":
      return "#F44336";
    default:
      return "#FCA311";
  }
};

/* ================= COMPONENT ================= */

export default function BookingProgress() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [bookings, setBookings] = useState<any[]>([]);
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");

  /* ================= FETCH BOOKINGS ================= */

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem("accessToken");
      if (!token) {
        router.replace("/login");
        return;
      }

      const res = await fetch(
        "https://wash-booking.onrender.com/api/v1/me/bookings",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const json = await res.json();
      if (!res.ok || !Array.isArray(json)) {
        setError("Failed to load bookings");
        return;
      }

      const sorted = [...json].sort((a, b) => {
        const dateA = new Date(a.createdAt).getTime();
        const dateB = new Date(b.createdAt).getTime();
        return sortOrder === "newest" ? dateB - dateA : dateA - dateB;
      });

      setBookings(sorted);
      setSelectedBooking(sorted[0] || null);
    } catch (e) {
      setError("Network error while fetching bookings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [sortOrder]);

  /* ================= UI STATES ================= */

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#FCA311" />
        <Text style={{ marginTop: 10 }}>Loading...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.loader}>
        <Ionicons name="alert-circle-outline" size={50} color="#ccc" />
        <Text style={{ marginTop: 8 }}>{error}</Text>
      </View>
    );
  }

  const booking = selectedBooking;
  const detail = booking?.details?.[0];

  /* ================= RENDER ================= */

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push("/(tabs)/home")}>
          <Ionicons name="arrow-back" size={25} color="#FCA311" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Booking Progress</Text>
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        {/* BOOKING SELECT */}
        <TouchableOpacity style={styles.dropdown} onPress={() => setShowModal(true)}>
          <Text>{booking ? `#${booking.bookingCode}` : "Select booking"}</Text>
          <Ionicons name="chevron-down" size={18} />
        </TouchableOpacity>

        {/* SORT */}
        <View style={styles.sortRow}>
          {["newest", "oldest"].map((o) => (
            <TouchableOpacity
              key={o}
              onPress={() => setSortOrder(o as any)}
              style={[
                styles.sortBtn,
                sortOrder === o && styles.sortActive,
              ]}
            >
              <Text style={{ color: sortOrder === o ? "#fff" : "#333" }}>
                {o}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* CUSTOMER */}
        <Text style={styles.section}>Customer</Text>
        <View style={styles.box}>
          <Text>👤 {booking?.customerName}</Text>
          <Text>📞 {booking?.customerPhone}</Text>
        </View>

        {/* BOOKING INFO */}
        <Text style={styles.section}>Booking Info</Text>
        <View style={styles.box}>
          <Text>🧾 Code: {booking?.bookingCode}</Text>
          <Text>📅 Date: {formatDate(booking?.bookingDateTime)}</Text>
          <Text>💰 Total: {booking?.totalAmount?.toLocaleString()}₫</Text>
          <Text>📝 Note: {booking?.note || "(none)"}</Text>
        </View>

        {/* SERVICE */}
        <Text style={styles.section}>Service</Text>
        <View style={styles.box}>
          <Text>🔧 {detail?.serviceName}</Text>
          <Text>🚗 {detail?.vehicleDescription}</Text>
          <Text>👨‍🔧 {detail?.assigneeName || "Unassigned"}</Text>
          <Text>⏱ {detail?.durationMinutes || 0} mins</Text>
        </View>

        {/* STATUS */}
        <Text style={styles.section}>Current Status</Text>
        <View
          style={[
            styles.statusBox,
            { backgroundColor: getStatusColor(detail?.status) },
          ]}
        >
          <Text style={styles.statusText}>{detail?.status}</Text>
        </View>
      </ScrollView>

      {/* MODAL */}
      <Modal visible={showModal} transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Select Booking</Text>
            <FlatList
              data={bookings}
              keyExtractor={(i) => i.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.bookingItem}
                  onPress={() => {
                    setSelectedBooking(item);
                    setShowModal(false);
                  }}
                >
                  <Text>#{item.bookingCode}</Text>
                  <Text style={{ color: "#FCA311" }}>{item.status}</Text>
                </TouchableOpacity>
              )}
            />
            <TouchableOpacity
              style={styles.closeBtn}
              onPress={() => setShowModal(false)}
            >
              <Text style={{ color: "#fff" }}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  header: {
    backgroundColor: "#000",
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
  },
  headerTitle: {
    color: "#FCA311",
    fontWeight: "700",
    position: "absolute",
    left: 0,
    right: 0,
    textAlign: "center",
  },
  loader: { flex: 1, justifyContent: "center", alignItems: "center" },
  container: { padding: 20 },
  dropdown: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  sortRow: { flexDirection: "row", marginBottom: 16 },
  sortBtn: {
    borderWidth: 1,
    padding: 6,
    borderRadius: 6,
    marginRight: 8,
  },
  sortActive: {
    backgroundColor: "#FCA311",
    borderColor: "#FCA311",
  },
  section: {
    marginTop: 14,
    fontWeight: "700",
    color: "#FCA311",
  },
  box: {
    backgroundColor: "#f9f9f9",
    padding: 12,
    borderRadius: 8,
    marginTop: 6,
  },
  statusBox: {
    padding: 12,
    borderRadius: 8,
    marginTop: 6,
  },
  statusText: {
    color: "#fff",
    fontWeight: "700",
    textAlign: "center",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
  },
  modalBox: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    borderRadius: 10,
    padding: 16,
  },
  modalTitle: { fontWeight: "700", textAlign: "center", marginBottom: 10 },
  bookingItem: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  closeBtn: {
    marginTop: 12,
    backgroundColor: "#FCA311",
    padding: 10,
    borderRadius: 6,
    alignItems: "center",
  },
});
