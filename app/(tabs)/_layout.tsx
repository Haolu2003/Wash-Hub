import React from "react";
import { View, TouchableOpacity, Text, StyleSheet } from "react-native";
import { Tabs, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function TabsLayout() {
  const router = useRouter();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
      }}
      tabBar={() => <CustomTabBar router={router} />}
    >
      <Tabs.Screen name="home" />
      <Tabs.Screen name="book" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}

function CustomTabBar({ router }: { router: any }) {
  return (
    <View style={styles.tabContainer}>
      {/* Home */}
      <TouchableOpacity
        style={styles.tabButton}
        onPress={() => router.replace("/(tabs)/home")}
      >
        <Ionicons name="home-outline" size={24} color="#000" />
        <Text style={styles.tabLabel}>Home</Text>
      </TouchableOpacity>

      {/* Giữ khoảng trống giữa để nút giữa không đè */}
      <View style={{ width: 80 }} />

      {/* Profile */}
      <TouchableOpacity
        style={styles.tabButton}
        onPress={() => router.replace("/(tabs)/profile")}
      >
        <Ionicons name="person-outline" size={24} color="#000" />
        <Text style={styles.tabLabel}>Profile</Text>
      </TouchableOpacity>

      {/* Center Button */}
      <View style={styles.centerWrapper}>
        <TouchableOpacity
          style={styles.centerButton}
          onPress={() => router.replace("/(tabs)/book")}
        >
          <Ionicons name="location-outline" size={30} color="#FFB300" />
        </TouchableOpacity>
        <Text style={styles.centerLabel}>Book Now</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tabContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 75,
    backgroundColor: "#FFB300",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingHorizontal: 35,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    elevation: 10,
  },
  tabButton: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
  },
  tabLabel: {
    fontSize: 12,
    color: "#000",
    marginTop: 3,
    fontWeight: "500",
  },
  centerWrapper: {
    alignItems: "center",
    justifyContent: "center",
    position: "absolute",
    bottom: 25, // đẩy nút lên
    alignSelf: "center",
  },
  centerButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
    elevation: 8,
  },
  centerLabel: {
    color: "#000",
    fontSize: 12,
    marginTop: 8,
    fontWeight: "500",
  },
});
