import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";

// 🎨 Hàm lấy màu theo trạng thái
const getStatusColor = (status: string) => {
  switch (status) {
    case "Scheduled":
      return "#999";
    case "CheckedIn":
      return "#F6C90E";
    case "ServiceInProgress":
      return "#007BFF";
    case "QualityCheck":
      return "#9B59B6";
    case "ReadyForPickup":
      return "#1ABC9C";
    case "IssueReported":
      return "#E74C3C";
    case "Completed":
      return "#2ECC71";
    case "Cancelled":
      return "#D35400";
    default:
      return "#BDC3C7";
  }
};

// 🔸 Quy định trạng thái hợp lệ có thể chuyển
const statusTransitions: Record<string, string[]> = {
  Scheduled: ["CheckedIn", "Cancelled"],
  CheckedIn: ["ServiceInProgress", "Cancelled"],
  ServiceInProgress: ["QualityCheck", "IssueReported", "Cancelled"],
  QualityCheck: ["ReadyForPickup", "ServiceInProgress", "IssueReported"],
  ReadyForPickup: ["Completed"],
  IssueReported: ["ServiceInProgress", "Cancelled"],
  Completed: [],
  Cancelled: [],
};

export default function StaffTaskScreen() {
  // 🧩 State chính
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<any>(null);

  // ⚙️ Ref để tránh setState sau unmount
  const isMounted = useRef(true);
  const fetchingRef = useRef(false);

  // 🟢 Fetch dữ liệu nhiệm vụ
  const fetchTasks = useCallback(async () => {
    if (fetchingRef.current) return; // tránh gọi song song
    fetchingRef.current = true;

    try {
      setLoading(true);
      const token = await AsyncStorage.getItem("accessToken");
      if (!token) throw new Error("No token found");

      const res = await fetch("https://wash-booking.onrender.com/api/v1/me/tasks", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      const taskArray = Array.isArray(data)
        ? data
        : Array.isArray(data.items)
        ? data.items
        : [];

      const enriched = await Promise.all(
        taskArray.map(async (task: any) => {
          try {
            const bookingRes = await fetch(
              `https://wash-booking.onrender.com/api/v1/booking/${task.bookingId}`,
              { headers: { Authorization: `Bearer ${token}` } }
            );
            const bookingData = await bookingRes.json();

            // 🔹 Lấy chi tiết bổ sung từ API booking
            const firstDetail = bookingData.details?.[0] || {};
            return {
              ...task,
              customerName: bookingData.customerName,
              customerPhone: bookingData.customerPhone,
              customerEmail: bookingData.customerEmail,
              totalAmount: bookingData.totalAmount,
              durationMinutes: firstDetail.durationMinutes,
              bookingDatetime: bookingData.bookingDateTime,
              bookingStatus: bookingData.status || "Unknown",
            };
          } catch {
            return { ...task, bookingStatus: "Unknown" };
          }
        })
      );


      // 🔸 Lọc chỉ các task đang hoạt động
      const filtered = enriched
        .filter((t) => !["Completed", "Cancelled"].includes(t.bookingStatus))
        .sort(
          (a, b) =>
            new Date(b.bookingDatetime).getTime() -
            new Date(a.bookingDatetime).getTime()
        );

      if (isMounted.current) {
        setTasks(filtered);
      }
    } catch (err) {
      console.error("Fetch tasks error:", err);
      Alert.alert("Error", "Cannot load tasks");
    } finally {
      fetchingRef.current = false;
      if (isMounted.current) setLoading(false);
      if (isMounted.current) setRefreshing(false);
    }
  }, []);

  // 🟠 Cập nhật trạng thái chính
  const updateMainStatus = useCallback(async (bookingId: string, newStatus: string) => {
    Alert.alert("Confirm Change", `Change status to "${newStatus}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "OK",
        onPress: async () => {
          try {
            const token = await AsyncStorage.getItem("accessToken");
            const res = await fetch(
              `https://wash-booking.onrender.com/api/v1/booking/status/${bookingId}`,
              {
                method: "PUT",
                headers: {
                  Authorization: `Bearer ${token}`,
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({ newStatus }),
              }
            );

            const text = await res.text();
            if (res.ok) {
              Alert.alert("✅ Updated", `Status changed to ${newStatus}`);
              if (isMounted.current) {
                setTasks((prev) =>
                  prev.map((t) =>
                    t.bookingId === bookingId
                      ? { ...t, bookingStatus: newStatus }
                      : t
                  )
                );
                setModalVisible(false);
              }
            } else {
              const error = JSON.parse(text);
              Alert.alert("❌ Failed", error.message || text);
            }
          } catch (err) {
            console.error("Update error:", err);
            Alert.alert("⚠️ Error", "Network error updating status");
          }
        },
      },
    ]);
  }, [fetchTasks]);

  // 🧭 Lifecycle mount/unmount
  useEffect(() => {
    isMounted.current = true;
    fetchTasks();

    return () => {
      isMounted.current = false;
      fetchingRef.current = false;
    };
  }, [fetchTasks]);

  // 🔁 Refresh handler
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchTasks();
  }, [fetchTasks]);

  // 🌀 Loading state
  if (loading)
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#FCA311" />
      </View>
    );

  // 🧱 Giao diện chính
  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      {/* Header */}
      <View
        style={{
          backgroundColor: "#FCA311",
          paddingVertical: 14,
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 15,
        }}
      >
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text
          style={{
            color: "#fff",
            fontSize: 20,
            fontWeight: "700",
            textAlign: "center",
            flex: 1,
            marginRight: 24,
          }}
        >
          My Tasks
        </Text>
      </View>

      {/* Danh sách nhiệm vụ */}
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={{ padding: 16, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        {tasks.length === 0 && (
          <Text style={{ textAlign: "center", color: "#999", marginTop: 50 }}>
            No active tasks.
          </Text>
        )}

        {tasks.map((task, i) => (
          <Animated.View
            key={i}
            entering={FadeIn.delay(i * 80)}
            style={{
              backgroundColor: "#fff",
              marginBottom: 12,
              padding: 16,
              borderRadius: 12,
              shadowColor: "#000",
              shadowOpacity: 0.1,
              shadowRadius: 5,
              elevation: 3,
            }}
          >
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <Text style={{ fontSize: 16, fontWeight: "bold" }}>
                #{task.bookingId?.slice(0, 6)}
              </Text>
              <View
                style={{
                  backgroundColor: getStatusColor(task.bookingStatus),
                  paddingHorizontal: 12,
                  paddingVertical: 4,
                  borderRadius: 8,
                }}
              >
                <Text style={{ color: "#fff", fontWeight: "600" }}>
                  {task.bookingStatus}
                </Text>
              </View>
            </View>

            {/* Thông tin khách hàng */}
            <Text style={{ marginTop: 8, fontWeight: "600" }}>
              {task.customerName}
            </Text>
            <Text>📞 {task.customerPhone}</Text>
            <Text>📧 {task.customerEmail}</Text>

            {/* Thông tin dịch vụ */}
            <Text>🛠 {task.serviceName}</Text>
            <Text>⏱ {task.durationMinutes || 0} phút</Text>
            <Text>💰 {task.totalAmount?.toLocaleString("vi-VN")}₫</Text>

            {/* Thời gian đặt lịch */}
            {task.bookingDatetime && (
              <Text style={{ color: "#777", marginTop: 4 }}>
                📅 {new Date(task.bookingDatetime).toLocaleString()}
              </Text>
            )}

            <TouchableOpacity
              onPress={() => {
                setSelectedBooking(task);
                setModalVisible(true);
              }}
              style={{
                marginTop: 10,
                backgroundColor: "#FCA311",
                padding: 10,
                borderRadius: 8,
                alignItems: "center",
              }}
            >
              <Text style={{ color: "#fff", fontWeight: "600" }}>Manage Status</Text>
            </TouchableOpacity>
          </Animated.View>
        ))}

      </ScrollView>

      {/* Modal chọn trạng thái */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.4)",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <View
            style={{
              backgroundColor: "#fff",
              width: "85%",
              borderRadius: 12,
              padding: 20,
            }}
          >
            <Text
              style={{
                fontWeight: "bold",
                fontSize: 18,
                textAlign: "center",
                marginBottom: 10,
              }}
            >
              Change Booking Status
            </Text>

            {selectedBooking &&
            statusTransitions[selectedBooking.bookingStatus]?.length > 0 ? (
              statusTransitions[selectedBooking.bookingStatus].map((status) => (
                <TouchableOpacity
                  key={status}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    marginVertical: 8,
                  }}
                  onPress={() =>
                    updateMainStatus(selectedBooking.bookingId, status)
                  }
                >
                  <Ionicons
                    name={
                      selectedBooking.bookingStatus === status
                        ? "radio-button-on"
                        : "radio-button-off"
                    }
                    size={20}
                    color={getStatusColor(status)}
                  />
                  <Text style={{ marginLeft: 8, fontSize: 16 }}>{status}</Text>
                </TouchableOpacity>
              ))
            ) : (
              <Text style={{ textAlign: "center", color: "#888", marginTop: 8 }}>
                No valid transitions available.
              </Text>
            )}

            <TouchableOpacity
              onPress={() => setModalVisible(false)}
              style={{
                backgroundColor: "#FCA311",
                marginTop: 16,
                padding: 10,
                borderRadius: 8,
                alignItems: "center",
              }}
            >
              <Text style={{ color: "#fff", fontWeight: "600" }}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}
