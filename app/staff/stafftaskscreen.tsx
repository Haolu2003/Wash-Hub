import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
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

/* ================== STATUS CONFIG ================== */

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

/* ================== COMPONENT ================== */

export default function StaffTaskScreen() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedTask, setSelectedTask] = useState<any>(null);

  /* ========== FETCH TASKS ========== */
  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem("accessToken");

      const res = await fetch(
        "https://wash-booking.onrender.com/api/v1/me/tasks",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const data = await res.json();
      setTasks(Array.isArray(data) ? data : []);
    } catch (err) {
      Alert.alert("Error", "Cannot load tasks");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  /* ========== UPDATE STATUS ========== */
  const updateStatus = async (newStatus: string) => {
    if (!selectedTask) return;

    try {
      const token = await AsyncStorage.getItem("accessToken");

      const res = await fetch(
        `https://wash-booking.onrender.com/api/v1/bookings/${selectedTask.bookingId}/details/${selectedTask.detailId}/status`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            newStatus,
            note: "",
          }),
        }
      );

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text);
      }

      Alert.alert("✅ Success", `Status updated to ${newStatus}`);

      // cập nhật UI ngay
      setTasks((prev) =>
        prev.map((t) =>
          t.detailId === selectedTask.detailId
            ? { ...t, currentStatus: newStatus }
            : t
        )
      );

      setModalVisible(false);
    } catch (err: any) {
      Alert.alert("❌ Failed", err.message || "Update failed");
    }
  };

  /* ================== UI ================== */

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center" }}>
        <ActivityIndicator size="large" color="#FCA311" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
           <View
        style={{
          backgroundColor: "#FCA311",
          paddingVertical: 14,
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 15,
        }}
      >
        <TouchableOpacity onPress={() => router.push("/staff/dashboardstaff")}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text
          style={{
            color: "#fff",
            fontSize: 20,
            fontWeight: "700",
            flex: 1,
            textAlign: "center",
            marginRight: 24,
          }}
        >
          My Tasks
        </Text>
      </View>
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={fetchTasks} />
        }
        contentContainerStyle={{ padding: 16 }}
      >
        {tasks.map((task, i) => (
          <View
            key={i}
            style={{
              backgroundColor: "#fff",
              padding: 16,
              borderRadius: 12,
              marginBottom: 12,
              elevation: 3,
            }}
          >
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <Text style={{ fontWeight: "bold" }}>
                #{task.bookingId.slice(0, 6)}
              </Text>
              <View
                style={{
                  backgroundColor: getStatusColor(task.currentStatus),
                  paddingHorizontal: 10,
                  borderRadius: 8,
                }}
              >
                <Text style={{ color: "#fff" }}>{task.currentStatus}</Text>
              </View>
            </View>

            <Text style={{ marginTop: 6, fontWeight: "600" }}>
              {task.customerName}
            </Text>
            <Text>🛠 {task.serviceName}</Text>
            <Text>🚗 {task.vehicleDescription}</Text>
            <Text>
              ⏱ {new Date(task.plannedStartTime).toLocaleTimeString()} -{" "}
              {new Date(task.plannedEndTime).toLocaleTimeString()}
            </Text>

            <TouchableOpacity
              style={{
                marginTop: 10,
                backgroundColor: "#FCA311",
                padding: 10,
                borderRadius: 8,
                alignItems: "center",
              }}
              onPress={() => {
                setSelectedTask(task);
                setModalVisible(true);
              }}
            >
              <Text style={{ color: "#fff", fontWeight: "600" }}>
                Manage Status
              </Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>

      {/* ========== MODAL ========== */}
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
            <Text style={{ fontWeight: "bold", fontSize: 18, marginBottom: 10 }}>
              Change Status
            </Text>

            {selectedTask &&
              statusTransitions[selectedTask.currentStatus]?.map((s) => (
                <TouchableOpacity
                  key={s}
                  onPress={() => updateStatus(s)}
                  style={{ paddingVertical: 8 }}
                >
                  <Text style={{ fontSize: 16, color: getStatusColor(s) }}>
                    {s}
                  </Text>
                </TouchableOpacity>
              ))}

            <TouchableOpacity
              onPress={() => setModalVisible(false)}
              style={{
                marginTop: 16,
                backgroundColor: "#ccc",
                padding: 10,
                borderRadius: 8,
                alignItems: "center",
              }}
            >
              <Text>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}
