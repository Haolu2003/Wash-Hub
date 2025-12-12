import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import {
  Dimensions,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import MapViewWrapper from "../components/MapViewWrapper"; // ✅ lớp bọc map

const { width } = Dimensions.get("window");

const BookScreen = () => {
  const location = {
    latitude: 10.773467,
    longitude: 106.667888,
  };

  const router = useRouter();

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push("/(tabs)/home")}>
          <Ionicons name="arrow-back" size={25} color="#FCA311" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Find Wash Spot</Text>
        <TouchableOpacity>
          <Ionicons name="filter-outline" size={22} color="#FCA311" />
        </TouchableOpacity>
      </View>

      <MapViewWrapper
        initialRegion={{
          latitude: 10.773467,
          longitude: 106.667888,
          latitudeDelta: 0.004,
          longitudeDelta: 0.004,
        }}
      />


      {/* Floating Info Card */}
      <View style={styles.infoCard}>
        <View style={styles.infoTop}>
          {/* ✅ Dùng logo.png thay cho FontAwesome5 motorcycle */}
          <Image
            source={require("../../assets/images/logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />

          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={styles.title}>WASH - HUB VH Mall</Text>
            <Text style={styles.subTitle}>⭐ 4.9 (2.9k reviews)</Text>
            <Text style={styles.distance}>📍 2.3 km</Text>
          </View>

          <Ionicons name="heart-outline" size={22} color="#ff9900" />
        </View>

        <TouchableOpacity
          style={styles.bookButton}
          onPress={() => router.push("/detailsandbook")} // ✅ chuyển sang trang detailsandbook
        >
          <Text style={styles.bookText}>Details & Book</Text>
        </TouchableOpacity>
      </View>

      {/* Bottom Nav */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItemActive}>
          <Ionicons name="map" size={20} color="#fff" />
          <Text style={styles.navTextActive}>Map</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem}>
          <Ionicons name="list" size={20} color="#999" />
          <Text style={styles.navText}>List</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default BookScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  header: {
    backgroundColor: "#000",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: {
    color: "#FCA311",
    fontSize: 16,
    fontWeight: "600",
  },
  map: {
    flex: 1,
  },
  infoCard: {
    position: "absolute",
    top: 120,
    alignSelf: "center",
    backgroundColor: "#fff",
    width: width * 0.85,
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 5,
  },
  infoTop: {
    flexDirection: "row",
    alignItems: "center",
  },
  logo: {
    width: 28,
    height: 28,
  },
  title: {
    fontSize: 15,
    fontWeight: "600",
    color: "#000",
  },
  subTitle: {
    fontSize: 13,
    color: "#666",
  },
  distance: {
    fontSize: 12,
    color: "#999",
  },
  bookButton: {
    backgroundColor: "#ff9900",
    borderRadius: 10,
    marginTop: 10,
    paddingVertical: 8,
    alignItems: "center",
  },
  bookText: {
    color: "#fff",
    fontWeight: "600",
  },
  bottomNav: {
    position: "absolute",
    bottom: 0,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: "#ffb800", // đổi màu theo theme của bạn
    paddingVertical: 10,
    width: "100%",
    borderTopWidth: 0.3,
    borderColor: "#333",
    zIndex: 999,        // ✅ đảm bảo nằm trên MapView
    elevation: 10,      // ✅ hỗ trợ Android
  },
  navItemActive: {
    alignItems: "center",
  },
  navItem: {
    alignItems: "center",
  },
  navTextActive: {
    color: "#fff",
    fontSize: 13,
  },
  navText: {
    color: "#999",
    fontSize: 13,
  },
});
