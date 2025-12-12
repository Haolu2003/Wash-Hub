import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Image,
  ImageBackground,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from "react-native";
import Animated, { FadeInUp } from "react-native-reanimated";

export default function RegisterScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    email: "",
    username: "",
    fullname: "",
    password: "",
    confirmPassword: "",
    phone: "",
  });

  const [errors, setErrors] = useState({
    email: "",
    username: "",
    fullname: "",
    password: "",
    confirmPassword: "",
    phone: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // ======================
  // VALIDATION
  // ======================
  const validate = () => {
    let valid = true;
    const newErrors: any = {};

    if (!form.email.trim()) {
      newErrors.email = "Email is required.";
      valid = false;
    } else if (!/\S+@\S+\.\S+/.test(form.email)) {
      newErrors.email = "Invalid email format.";
      valid = false;
    }

    if (!form.username.trim()) {
      newErrors.username = "Username is required.";
      valid = false;
    } else if (form.username.length < 3) {
      newErrors.username = "Username must be at least 3 characters.";
      valid = false;
    }

    if (!form.fullname.trim()) {
      newErrors.fullname = "Full name is required.";
      valid = false;
    }

    if (!form.password.trim()) {
      newErrors.password = "Password is required.";
      valid = false;
    } else if (form.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters.";
      valid = false;
    }

    if (form.confirmPassword !== form.password) {
      newErrors.confirmPassword = "Passwords do not match.";
      valid = false;
    }

    if (!form.phone.trim()) {
      newErrors.phone = "Phone number is required.";
      valid = false;
    } else if (!/^[0-9]{9,11}$/.test(form.phone)) {
      newErrors.phone = "Invalid phone number.";
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  // ======================
  // HANDLE REGISTER
  // ======================
  const handleRegister = async () => {
    if (!validate()) return;

    setLoading(true);
    try {
      const response = await fetch(
        "https://wash-booking.onrender.com/api/v1/auth/register",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            Email: form.email,
            UserName: form.username,
            FullName: form.fullname,
            Password: form.password,
            ConfirmPassword: form.confirmPassword,
            PhoneNumber: form.phone,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        Alert.alert("Register Failed", data.message || "Something went wrong.");
        return;
      }

      Alert.alert("Success", "Account created successfully!");
      router.replace("/login");
    } catch (error) {
      Alert.alert("Network Error", "Please check your internet connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#FCA311" }}>
      {/* Background cố định */}
      <View style={styles.topBackground}>
        <Image
          source={require("../assets/images/background-lg.png")}
          style={styles.backgroundImage}
          resizeMode="cover"
        />
      </View>

      {/* Back button cố định */}
      <TouchableOpacity style={styles.backButton} onPress={() => router.push("/login")}>
        <Ionicons name="arrow-back" size={26} color="#fff" />
      </TouchableOpacity>

      {/* Logo cố định */}
      <Image
        source={require("../assets/images/logo-lg.png")}
        style={styles.logo}
      />

      {/* ScrollView chứa form */}
      <ScrollView
        style={{ flex: 1, width: "100%" }}
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInUp.duration(600)} style={styles.formBox}>
          <Text style={styles.title}>Sign up</Text>

          {/* Email */}
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={[styles.input, errors.email ? styles.inputError : null]}
            value={form.email}
            onChangeText={(v) => setForm({ ...form, email: v })}
            placeholder="Enter your email"
            placeholderTextColor="#999"
            keyboardType="email-address"
          />
          {errors.email ? <Text style={styles.errorText}>{errors.email}</Text> : null}

          {/* Username */}
          <Text style={styles.label}>User Name</Text>
          <TextInput
            style={[styles.input, errors.username ? styles.inputError : null]}
            value={form.username}
            onChangeText={(v) => setForm({ ...form, username: v })}
            placeholder="Choose a username"
            placeholderTextColor="#999"
          />
          {errors.username ? <Text style={styles.errorText}>{errors.username}</Text> : null}

          {/* Full name */}
          <Text style={styles.label}>Full Name</Text>
          <TextInput
            style={[styles.input, errors.fullname ? styles.inputError : null]}
            value={form.fullname}
            onChangeText={(v) => setForm({ ...form, fullname: v })}
            placeholder="Enter your full name"
            placeholderTextColor="#999"
          />
          {errors.fullname ? <Text style={styles.errorText}>{errors.fullname}</Text> : null}

          {/* Password */}
          <Text style={styles.label}>Password</Text>
          <View style={styles.passwordContainer}>
            <TextInput
              style={[styles.passwordInput, errors.password ? styles.inputError : null]}
              value={form.password}
              onChangeText={(v) => setForm({ ...form, password: v })}
              placeholder="Enter your password"
              placeholderTextColor="#999"
              secureTextEntry={!showPassword}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Ionicons
                name={showPassword ? "eye-off-outline" : "eye-outline"}
                size={22}
                color="#666"
              />
            </TouchableOpacity>
          </View>
          {errors.password ? <Text style={styles.errorText}>{errors.password}</Text> : null}

          {/* Confirm password */}
          <Text style={styles.label}>Confirm Password</Text>
          <View style={styles.passwordContainer}>
            <TextInput
              style={[
                styles.passwordInput,
                errors.confirmPassword ? styles.inputError : null,
              ]}
              value={form.confirmPassword}
              onChangeText={(v) => setForm({ ...form, confirmPassword: v })}
              placeholder="Re-enter your password"
              placeholderTextColor="#999"
              secureTextEntry={!showConfirmPassword}
            />
            <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
              <Ionicons
                name={showConfirmPassword ? "eye-off-outline" : "eye-outline"}
                size={22}
                color="#666"
              />
            </TouchableOpacity>
          </View>
          {errors.confirmPassword ? (
            <Text style={styles.errorText}>{errors.confirmPassword}</Text>
          ) : null}

          {/* Phone */}
          <Text style={styles.label}>Phone Number</Text>
          <TextInput
            style={[styles.input, errors.phone ? styles.inputError : null]}
            value={form.phone}
            onChangeText={(v) => setForm({ ...form, phone: v })}
            placeholder="Enter your phone number"
            placeholderTextColor="#999"
            keyboardType="phone-pad"
          />
          {errors.phone ? <Text style={styles.errorText}>{errors.phone}</Text> : null}

          {/* BUTTON */}
          <TouchableOpacity
            style={styles.registerButton}
            onPress={handleRegister}
            disabled={loading}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.registerText}>Sign Up Now</Text>}
          </TouchableOpacity>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have account? </Text>
            <TouchableOpacity onPress={() => router.push("/login")}>
              <Text style={styles.loginText}>Login</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  topBackground: {
    height: 230,
    width: "100%",
  },
  backgroundImage: { width: "100%", height: "100%" },

  backButton: {
    position: "absolute",
    top: 40,
    left: 20,
    zIndex: 20,
  },

  logo: {
    width: 170,
    height: 80,
    resizeMode: "contain",
    alignSelf: "center",
    marginTop: -130,
    zIndex: 10,
  },

  scrollContainer: {
    alignItems: "center",
    paddingTop: 10,
    paddingBottom: 70,
  },

  formBox: {
    backgroundColor: "#fff",
    width: "90%",
    maxWidth: 500,
    borderRadius: 22,
    padding: 25,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 6,
    marginTop: 10,
  },

  title: { fontSize: 26, fontWeight: "bold", marginBottom: 15 },

  label: {
    fontSize: 14,
    fontWeight: "500",
    marginTop: 12,
  },

  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 6,
    fontSize: 14,
  },

  inputError: { borderColor: "#FF3B30" },

  errorText: { color: "#FF3B30", fontSize: 12, marginTop: 4 },

  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    marginTop: 6,
    paddingHorizontal: 12,
  },

  passwordInput: { flex: 1, borderWidth: 0, paddingVertical: 10, fontSize: 14 },

  registerButton: {
    backgroundColor: "#FF8C00",
    borderRadius: 8,
    marginTop: 30,
    paddingVertical: 14,
    alignItems: "center",
  },

  registerText: { color: "#fff", fontSize: 16, fontWeight: "600" },

  footer: { flexDirection: "row", justifyContent: "center", marginTop: 20 },

  footerText: { color: "#444" },

  loginText: { color: "#007BFF", fontWeight: "600" },
});
