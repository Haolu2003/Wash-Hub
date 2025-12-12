import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  Modal,
  FlatList,
  Animated,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

export default function StaffTask() {
  const router = useRouter();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedBooking, setExpandedBooking] = useState<string | null>(null);

  const [staffList, setStaffList] = useState<any[]>([]);
  const [loadingStaff, setLoadingStaff] = useState(false);

  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [selectedDetail, setSelectedDetail] = useState<any>(null);

  const [assigning, setAssigning] = useState(false); // chặn double-tap khi PUT
  const [modalVisible, setModalVisible] = useState(false);

  // Animation modal
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const fadeIn = () => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 250, useNativeDriver: true }).start();
  };
  const fadeOut = () => {
    Animated.timing(fadeAnim, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => {
      setModalVisible(false);
    });
  };

  // 🟢 Lấy danh sách booking (giữ booking có detail auto-assign để cho phép re-assign)
  const fetchBookings = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem("accessToken");
      const res = await fetch(
        "https://wash-booking.onrender.com/api/v1/booking?PageIndex=1&PageSize=50",
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      const json = await res.json();

      // chỉ bỏ Cancelled ở cấp booking (nếu có)
      const items = (json.items || []).filter(
        (b: any) => b.status?.toLowerCase() !== "cancelled"
      );

      setBookings(items);
    } catch (error) {
      Alert.alert("Error", "Failed to fetch bookings.");
    } finally {
      setLoading(false);
    }
  };

  // 🟣 Lấy chi tiết booking theo bookingCode
  const fetchBookingDetail = async (bookingCode: string) => {
    try {
      const token = await AsyncStorage.getItem("accessToken");
      const res = await fetch(
        `https://wash-booking.onrender.com/api/v1/booking/${bookingCode}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      const json = await res.json();
      return json;
    } catch (err) {
      console.error("Detail fetch error:", err);
      return null;
    }
  };

  // 🟢 Lấy danh sách staff
  const fetchStaff = async () => {
    try {
      setLoadingStaff(true);
      const token = await AsyncStorage.getItem("accessToken");
      const res = await fetch(
        "https://wash-booking.onrender.com/api/v1/userprofile?PageIndex=1&PageSize=50",
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      const json = await res.json();
      const staffOnly = json.items?.filter((u: any) => u.role?.toUpperCase() === "STAFF");
      setStaffList(staffOnly || []);
    } catch (error) {
      Alert.alert("Error", "Failed to load staff list.");
    } finally {
      setLoadingStaff(false);
    }
  };

  // 🟠 Assign / Re-assign staff (luôn cho phép gọi PUT để ghi đè)
  const assignStaff = async (bookingId: string, detailId: string, staffId: string) => {
    if (assigning) return;
    try {
      setAssigning(true);
      const token = await AsyncStorage.getItem("accessToken");

      const res = await fetch(
        `https://wash-booking.onrender.com/api/v1/bookings/${bookingId}/details/${detailId}/assign`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ newAssigneeId: staffId }),
        }
      );

      const text = await res.text();
      if (res.ok) {
        // ✅ Optimistic update UI ngay
        setBookings((prev) =>
          prev.map((b) => {
            if ((b.id || b.bookingCode) !== (selectedBooking?.id || selectedBooking?.bookingCode))
              return b;
            const details = (b.details || []).map((d: any) =>
              d.id === selectedDetail?.id
                ? {
                    ...d,
                    assigneeId: staffId,
                    assigneeName:
                      staffList.find((s) => s.id === staffId)?.fullName || "Updated Staff",
                  }
                : d
            );
            return { ...b, details };
          })
        );

        Alert.alert("✅ Success", "Assigned / Re-assigned successfully!");
        fadeOut();
        // đồng bộ lại từ server để chắc 100%
        fetchBookings();
      } else {
        console.log("Assign error:", text);
        Alert.alert("❌ Failed", text || "Unable to assign staff.");
      }
    } catch (err) {
      Alert.alert("⚠️ Network Error", "Please try again.");
    } finally {
      setAssigning(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  // Mở rộng booking
  const handleExpand = async (bookingCode: string) => {
    if (expandedBooking === bookingCode) {
      setExpandedBooking(null);
      return;
    }
    const detail = await fetchBookingDetail(bookingCode);
    const updated = bookings.map((b) =>
      b.bookingCode === bookingCode ? { ...b, details: detail?.details || [] } : b
    );
    setBookings(updated);
    setExpandedBooking(bookingCode);
  };

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#FCA311" />
        <Text style={{ color: "#666", marginTop: 10 }}>Loading bookings...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* 🔸 HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push("/admin/dashboardadmin")}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Staff’s Task</Text>
      </View>

      {/* 🟩 DANH SÁCH BOOKING */}
      <ScrollView contentContainerStyle={styles.scroll}>
        {bookings.map((b, index) => (
          <View key={index} style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.bookingCode}>#{b.bookingCode}</Text>
              <TouchableOpacity onPress={() => handleExpand(b.bookingCode)}>
                <Ionicons
                  name={expandedBooking === b.bookingCode ? "remove" : "add"}
                  size={22}
                  color="#FCA311"
                />
              </TouchableOpacity>
            </View>

            <Text style={styles.text}>👤 {b.customerName}</Text>
            <Text style={styles.text}>📞 {b.customerPhone}</Text>
            <Text style={styles.text}>✉️ {b.customerEmail}</Text>
            <Text style={styles.text}>🕒 {new Date(b.bookingDateTime).toLocaleString()}</Text>
            <Text style={styles.text}>💰 {b.totalAmount}đ</Text>

            {expandedBooking === b.bookingCode && (
              <View style={styles.detailBox}>
                {(b.details || []).map((d: any, i: number) => {
                  const hasAssignee = !!d.assigneeName || !!d.assigneeId;
                  return (
                    <View key={i} style={styles.detailItem}>
                      <Text style={styles.detailText}>Service: {d.serviceName}</Text>
                      <Text style={styles.detailText}>Vehicle: {d.vehicleDescription}</Text>
                      <Text style={styles.detailText}>Status: {d.status}</Text>

                      {hasAssignee ? (
                        <View style={styles.assignedRow}>
                          <View style={styles.assignedBox}>
                            <Ionicons name="checkmark-circle" size={18} color="#2ECC71" />
                            <Text style={styles.assignedText}>
                              Assigned to: {d.assigneeName || d.assigneeId}
                            </Text>
                          </View>

                          {/* 🔁 Cho phép RE-ASSIGN */}
                          <TouchableOpacity
                            style={[styles.assignBtn, { backgroundColor: "#6C63FF" }]}
                            onPress={async () => {
                              setSelectedBooking(b);
                              setSelectedDetail(d);
                              setModalVisible(true);
                              fadeIn();
                              await fetchStaff();
                            }}
                          >
                            <Ionicons name="swap-horizontal" size={18} color="#fff" />
                            <Text style={styles.assignText}>Change Staff</Text>
                          </TouchableOpacity>
                        </View>
                      ) : (
                        <TouchableOpacity
                          style={styles.assignBtn}
                          onPress={async () => {
                            setSelectedBooking(b);
                            setSelectedDetail(d);
                            setModalVisible(true);
                            fadeIn();
                            await fetchStaff();
                          }}
                        >
                          <Ionicons name="person-add" size={18} color="#fff" />
                          <Text style={styles.assignText}>Assign Staff</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        ))}
      </ScrollView>

      {/* 🟣 MODAL CHỌN STAFF */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <Animated.View style={[styles.modalOverlay, { opacity: fadeAnim }]}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>
              {selectedDetail?.assigneeName ? "Re-assign Staff" : "Select a Staff"}
            </Text>

            {/* Info hiện tại */}
            {selectedDetail?.assigneeName ? (
              <View style={styles.currentAssignee}>
                <Ionicons name="person-circle-outline" size={22} color="#999" />
                <Text style={{ marginLeft: 6, color: "#666" }}>
                  Current: {selectedDetail.assigneeName}
                </Text>
              </View>
            ) : null}

            {loadingStaff ? (
              <ActivityIndicator size="large" color="#FCA311" style={{ marginVertical: 20 }} />
            ) : staffList.length === 0 ? (
              <Text style={{ textAlign: "center", color: "#666", marginVertical: 20 }}>
                No staff found
              </Text>
            ) : (
              <FlatList
                data={staffList}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.staffItem}
                    disabled={assigning}
                    onPress={() =>
                      assignStaff(
                        selectedBooking.id || selectedBooking.bookingCode,
                        selectedDetail.id,
                        item.id
                      )
                    }
                  >
                    <Ionicons name="person-circle-outline" size={24} color="#FCA311" />
                    <Text style={styles.staffText}>{item.fullName}</Text>
                    {assigning ? (
                      <ActivityIndicator size="small" style={{ marginLeft: 10 }} />
                    ) : null}
                  </TouchableOpacity>
                )}
              />
            )}

            <TouchableOpacity style={styles.closeButton} onPress={fadeOut} disabled={assigning}>
              <Text style={styles.closeText}>{assigning ? "Processing..." : "Close"}</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </Modal>
    </View>
  );
}

/* 🎨 STYLES */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: {
    backgroundColor: "#FCA311",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 18,
  },
  headerTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
    flex: 1,
    textAlign: "center",
    marginRight: 20,
  },
  scroll: { padding: 16, paddingBottom: 100 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#eee",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 3,
    elevation: 3,
  },
  bookingCode: { fontSize: 15, fontWeight: "700", color: "#333" },
  text: { fontSize: 13.5, color: "#333", marginTop: 2 },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  detailBox: {
    marginTop: 10,
    backgroundColor: "#FFF8E1",
    borderRadius: 10,
    padding: 10,
  },
  detailItem: {
    marginBottom: 10,
    borderBottomWidth: 0.5,
    borderColor: "#ccc",
    paddingBottom: 8,
  },
  detailText: { fontSize: 13, color: "#555" },

  assignedRow: { marginTop: 6, gap: 8 },
  assignedBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E9F9EF",
    padding: 6,
    borderRadius: 6,
  },
  assignedText: { marginLeft: 6, fontSize: 13, color: "#2ECC71", fontWeight: "600" },

  assignBtn: {
    backgroundColor: "#FCA311",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 6,
    paddingVertical: 8,
    marginTop: 6,
  },
  assignText: { color: "#fff", fontWeight: "600", marginLeft: 5 },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalBox: {
    backgroundColor: "#fff",
    width: "85%",
    borderRadius: 10,
    padding: 16,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#FCA311",
    marginBottom: 10,
    textAlign: "center",
  },
  currentAssignee: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F4F6F8",
    padding: 8,
    borderRadius: 8,
    marginBottom: 8,
  },
  staffItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  staffText: { marginLeft: 10, fontSize: 15, color: "#333", flex: 1 },
  closeButton: {
    backgroundColor: "#FCA311",
    borderRadius: 8,
    marginTop: 14,
    paddingVertical: 10,
    alignItems: "center",
  },
  closeText: { color: "#fff", fontWeight: "700" },
  loader: { flex: 1, justifyContent: "center", alignItems: "center" },
});
