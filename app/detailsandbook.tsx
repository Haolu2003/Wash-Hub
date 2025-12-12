import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
} from "react-native";
import { Ionicons, MaterialIcons, FontAwesome5 } from "@expo/vector-icons";
import { useRouter } from "expo-router";

const DetailsAndBook = ({ navigation }: any) => {
  const router = useRouter();
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push("/(tabs)/book")}>
          <Ionicons name="arrow-back" size={22} color="#FCA311" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Details & Book</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Nội dung chính */}
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.card}>
          {/* Logo & Tiêu đề */}
          <View style={styles.logoContainer}>
            <Image
              source={require("../assets/images/logo-lg.png")}
              style={styles.logo}
              resizeMode="contain"
            />
            <Text style={styles.title}>WASH - HUB</Text>
            <Text style={styles.subTitle}>VH Mall</Text>

            {/* Rating */}
            <View style={styles.ratingRow}>
              <FontAwesome5 name="star" size={16} color="#ffb800" />
              <Text style={styles.ratingText}>4.9</Text>
              <Text style={styles.reviewText}>(2.9k reviews)</Text>
            </View>

            {/* Nút Booking */}
            <TouchableOpacity
              style={styles.bookButton}
              onPress={() => router.push("/bookservice")}
            >
              <Text style={styles.bookButtonText}>Booking Services</Text>
            </TouchableOpacity>
          </View>

          {/* Thông tin chi tiết */}
          <View style={styles.infoSection}>
            {/* Address */}
            <View style={styles.infoRow}>
              <Ionicons name="location-outline" size={18} color="#ff9900" />
              <Text style={styles.infoLabel}>Address</Text>
              <MaterialIcons
                name="map"
                size={20}
                color="#333"
                style={styles.mapIcon}
              />
            </View>
            <Text style={styles.infoText}>
              11 Sư Vạn Hạnh, Phường 12, Quận 10, Hồ Chí Minh, Việt Nam
            </Text>

            <View style={styles.divider} />

            {/* Distances */}
            <View style={styles.infoRow}>
              <Ionicons name="navigate-outline" size={18} color="#ff9900" />
              <Text style={styles.infoLabel}>Distances</Text>
            </View>
            <Text style={styles.infoText}>2.3 km</Text>

            <View style={styles.divider} />

            {/* Working Hours */}
            <View style={styles.infoRow}>
              <Ionicons name="time-outline" size={18} color="#ff9900" />
              <Text style={styles.infoLabel}>Working Hours</Text>
            </View>
            <Text style={styles.infoText}>07:00 AM - 22:00 PM</Text>

            <View style={styles.divider} />

            {/* Phone */}
            <View style={styles.infoRow}>
              <Ionicons name="call-outline" size={18} color="#ff9900" />
              <Text style={styles.infoLabel}>Phone Number</Text>
            </View>
            <Text style={styles.infoText}>0123456789</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default DetailsAndBook;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff", 
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#000",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: {
    color: "#FCA311",
    fontSize: 16,
    fontWeight: "600",
  },
  scrollContent: {
    alignItems: "center",
    paddingBottom: 40,
  },
  card: {
    backgroundColor: "#fff", 
    width: "90%",
    borderRadius: 16,
    marginTop: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: 20,
  },
  logo: {
    width: 110,
    height: 70,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#000",
  },
  subTitle: {
    fontSize: 14,
    color: "#777",
    marginBottom: 6,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  ratingText: {
    fontSize: 14,
    color: "#000",
    fontWeight: "600",
    marginLeft: 5,
  },
  reviewText: {
    fontSize: 13,
    color: "#777",
    marginLeft: 4,
  },
  bookButton: {
    backgroundColor: "#ff9900",
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 30,
    marginTop: 10,
  },
  bookButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  infoSection: {
    marginTop: 10,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  infoLabel: {
    fontSize: 14,
    color: "#000",
    fontWeight: "600",
    marginLeft: 8,
  },
  infoText: {
    fontSize: 13,
    color: "#444",
    marginLeft: 26,
    marginBottom: 8,
  },
  mapIcon: {
    position: "absolute",
    right: -5,
    top: -2,
  },
  divider: {
    borderBottomColor: "#eee",
    borderBottomWidth: 1,
    marginVertical: 8,
  },
});
