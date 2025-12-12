import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Animated, {
  FadeInDown,
  FadeInUp,
  FadeOutUp,
  FadeOutDown,
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolate,
} from "react-native-reanimated";
import { Linking } from "react-native";

export default function HomeScreen() {
  const [menuVisible, setMenuVisible] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const menuHeight = useSharedValue(0);
  const rotate = useSharedValue(0);
  const router = useRouter();

  // Kiểm tra xem có token không → user đã login chưa
  useEffect(() => {
    const checkLoginStatus = async () => {
      const token = await AsyncStorage.getItem("accessToken");
      setIsLoggedIn(!!token);
    };
    checkLoginStatus();
  }, []);

  // Toggle Menu
  const toggleMenu = () => {
    if (menuVisible) {
      rotate.value = withTiming(0, { duration: 250 });
      menuHeight.value = withTiming(0, { duration: 200 });
      setTimeout(() => setMenuVisible(false), 200);
    } else {
      setMenuVisible(true);
      rotate.value = withTiming(1, { duration: 250 });
      menuHeight.value = withTiming(120, { duration: 200 });
    }
  };

  // Animation cho dropdown height
  const dropdownStyle = useAnimatedStyle(() => ({
    height: menuHeight.value,
  }));

  // Animation cho icon menu
  const rotateStyle = useAnimatedStyle(() => ({
    transform: [
      {
        rotate: `${interpolate(rotate.value, [0, 1], [0, 90])}deg`,
      },
    ],
  }));

  // ==============================
  // 🧾 HÀM LOG OUT
  // ==============================
  const handleLogout = async () => {
    try {
      const accessToken = await AsyncStorage.getItem("accessToken");
      const refreshToken = await AsyncStorage.getItem("refreshToken");

      if (!refreshToken) {
        console.log("⚠️ No refresh token. Clearing local session.");
        await AsyncStorage.clear();
        setIsLoggedIn(false);
        router.replace("/login");
        return;
      }

      console.log("🔹 Sending logout with:", refreshToken);

      const res = await fetch("https://wash-booking.onrender.com/api/v1/auth/logout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "text/plain", // ⚠️ Bắt buộc theo Swagger
          "Authorization": `Bearer ${accessToken}`, // Có thể giữ lại — backend không lỗi
        },
        body: JSON.stringify({ refreshToken }),
      });

      const text = await res.text();
      console.log("📡 Logout status:", res.status);
      console.log("📦 Logout raw:", text);

      // Nếu server trả JSON, parse để lấy message
      let json = null;
      if (text && text.trim().startsWith("{")) {
        try {
          json = JSON.parse(text);
        } catch (e) {
          console.warn("⚠️ JSON parse lỗi:", e);
        }
      }

      // ✅ Xử lý mọi trường hợp thành công hoặc token không còn
      if (res.ok || res.status === 404) {
        await AsyncStorage.multiRemove(["accessToken", "refreshToken", "userProfile"]);
        setIsLoggedIn(false);
        Alert.alert("✅ Logged out successfully");
        router.replace("/login");
      } else {
        const msg =
          json?.message || `Logout failed (HTTP ${res.status})`;
        Alert.alert("⚠️ Logout Failed", msg);
      }
    } catch (error) {
      console.error("Logout error:", error);
      Alert.alert("Network Error", "Unable to logout. Try again later.");
    }
  };

  return (
    <Animated.View
      entering={FadeInUp.duration(600)}
      exiting={FadeOutDown.duration(400)}
      style={styles.container}
    >
      {/* HEADER */}
      <Animated.View entering={FadeInDown.delay(200)} style={styles.header}>
        <Image
          source={require("../../assets/images/logo-head.png")}
          style={styles.logo}
        />
        <TouchableOpacity onPress={toggleMenu}>
          <Animated.View style={rotateStyle}>
            <Ionicons name="menu" size={28} color="#FFB300" />
          </Animated.View>
        </TouchableOpacity>
      </Animated.View>

      {/* Dropdown Menu */}
      {menuVisible && (
        <Animated.View
          style={[styles.dropdown, dropdownStyle]}
          entering={FadeInDown}
          exiting={FadeOutUp}
        >
          {isLoggedIn ? (
            <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
              <Text style={styles.menuText}>Log out</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => router.push("/login")}
            >
              <Text style={styles.menuText}>Log in</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push("/bookingprogress")}
          >
            <Text style={styles.menuText}>Booking Progress</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <Text style={styles.menuText}>About us</Text>
          </TouchableOpacity>
        </Animated.View>
      )}

      {/* CARD CONTENT */}
        <Animated.View
          entering={FadeInUp.duration(800).delay(300)}
          style={styles.card}
        >
          <Image
            source={require("../../assets/images/wash-bike.jpg")}
            style={styles.image}
          />
          <View style={styles.cardBottom}>
            <Text style={styles.cardTitle}>WashHub In-Mall Location</Text>
            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.arrowButton}
              onPress={() => router.push("/book")} // sẽ chỉnh khi có "Book Now"
            >
              <Ionicons name="arrow-forward" size={26} color="#fff" />
            </TouchableOpacity>
          </View>
        </Animated.View>
        <Animated.View
        entering={FadeInUp.duration(800).delay(400)}
        style={styles.card}
      >
        <Image
          source={require("../../assets/images/promo.jpg")} 
          style={styles.image}
        />

        <View style={styles.cardBottom}>
          <Text style={styles.cardTitle}>
            Ưu đãi mới – Rửa xe sạch nhanh giá tốt!
          </Text>

          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.arrowButton}
            onPress={() =>
              Linking.openURL(
                "https://www.facebook.com/plugins/post.php?href=https%3A%2F%2Fwww.facebook.com%2Fwashhubvn%2Fposts%2Fpfbid0379gtTnQ8tEkJYVwpcn6Wzf5RHBEZ2nPckQoXobx2nDXoAMt6MG91kpw9wLWUfP3Xl&show_text=true&width=500"
              )
            }
          >
            <Ionicons name="arrow-forward" size={26} color="#fff" />
          </TouchableOpacity>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#000",
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
  },
  logo: {
    width: 130,
    height: 40,
    resizeMode: "contain",
  },
  dropdown: {
    position: "absolute",
    top: 95,
    right: 10,
    width: 180,
    backgroundColor: "#FFB300",
    borderRadius: 12,
    overflow: "hidden",
    zIndex: 10,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 5,
    elevation: 6,
  },
  menuItem: {
    paddingVertical: 10,
    paddingHorizontal: 15,
  },
  menuText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#000",
  },
  card: {
    backgroundColor: "#E5E5E5",
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 3,
    marginHorizontal: 16,
    marginTop: 20,
  },
  image: {
    width: "100%",
    height: 220,
    resizeMode: "cover",
  },
  cardBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  arrowButton: {
    backgroundColor: "#000",
    width: 45,
    height: 45,
    borderRadius: 22.5,
    justifyContent: "center",
    alignItems: "center",
  },
});
