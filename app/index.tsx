import { AntDesign, FontAwesome } from "@expo/vector-icons";
import { Link } from "expo-router"; // Thêm router
import { signInWithEmailAndPassword } from "firebase/auth"; // Import hàm đăng nhập
import React, { useState } from "react";
import {
  Alert,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { auth } from "../firebaseConfig"; // Import auth

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // Hàm xử lý đăng nhập
  const handleSignIn = async () => {
    if (!email || !password) {
      Alert.alert("Lỗi", "Vui lòng nhập email và mật khẩu.");
      return;
    }
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      // Đăng nhập thành công, Firebase sẽ tự động lưu session
      // Tự động chuyển hướng sẽ được xử lý ở _layout.tsx
    } catch (error: any) {
      console.error(error);
      let errorMessage = "Email hoặc mật khẩu không chính xác.";
      if (error.code === "auth/user-not-found") {
        errorMessage = "Tài khoản không tồn tại.";
      } else if (error.code === "auth/wrong-password") {
        errorMessage = "Mật khẩu không chính xác.";
      }
      Alert.alert("Lỗi đăng nhập", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <FontAwesome name="envelope-o" size={50} color="#604C4C" />
      </View>
      <Text style={styles.welcomeText}>Welcome Back</Text>
      <Link href="/forgot_password" asChild>
        <TouchableOpacity>
          <Text style={styles.forgotPassword}>Forgot Password?</Text>
        </TouchableOpacity>
      </Link>

      {/* Kết nối TextInput với state */}
      <View style={styles.inputContainer}>
        <TextInput
          placeholder="Email"
          style={styles.input}
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />
        <AntDesign
          name="lock"
          size={24}
          color="#999"
          style={{ marginLeft: 10 }}
        />
      </View>
      <View style={styles.inputContainer}>
        <TextInput
          placeholder="Password"
          style={styles.input}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />
        <AntDesign
          name="lock"
          size={24}
          color="#999"
          style={{ marginLeft: 10 }}
        />
      </View>

      {/* Kết nối nút bấm với hàm handleSignIn */}
      <TouchableOpacity
        style={styles.signInButton}
        onPress={handleSignIn}
        disabled={loading}
      >
        <Text style={styles.signInButtonText}>
          {loading ? "Đang xử lý..." : "Sign In"}
        </Text>
      </TouchableOpacity>

      {/* ... Phần còn lại giữ nguyên ... */}
      <View style={styles.dividerContainer}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>or continue with</Text>
        <View style={styles.dividerLine} />
      </View>
      <View style={styles.socialLoginContainer}>
        <TouchableOpacity style={styles.socialButton}>
          <AntDesign name="google" size={30} color="#DB4437" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.socialButton}>
          <FontAwesome name="facebook-square" size={30} color="#4267B2" />
        </TouchableOpacity>
      </View>
      <View style={styles.signupContainer}>
        <Text style={styles.signupText}>Don't have an account? </Text>
        <Link href="/signup" asChild>
          <TouchableOpacity>
            <Text style={styles.signupLink}>Sign Up</Text>
          </TouchableOpacity>
        </Link>
      </View>
    </SafeAreaView>
  );
}

// ... styles giữ nguyên như cũ ...
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FDFCF8",
    paddingHorizontal: 25,
    justifyContent: "center",
  },
  header: {
    alignItems: "center",
    marginBottom: 40,
  },
  welcomeText: {
    textAlign: "center",
    fontSize: 40,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 10,
    fontFamily: "serif",
  },
  forgotPassword: {
    textAlign: "right",
    color: "#666",
    marginBottom: 30,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E57373",
    borderRadius: 12,
    marginBottom: 15,
    paddingHorizontal: 15,
  },
  input: {
    flex: 1,
    height: 55,
    fontSize: 16,
    outline: "none",
  },
  signInButton: {
    backgroundColor: "#D32F2F",
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
    marginBottom: 30,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.23,
    shadowRadius: 2.62,
    elevation: 4,
  },
  signInButtonText: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "bold",
  },
  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#DDD",
  },
  dividerText: {
    marginHorizontal: 10,
    color: "#888",
  },
  socialLoginContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 30,
  },
  socialButton: {
    borderWidth: 1,
    borderColor: "#DDD",
    borderRadius: 50,
    width: 65,
    height: 65,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 12,
  },
  signupContainer: {
    flexDirection: "row",
    justifyContent: "center",
  },
  signupText: {
    color: "#666",
    fontSize: 15,
  },
  signupLink: {
    color: "#D32F2F",
    fontWeight: "bold",
    fontSize: 15,
  },
});
