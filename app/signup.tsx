import { AntDesign, FontAwesome } from "@expo/vector-icons";
import { Link, router } from "expo-router";
import React, { useState } from "react"; // Thêm useState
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

// Import các hàm cần thiết từ Firebase
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth } from "../firebaseConfig"; // Import auth từ file config

export default function SignUpScreen() {
  // Tạo state để lưu trữ giá trị người dùng nhập
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false); // Thêm state loading

  // Hàm xử lý đăng ký
  const handleSignUp = async () => {
    if (!fullName || !email || !password) {
      Alert.alert("Lỗi", "Vui lòng nhập đầy đủ thông tin.");
      return;
    }
    setLoading(true);
    try {
      // Tạo user bằng email và password
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      // Cập nhật tên hiển thị cho user vừa tạo
      if (userCredential.user) {
        await updateProfile(userCredential.user, {
          displayName: fullName,
        });
      }

      Alert.alert("Thành công", "Đăng ký tài khoản thành công!");
      router.replace("/"); // Tự động chuyển về trang đăng nhập sau khi đăng ký
    } catch (error: any) {
      console.error(error);
      Alert.alert("Lỗi đăng ký", error.message);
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
      <Text style={styles.welcomeText}>Create Account</Text>

      {/* Kết nối TextInput với state */}
      <View style={styles.inputContainer}>
        <TextInput
          placeholder="Full Name"
          style={styles.input}
          value={fullName}
          onChangeText={setFullName}
        />
        <AntDesign
          name="user"
          size={24}
          color="#999"
          style={styles.inputIcon}
        />
      </View>
      <View style={styles.inputContainer}>
        <TextInput
          placeholder="Email"
          style={styles.input}
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />
        <FontAwesome
          name="envelope-o"
          size={20}
          color="#999"
          style={styles.inputIcon}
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
          style={styles.inputIcon}
        />
      </View>

      {/* Kết nối nút bấm với hàm handleSignUp */}
      <TouchableOpacity
        style={styles.signUpButton}
        onPress={handleSignUp}
        disabled={loading}
      >
        <Text style={styles.signInButtonText}>
          {loading ? "Đang xử lý..." : "Sign Up"}
        </Text>
      </TouchableOpacity>

      {/* ... (Phần còn lại của giao diện giữ nguyên) ... */}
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
        <Text style={styles.signupText}>Already have an account? </Text>
        <Link href="/" asChild>
          <TouchableOpacity>
            <Text style={styles.signupLink}>Sign In</Text>
          </TouchableOpacity>
        </Link>
      </View>
    </SafeAreaView>
  );
}

// Styles giữ nguyên như cũ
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
    marginBottom: 30,
    fontFamily: "serif",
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
  inputIcon: {
    marginLeft: 10,
  },
  signUpButton: {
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
