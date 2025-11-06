import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { signOut } from "firebase/auth";
import React, { useState } from "react";
import {
  Alert,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { auth } from "../firebaseConfig";

const SettingsScreen = () => {
  const router = useRouter();
  const [isDarkMode, setIsDarkMode] = useState(false);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      // Listener ở _layout sẽ tự động chuyển hướng về trang login
    } catch (error) {
      console.error("Error signing out: ", error);
      Alert.alert("Error", "Could not sign out. Please try again.");
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={28} color="#333" />
        </Pressable>
        <Text style={styles.title}>Settings</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        {/* My Account Section */}
        <Text style={styles.sectionTitle}>My Account</Text>
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Email</Text>
          <Text style={styles.cardValue}>{auth.currentUser?.email}</Text>
        </View>

        {/* App Preferences Section */}
        <Text style={styles.sectionTitle}>App Preferences</Text>
        <TouchableOpacity onPress={() => router.push("/upgrade")}>
          <View style={styles.card}>
            <Ionicons name="ribbon" size={24} color="#EAB308" />
            <View style={styles.cardTextContainer}>
              <Text style={styles.vipTitle}>VIP Plan</Text>
              <Text style={styles.vipSubtitle}>25.000đ/month</Text>
            </View>
            <Ionicons name="chevron-forward" size={22} color="#ccc" />
          </View>
        </TouchableOpacity>

        {/* Other Section */}
        <Text style={styles.sectionTitle}>Other</Text>
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Appearance</Text>
          <View style={styles.appearanceContainer}>
            <Text style={styles.darkModeText}>Dark Mode</Text>
            <Switch
              trackColor={{ false: "#767577", true: "#D32F2F" }}
              thumbColor={isDarkMode ? "#f4f3f4" : "#f4f3f4"}
              onValueChange={() =>
                setIsDarkMode((previousState) => !previousState)
              }
              value={isDarkMode}
            />
          </View>
        </View>

        <TouchableOpacity style={styles.link}>
          <Text style={styles.linkText}>Privacy Policy</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.link}>
          <Text style={styles.linkText}>Terms and Service</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Sign Out Button */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
          <Text style={styles.signOutButtonText}>Sign Out</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#f8f5f2",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    paddingTop: 10,
    paddingBottom: 10,
  },
  backButton: {
    padding: 5,
  },
  title: {
    fontSize: 36, // Giảm kích thước font một chút
    fontFamily: "serif",
    fontWeight: "bold",
    color: "#333",
  },
  container: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#888",
    marginTop: 25,
    marginBottom: 10,
    textTransform: "uppercase",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    // Bỏ shadow để giao diện phẳng và sạch hơn
  },
  cardLabel: {
    fontSize: 16,
    color: "#333",
    flex: 1, // Để chiếm không gian còn lại
  },
  cardValue: {
    fontSize: 16,
    color: "#888",
  },
  cardTextContainer: {
    marginLeft: 15,
    flex: 1,
  },
  vipTitle: {
    fontSize: 16,
    fontWeight: "bold",
  },
  vipSubtitle: {
    color: "#666",
    marginTop: 2,
  },
  appearanceContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  darkModeText: {
    color: "#555",
    marginRight: 8,
  },
  link: {
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
    backgroundColor: "#fff",
    paddingHorizontal: 20,
  },
  linkText: {
    fontSize: 16,
    color: "#333",
  },
  footer: {
    padding: 20,
    paddingTop: 10,
    backgroundColor: "#f8f5f2",
  },
  signOutButton: {
    backgroundColor: "#D32F2F",
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
  },
  signOutButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
});

export default SettingsScreen;
