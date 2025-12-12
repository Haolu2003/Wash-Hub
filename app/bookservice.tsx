import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  Image,
  Platform,
} from "react-native";
import { Calendar } from "react-native-calendars";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";

type Service = {
  id: string;
  name: string;
  description: string;
  price: number;
  durationMinutes: number;
};

export default function BookService() {
  const router = useRouter();

  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("7:00 AM");
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [showWebPicker, setShowWebPicker] = useState(false);

  const [services, setServices] = useState<Service[]>([]);
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);

  const HOURS = Array.from({ length: 15 }, (_, i) => i + 7); // 7–21h

  // Lấy accessToken
  useEffect(() => {
    const fetchToken = async () => {
      try {
        const userToken = await AsyncStorage.getItem("accessToken");
        setToken(userToken);
      } catch (error) {
        console.error("Không thể lấy token:", error);
      }
    };
    fetchToken();
  }, []);

  // Gọi API service mới: /api/v1/service?PageIndex=1&PageSize=10
  useEffect(() => {
    if (!token) return;

    const fetchServices = async () => {
      try {
        const res = await fetch(
          "https://wash-booking.onrender.com/api/v1/service?PageIndex=1&PageSize=10",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: "application/json",
              "Content-Type": "application/json",
            },
          }
        );

        const data = await res.json();

        if (!res.ok) {
          console.error("Service API error:", data);
          throw new Error(data?.message || "Lỗi tải danh sách dịch vụ");
        }

        const items: Service[] = Array.isArray(data?.items) ? data.items : [];
        setServices(items);
      } catch (err) {
        console.error("Fetch service error:", err);
        Alert.alert("Lỗi", "Không thể tải danh sách dịch vụ");
      }
    };

    fetchServices();
  }, [token]);

  // ==============================
  //      XỬ LÝ CHỌN GIỜ
  // ==============================
  const validateAndSetTime = (hours: number, minutes: number) => {
    if (!selectedDate) {
      Alert.alert("Thông báo", "Vui lòng chọn ngày trước.");
      return false;
    }

    const selectedDateTime = new Date(
      `${selectedDate}T${hours.toString().padStart(2, "0")}:${minutes
        .toString()
        .padStart(2, "0")}:00`
    );
    const now = new Date();

    if (selectedDateTime < now) {
      Alert.alert(
        "⚠️ Thời gian không hợp lệ",
        "Bạn không thể chọn ngày hoặc giờ trong quá khứ."
      );
      return false;
    }

    if (hours < 7 || hours >= 22) {
      Alert.alert(
        "⏰ Ngoài giờ làm việc",
        "Giờ làm việc là từ 07:00 đến 22:00."
      );
      return false;
    }

    const formattedTime = `${hours % 12 || 12}:${minutes
      .toString()
      .padStart(2, "0")} ${hours >= 12 ? "PM" : "AM"}`;
    setSelectedTime(formattedTime);
    return true;
  };

  // Native Picker
  const onChangeTime = (event: any, selected: any) => {
    setShowTimePicker(false);
    if (selected) {
      validateAndSetTime(selected.getHours(), selected.getMinutes());
    }
  };

  const formatPrice = (value: number | undefined) => {
    if (typeof value !== "number") return "N/A";
    try {
      return value.toLocaleString("vi-VN") + "đ";
    } catch {
      return `${value}đ`;
    }
  };

  // ==============================
  //      NEXT → reviewconfirm
  // ==============================
  const handleNext = () => {
    if (!selectedDate || !selectedServiceId) {
      Alert.alert(
        "Thông báo",
        "Vui lòng chọn ngày và dịch vụ trước khi tiếp tục!"
      );
      return;
    }

    const [timeStr, ampm] = selectedTime.split(" ");
    let [hour, minute] = timeStr.split(":").map(Number);

    if (ampm === "PM" && hour < 12) hour += 12;
    if (ampm === "AM" && hour === 12) hour = 0;

    const selectedDateTime = new Date(
      `${selectedDate}T${hour.toString().padStart(2, "0")}:${minute
        .toString()
        .padStart(2, "0")}:00`
    );

    if (selectedDateTime < new Date()) {
      Alert.alert(
        "⏰ Thời gian không hợp lệ",
        "Vui lòng chọn thời gian trong tương lai!"
      );
      return;
    }

    const chosenService = services.find((s) => s.id === selectedServiceId);

    // Truyền đầy đủ thông tin service sang reviewconfirm
    router.push({
      pathname: "/reviewconfirm",
      params: {
        date: selectedDate,
        time: selectedTime,
        serviceId: selectedServiceId,
        serviceName: chosenService?.name ?? "",
        serviceDescription: chosenService?.description ?? "",
        servicePrice: chosenService?.price?.toString() ?? "",
        serviceDuration: chosenService?.durationMinutes?.toString() ?? "",
      },
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push("/detailsandbook")}>
          <Ionicons name="arrow-back" size={22} color="#FCA311" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Select time and service</Text>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 140 }}>
        <Text style={styles.sectionTitle}>Select Time</Text>

        <Calendar
          onDayPress={(day) => setSelectedDate(day.dateString)}
          markedDates={{
            [selectedDate]: {
              selected: true,
              selectedColor: "#FCA311",
              selectedTextColor: "#fff",
            },
          }}
          theme={{
            todayTextColor: "#FCA311",
            arrowColor: "#FCA311",
          }}
        />

        <View style={styles.timeBox}>
          <Text style={styles.label}>Ends</Text>

          <TouchableOpacity
            onPress={() =>
              Platform.OS === "web"
                ? setShowWebPicker(true)
                : setShowTimePicker(true)
            }
          >
            <Text style={styles.value}>{selectedTime}</Text>
          </TouchableOpacity>
        </View>

        {/* Web Time Picker */}
        {showWebPicker && (
          <View style={styles.webPicker}>
            {HOURS.map((h) => (
              <TouchableOpacity
                key={h}
                style={styles.webTimeItem}
                onPress={() => {
                  if (validateAndSetTime(h, 0)) setShowWebPicker(false);
                }}
              >
                <Text style={styles.webTimeText}>
                  {`${h % 12 || 12}:00 ${h >= 12 ? "PM" : "AM"}`}
                </Text>
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={styles.closeWebPicker}
              onPress={() => setShowWebPicker(false)}
            >
              <Text style={{ color: "#fff" }}>Đóng</Text>
            </TouchableOpacity>
          </View>
        )}

        {showTimePicker && Platform.OS !== "web" && (
          <DateTimePicker
            value={new Date()}
            mode="time"
            is24Hour={false}
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={onChangeTime}
          />
        )}

        <Text style={styles.sectionTitle}>Select Service</Text>
        {services.map((s) => (
          <TouchableOpacity
            key={s.id}
            style={[
              styles.card,
              selectedServiceId === s.id && styles.cardSelected,
            ]}
            onPress={() => setSelectedServiceId(s.id)}
          >
            <View style={styles.cardHeader}>
              <Image
                source={
                  selectedServiceId === s.id
                    ? require("../assets/images/logo-bgmo.png")
                    : require("../assets/images/logo-mot.png")
                }
                style={styles.logo}
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.serviceName}>{s.name}</Text>
                <Text style={styles.serviceDescription} numberOfLines={2}>
                  {s.description}
                </Text>
                <Text style={styles.durationText}>
                  ⏱ {s.durationMinutes} phút
                </Text>
              </View>
              <View style={styles.priceBox}>
                <Text style={styles.priceText}>{formatPrice(s.price)}</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
          <Text style={styles.nextText}>Next</Text>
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#000",
  },
  headerTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#333",
    marginTop: 16,
    marginLeft: 16,
  },
  timeBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginHorizontal: 20,
    marginVertical: 10,
  },
  label: { fontSize: 14, color: "#555" },
  value: { fontSize: 14, color: "#000", fontWeight: "600" },

  webPicker: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 16,
    marginHorizontal: 20,
    borderRadius: 12,
  },
  webTimeItem: {
    paddingVertical: 10,
  },
  webTimeText: {
    fontSize: 16,
    color: "#333",
  },
  closeWebPicker: {
    marginTop: 14,
    backgroundColor: "#FCA311",
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: "center",
  },

  card: {
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#f9f9f9",
    borderWidth: 1,
    borderColor: "#ddd",
  },
  cardSelected: {
    borderColor: "#FCA311",
    backgroundColor: "#FFF8E1",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  logo: { width: 40, height: 40, marginRight: 12, resizeMode: "contain" },
  serviceName: {
    fontSize: 15,
    fontWeight: "600",
    color: "#000",
  },
  serviceDescription: {
    fontSize: 13,
    color: "#555",
    marginTop: 4,
  },
  durationText: {
    fontSize: 12,
    color: "#777",
    marginTop: 2,
  },
  priceBox: {
    backgroundColor: "#FCA311",
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  priceText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 13,
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingVertical: 14,
    backgroundColor: "#FCA311",
    alignItems: "center",
  },
  nextButton: {
    backgroundColor: "#fff",
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 80,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  nextText: {
    color: "#FCA311",
    fontSize: 16,
    fontWeight: "bold",
  },
});
