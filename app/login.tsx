import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({ email: "", password: "", login: "" });
  const [loading, setLoading] = useState(false);

  // ============================
  // LOAD REMEMBERED LOGIN
  // ============================
  useEffect(() => {
    const loadRemembered = async () => {
      const savedEmail = await AsyncStorage.getItem("savedEmail");
      const savedPassword = await AsyncStorage.getItem("savedPassword");
      const savedRemember = await AsyncStorage.getItem("rememberMe");

      if (savedRemember === "true" && savedEmail && savedPassword) {
        setEmail(savedEmail);
        setPassword(savedPassword);
        setRemember(true);
      }
    };

    loadRemembered();
  }, []);

  // ============================
  // VALIDATION
  // ============================
  const validate = () => {
    let valid = true;
    let newErrors = { email: "", password: "", login: "" };

    if (!email.trim()) {
      newErrors.email = "Please enter your email or username.";
      valid = false;
    }

    if (!password.trim()) {
      newErrors.password = "Password cannot be empty.";
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  // ============================
  // LOGIN API
  // ============================
  const handleLogin = async () => {
    if (!validate()) return;

    try {
      setLoading(true);

      const response = await fetch(
        "https://wash-booking.onrender.com/api/v1/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            usernameOrEmail: email,
            password: password,
          }),
        }
      );

      const data = await response.json();
      console.log("🔹 Login Response:", data);

      if (response.ok && data.accessToken) {
        // SAVE REMEMBER ME DATA
        if (remember) {
          await Promise.all([
            AsyncStorage.setItem("savedEmail", email),
            AsyncStorage.setItem("savedPassword", password),
            AsyncStorage.setItem("rememberMe", "true"),
          ]);
        } else {
          await Promise.all([
            AsyncStorage.removeItem("savedEmail"),
            AsyncStorage.removeItem("savedPassword"),
            AsyncStorage.setItem("rememberMe", "false"),
          ]);
        }

        // SAVE TOKENS
        await Promise.all([
          AsyncStorage.setItem("accessToken", data.accessToken),
          AsyncStorage.setItem("refreshToken", data.refreshToken),
          AsyncStorage.setItem(
            "userProfile",
            JSON.stringify(data.userProfileDTO)
          ),
        ]);

        Alert.alert("Login Successful", "Welcome back!");

        const role = data?.userProfileDTO?.role?.toUpperCase();
        let redirect = "/(tabs)/home";

        if (role === "ADMIN") redirect = "/admin/dashboardadmin";
        if (role === "STAFF") redirect = "/staff/dashboardstaff";

        setTimeout(() => router.replace(redirect), 200);
      } else {
        setErrors((prev) => ({
          ...prev,
          login: data?.message || "Incorrect username or password.",
        }));
      }
    } catch (error) {
      console.error("Login Error:", error);
      Alert.alert("Network Error", "Unable to reach server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{ flex: 1, backgroundColor: "#FCA311" }}
    >
      <View style={styles.fullScreenWrapper}>
        <View style={styles.topBackground}>
          <Image
            source={require("../assets/images/background-lg.png")}
            style={styles.backgroundImage}
            resizeMode="cover"
          />
        </View>

        <View style={styles.container}>
          {/* Back Button */}
          <Animated.View
            entering={FadeInDown.duration(500)}
            style={styles.backBtnContainer}
          >
            <TouchableOpacity onPress={() => router.push("/(tabs)/home")}>
              <Ionicons name="arrow-back" size={26} color="#fff" />
            </TouchableOpacity>
          </Animated.View>

          {/* Logo */}
          <Animated.Image
            entering={FadeInDown.delay(200).duration(600)}
            source={require("../assets/images/logo-lg.png")}
            style={styles.logo}
            resizeMode="contain"
          />

          {/* Form */}
          <Animated.View entering={FadeInUp.duration(600)} style={styles.formBox}>
            <Text style={styles.title}>Log in</Text>

            {/* Email */}
            <Text style={styles.label}>Email or User name</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Enter your email"
              placeholderTextColor="#999"
              style={[styles.input, errors.email && styles.inputError]}
            />
            {errors.email ? (
              <Text style={styles.errorText}>{errors.email}</Text>
            ) : null}

            {/* Password */}
            <Text style={styles.label}>Password</Text>
            <View style={styles.passwordWrapper}>
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Enter your password"
                placeholderTextColor="#999"
                secureTextEntry={!showPassword}
                style={[styles.input, styles.passwordInput, errors.password && styles.inputError]}
              />

              {/* Toggle show/hide */}
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => setShowPassword(!showPassword)}
              >
                <Ionicons
                  name={showPassword ? "eye-off" : "eye"}
                  size={22}
                  color="#555"
                />
              </TouchableOpacity>
            </View>

            {errors.password ? (
              <Text style={styles.errorText}>{errors.password}</Text>
            ) : null}

            {/* LOGIN ERROR */}
            {errors.login ? (
              <Text style={[styles.errorText, { marginTop: 8 }]}>
                {errors.login}
              </Text>
            ) : null}

            {/* Remember me */}
            <TouchableOpacity
              style={styles.rememberRow}
              onPress={() => setRemember(!remember)}
            >
              <Ionicons
                name={remember ? "checkbox" : "square-outline"}
                size={22}
                color="#FF8C00"
              />
              <Text style={styles.rememberText}>Remember me</Text>
            </TouchableOpacity>

            {/* Login Button */}
            <TouchableOpacity
              style={styles.loginButton}
              onPress={handleLogin}
              disabled={loading}
            >
              <Text style={styles.loginText}>
                {loading ? "Logging in..." : "Log in"}
              </Text>
            </TouchableOpacity>

            {/* Footer */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>Don’t have an account? </Text>
              <TouchableOpacity onPress={() => router.push("/register")}>
                <Text style={styles.registerText}>Register Now</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fullScreenWrapper: {
    flex: 1,
    backgroundColor: "#FCA311",
  },

  topBackground: {
    height: 200,
    width: "100%",
  },

  backgroundImage: {
    width: "100%",
    height: "100%",
  },

  container: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    backgroundColor: "#FCA311",
    paddingTop: 20,
  },

  backBtnContainer: {
    position: "absolute",
    top: -180,
    left: 20,
    backgroundColor: "rgba(0,0,0,0.3)",
    padding: 6,
    borderRadius: 20,
    zIndex: 10,
  },

  logo: {
    width: 180,
    height: 90,
    marginTop: -150,
  },

  formBox: {
    marginTop: 20,
    backgroundColor: "#fff",
    width: "90%",
    borderRadius: 25,
    padding: 25,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 6,
  },

  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 15,
  },

  label: {
    marginTop: 10,
    fontSize: 14,
    fontWeight: "500",
  },

  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 10,
    marginTop: 6,
    fontSize: 14,
  },

  inputError: {
    borderColor: "#FF3B30",
  },

  errorText: {
    fontSize: 12,
    color: "#FF3B30",
    marginTop: 4,
  },

  passwordWrapper: {
    position: "relative",
  },

  passwordInput: {
    paddingRight: 40,
  },

  eyeIcon: {
    position: "absolute",
    right: 10,
    top: 15,
  },

  rememberRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
  },

  rememberText: {
    marginLeft: 8,
    fontSize: 14,
    color: "#444",
  },

  loginButton: {
    backgroundColor: "#FF8C00",
    padding: 12,
    borderRadius: 8,
    marginTop: 20,
    alignItems: "center",
  },

  loginText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },

  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 18,
  },

  footerText: {
    color: "#444",
  },

  registerText: {
    color: "#007BFF",
    fontWeight: "700",
  },
});
