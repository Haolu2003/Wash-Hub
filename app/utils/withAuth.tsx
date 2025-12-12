import React, { useEffect, useState } from "react";
import { View, ActivityIndicator, Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";

export default function withAuth(
  WrappedComponent: React.ComponentType<any>,
  allowedRoles: string[] = [] // Ví dụ: ["ADMIN"] hoặc ["STAFF", "ADMIN"]
) {
  return function AuthWrapper(props: any) {
    const router = useRouter();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
      const checkAuth = async () => {
        try {
          const token = await AsyncStorage.getItem("accessToken");
          const profile = await AsyncStorage.getItem("userProfile");
          const user = profile ? JSON.parse(profile) : null;

          if (!token || !user) {
            Alert.alert("⚠️ Session expired", "Please log in again.");
            router.replace("/login");
            return;
          }

          // Kiểm tra role
          const role = user.role?.toUpperCase() || "";
          if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
            Alert.alert(
              "Access Denied",
              "You do not have permission to access this page."
            );
            router.replace("/login");
            return;
          }
        } catch (err) {
          console.error("Auth check error:", err);
          Alert.alert("Error", "Unable to verify authentication.");
          router.replace("/login");
        } finally {
          setLoading(false);
        }
      };

      checkAuth();
    }, []);

    if (loading) {
      return (
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: "#fff",
          }}
        >
          <ActivityIndicator size="large" color="#FCA311" />
        </View>
      );
    }

    return <WrappedComponent {...props} />;
  };
}
