import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

export default function UserBooking() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [pageIndex, setPageIndex] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const router = useRouter();

  const fetchBookings = async (page: number, append = false) => {
    try {
      const token = await AsyncStorage.getItem("accessToken");
      const res = await fetch(
        `https://wash-booking.onrender.com/api/v1/booking?pageIndex=${page}&pageSize=10`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const json = await res.json();
      if (res.ok && json.items) {
        setBookings((prev) => (append ? [...prev, ...json.items] : json.items));
        if (page >= json.totalPages) setHasMore(false);
      } else {
        Alert.alert("Error", json.message || "Cannot load data");
      }
    } catch (err) {
      Alert.alert("Network error", "Cannot connect to server");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings(1);
  }, []);

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.card}>
      <Text style={styles.code}>#{item.bookingCode}</Text>
      <Text style={styles.label}>Customer: {item.customerName}</Text>
      <Text style={styles.label}>Phone: {item.customerPhone}</Text>
      <Text style={styles.label}>Date: {item.bookingDateTime}</Text>
      <Text style={styles.label}>Amount: {item.totalAmount}đ</Text>
      <Text style={[styles.status, getStatusColor(item.status)]}>
        {item.status}
      </Text>
    </View>
  );

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case "scheduled":
        return { color: "#FCA311" };
      case "completed":
        return { color: "#28a745" };
      case "canceled":
        return { color: "#dc3545" };
      default:
        return { color: "#6c757d" };
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color="#FCA311" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>User Booking</Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#FCA311" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={bookings}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          onEndReached={() => {
            if (hasMore) {
              const nextPage = pageIndex + 1;
              setPageIndex(nextPage);
              fetchBookings(nextPage, true);
            }
          }}
          onEndReachedThreshold={0.3}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#000",
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
    marginRight: 30,
  },
  card: {
    backgroundColor: "#f8f9fa",
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 12,
    marginVertical: 8,
    elevation: 2,
  },
  code: { fontWeight: "bold", fontSize: 16, marginBottom: 6, color: "#000" },
  label: { color: "#333", fontSize: 14, marginBottom: 2 },
  status: { fontWeight: "600", marginTop: 6 },
});
