// File: app/forgot_password.tsx (Phiên bản hoàn chỉnh)

import { FontAwesome } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { sendPasswordResetEmail } from "firebase/auth";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { auth } from "../firebaseConfig"; // Import auth từ file config

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  // Hàm xử lý logic chính
  const handleResetPassword = async () => {
    // Kiểm tra xem người dùng đã nhập email chưa
    if (!email.trim()) {
      Alert.alert("Input required", "Please enter your email address.");
      return;
    }

    setLoading(true); // Bắt đầu quá trình, bật loading
    try {
      // Gọi hàm của Firebase để gửi email reset
      await sendPasswordResetEmail(auth, email);
      console.log("Firebase call to send password reset email was successful!");

      // Thông báo thành công cho người dùng
      Alert.alert(
        "Check your email",
        `A password reset link has been sent to ${email}. Please also check your spam folder.`
      );
      router.back(); // Quay lại trang đăng nhập sau khi gửi thành công
    } catch (error: any) {
      console.error("Firebase sendPasswordResetEmail failed:", error);
      // Xử lý các lỗi thường gặp
      if (error.code === "auth/user-not-found") {
        Alert.alert("Error", "This email address is not registered.");
      } else {
        Alert.alert(
          "Error",
          "Could not send reset link. Please check the email address and try again."
        );
      }
    } finally {
      setLoading(false); // Kết thúc quá trình, tắt loading
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <FontAwesome name="envelope-o" size={60} color="#555" />
        <Text style={styles.title}>Forgot Password</Text>
        <Text style={styles.subtitle}>
          Enter your email address and we will send you a link to reset your
          password.
        </Text>

        {/* Ô nhập liệu Email */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>

        {/* Nút gửi link */}
        <TouchableOpacity
          style={styles.button}
          onPress={handleResetPassword}
          disabled={loading} // Vô hiệu hóa nút khi đang tải
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Send Reset Link</Text>
          )}
        </TouchableOpacity>

        {/* Nút quay lại */}
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Text style={styles.backButtonText}>Back to Sign In</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
    justifyContent: "center",
  },
  content: {
    paddingHorizontal: 30,
    alignItems: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#333",
    marginTop: 20,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginBottom: 40,
  },
  inputContainer: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#ddd",
    marginBottom: 20,
    paddingHorizontal: 15,
  },
  input: {
    height: 50,
    fontSize: 16,
  },
  button: {
    width: "100%",
    backgroundColor: "#D32F2F",
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    height: 50,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  backButton: {
    marginTop: 20,
  },
  backButtonText: {
    color: "#D32F2F",
    fontSize: 16,
  },
});
