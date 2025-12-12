import AsyncStorage from "@react-native-async-storage/async-storage";

const API_BASE = "https://wash-booking.onrender.com/api/v1";

export async function apiFetch(endpoint, options = {}) {
  let accessToken = await AsyncStorage.getItem("accessToken");

  // Gửi request ban đầu
  let response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: accessToken ? `Bearer ${accessToken}` : undefined,
      ...options.headers,
    },
  });

  // Nếu token hết hạn (401) → gọi refresh token
  if (response.status === 401) {
    const newAccessToken = await refreshAccessToken();
    if (newAccessToken) {
      // Gọi lại request sau khi refresh thành công
      response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${newAccessToken}`,
          ...options.headers,
        },
      });
    } else {
      console.warn("⚠️ Refresh token failed. Please log in again.");
    }
  }

  return response;
}

// Gọi API refresh token
async function refreshAccessToken() {
  const refreshToken = await AsyncStorage.getItem("refreshToken");
  if (!refreshToken) return null;

  try {
    const res = await fetch(`${API_BASE}/auth/refresh-token`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });

    const data = await res.json();

    if (res.ok && data.accessToken) {
      await AsyncStorage.setItem("accessToken", data.accessToken);
      if (data.refreshToken) {
        await AsyncStorage.setItem("refreshToken", data.refreshToken);
      }
      console.log("✅ Token refreshed");
      return data.accessToken;
    } else {
      console.log("❌ Refresh failed:", data);
      return null;
    }
  } catch (error) {
    console.error("Error refreshing token:", error);
    return null;
  }
}
export default {
  apiFetch,
};