import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

type Profile = {
  fullName?: string;
  email?: string;
  phoneNumber?: string;
  phone?: string;
};

type Params = {
  date?: string;
  time?: string;
  serviceId?: string;
  serviceName?: string;
  serviceDescription?: string;
  servicePrice?: string;
  serviceDuration?: string;
};

export default function ReviewConfirm() {
  const {
    date,
    time,
    serviceId,
    serviceName,
    serviceDescription,
    servicePrice,
    serviceDuration,
  } = useLocalSearchParams<Params>();

  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);

  const router = useRouter();

  // helper: build ISO từ date + time (giữ logic cũ)
const buildISO = (dateStr: string, timeStr: string) => {
  const [hm, ap] = timeStr.trim().split(" ");
  const [hStr, mStr] = hm.split(":");
  let h = parseInt(hStr, 10);
  const m = parseInt(mStr, 10);

  if (ap?.toUpperCase() === "PM" && h !== 12) h += 12;
  if (ap?.toUpperCase() === "AM" && h === 12) h = 0;

  const yyyy = dateStr.slice(0, 4);
  const MM = dateStr.slice(5, 7);
  const dd = dateStr.slice(8, 10);

  const hh = String(h).padStart(2, "0");
  const mm = String(m).padStart(2, "0");

  // Build ISO *không đổi timezone*
  return `${yyyy}-${MM}-${dd}T${hh}:${mm}:00.000Z`;
};

  // Lấy profile (giống trang profile.tsx, không sửa profile.tsx)
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = await AsyncStorage.getItem("accessToken");
        if (!token) {
          Alert.alert("⚠️ Not logged in", "Please log in to continue.");
          router.replace("/login");
          return;
        }

        const res = await fetch(
          "https://wash-booking.onrender.com/api/v1/me/profile",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        const data = await res.json();
        if (res.ok) {
          setProfile(data);
        } else {
          console.log("Profile error:", data);
          Alert.alert("Lỗi", data?.message || "Không lấy được thông tin người dùng.");
        }
      } catch (error) {
        console.error("Profile fetch error:", error);
        Alert.alert("Lỗi mạng", "Không thể kết nối tới máy chủ.");
      }
    };

    fetchProfile();
  }, []);

  // POST booking – chỉ dùng accessToken, không refreshToken
// ==============================
//       HANDLE BOOKING
// ==============================
// POST booking – chỉ dùng accessToken
const createGUID = () =>
  "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });

const handleBooking = async () => {
  try {
    console.log("▶ Router params:", { date, time, serviceId });

    if (!date || !time || !serviceId) {
      Alert.alert("Lỗi", "Thiếu thông tin đặt lịch.");
      return;
    }

    if (!profile) {
      Alert.alert("Lỗi", "Không tải được thông tin người dùng.");
      return;
    }

    setLoading(true);

    const tokenSaved = await AsyncStorage.getItem("accessToken");
    if (!tokenSaved) {
      Alert.alert("Phiên đăng nhập hết hạn", "Vui lòng đăng nhập lại!");
      router.replace("/login");
      return;
    }

    // Tạo thời gian ISO chuẩn
    const bookingDateTime = buildISO(String(date), String(time));
    console.log("▶ ISO gửi lên backend:", bookingDateTime);

    const body = {
      guestName: profile.fullName || "Customer",
      guestPhone: profile.phoneNumber || profile.phone || "",
      guestEmail: profile.email || "",
      bookingDateTime,
      items: [
        {
          serviceId: serviceId,
          vehicleDescription: note || "Không có mô tả",
        },
      ],
      note: note || "",
    };

    console.log("▶ Body gửi API:", body);

    const res = await fetch(
      "https://wash-booking.onrender.com/api/v1/booking/customer",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${tokenSaved}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      }
    );

    const raw = await res.text();
    let json: any = null;

    try {
      json = raw ? JSON.parse(raw) : null;
    } catch (e) {
      console.log("▶ Parse error:", e);
      console.log("▶ Raw:", raw);
    }

    if (!res.ok) {
      console.log("▶ Booking ERROR:", json);
      Alert.alert("❌ Đặt lịch thất bại", json?.message || "Vui lòng thử lại");
      return;
    }

    // Lấy bookingId từ backend
    const bookingId =
      json?.bookingId ||
      json?.data?.bookingId ||
      json?.bookingCode ||
      json?.id ||
      null;

    console.log("▶ Booking thành công. ID =", bookingId);

    Alert.alert("🎉 Thành công", "Đặt lịch rửa xe thành công!");

    // Điều hướng sau khi đặt thành công
    router.replace({
      pathname: "/bookingprogress",
      params: { bookingId: String(bookingId || "") },
    });
  } catch (err) {
    console.log("▶ Lỗi handleBooking:", err);
    Alert.alert("Lỗi", "Không thể kết nối đến server.");
  } finally {
    setLoading(false);
  }
};


  const displayPrice = () => {
    if (!servicePrice) return "N/A";
    const n = Number(servicePrice);
    if (Number.isNaN(n)) return servicePrice;
    try {
      return n.toLocaleString("vi-VN") + "đ";
    } catch {
      return `${n}đ`;
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color="#FCA311" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Review & Confirm</Text>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
        <View style={styles.content}>
          <Image
            source={require("../assets/images/logo-lg.png")}
            style={styles.logo}
          />
          <Text style={styles.hubName}>WASH - HUB VH Mall</Text>
          <Text style={styles.rating}>⭐ 4.9 (2.9k reviews)</Text>

          {/* Date & Time */}
          <View style={styles.section}>
            <Text style={styles.label}>Date & Time</Text>
            <Text style={styles.value}>
              {String(date)} - {String(time)}
            </Text>
          </View>

          {/* Service info */}
          <View style={styles.section}>
            <Text style={styles.label}>Selected Service</Text>
            <View style={styles.packageBox}>
              <Image
                source={require("../assets/images/logo-mot.png")}
                style={styles.packageIcon}
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.packageName}>{String(serviceName)}</Text>
                {!!serviceDescription && (
                  <Text style={styles.serviceDescription} numberOfLines={3}>
                    {serviceDescription}
                  </Text>
                )}
                <Text style={styles.serviceDetail}>
                  💰 {displayPrice()}{" "}
                  {serviceDuration ? ` • ⏱ ${serviceDuration} phút` : ""}
                </Text>
              </View>
            </View>
          </View>

          {/* Customer info (lấy từ profile) */}
          <View style={styles.section}>
            <Text style={styles.label}>Customer Information</Text>
            <Text style={styles.value}>
              👤 {profile?.fullName || "Unknown"}
            </Text>
            {!!(profile?.email || profile?.phoneNumber || profile?.phone) && (
              <>
                {profile?.email && (
                  <Text style={styles.value}>📧 {profile.email}</Text>
                )}
                {(profile?.phoneNumber || profile?.phone) && (
                  <Text style={styles.value}>
                    📱 {profile?.phoneNumber || profile?.phone}
                  </Text>
                )}
              </>
            )}
          </View>

          {/* Note */}
          <View style={styles.section}>
            <Text style={styles.label}>Service Note</Text>
            <TextInput
              style={styles.input}
              placeholder="Leave a note for special requests..."
              value={note}
              onChangeText={setNote}
              multiline
              textAlignVertical="top"
            />
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.doneButton}
          onPress={handleBooking}
          disabled={loading}
        >
          <Text style={styles.doneText}>
            {loading ? "Processing..." : "Done"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#000",
  },
  headerTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 10,
  },
  content: { alignItems: "center", marginTop: 20, paddingHorizontal: 16 },
  logo: { width: 90, height: 90, resizeMode: "contain" },
  hubName: { fontSize: 18, fontWeight: "700", marginTop: 8, color: "#000" },
  rating: { fontSize: 14, color: "#666", marginBottom: 16 },
  section: { width: "100%", marginVertical: 10 },
  label: { fontSize: 15, fontWeight: "600", color: "#333" },
  value: { fontSize: 14, color: "#555", marginTop: 4 },
  packageBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF8E1",
    borderWidth: 1,
    borderColor: "#FCA311",
    borderRadius: 10,
    padding: 12,
    marginTop: 6,
  },
  packageIcon: { width: 32, height: 32, marginRight: 10 },
  packageName: { fontSize: 15, color: "#000", fontWeight: "600" },
  serviceDescription: {
    fontSize: 13,
    color: "#555",
    marginTop: 4,
  },
  serviceDetail: {
    fontSize: 13,
    color: "#444",
    marginTop: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    minHeight: 90,
    backgroundColor: "#f9f9f9",
    marginTop: 6,
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#FCA311",
    padding: 14,
    alignItems: "center",
  },
  doneButton: {
    backgroundColor: "#fff",
    paddingVertical: 10,
    paddingHorizontal: 90,
    borderRadius: 8,
    elevation: 3,
  },
  doneText: { color: "#FCA311", fontWeight: "700", fontSize: 16 },
});
