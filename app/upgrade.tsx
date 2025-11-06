import { FontAwesome, Ionicons } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const UpgradeScreen = () => {
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleConfirmPayment = () => {
    if (isProcessing) return;

    setIsProcessing(true);

    // Giả lập quá trình xử lý thanh toán trong 5 giây
    setTimeout(() => {
      Alert.alert(
        "Thanh toán thành công",
        "Cảm ơn bạn đã nâng cấp lên gói VIP!",
        [
          {
            text: "OK",
            onPress: () => {
              // Quay về trang chủ, thay thế màn hình hiện tại
              router.replace("/(home)");
            },
          },
        ]
      );
      setIsProcessing(false);
    }, 5000);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Stack.Screen options={{ headerShown: false }} />
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={28} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Upgrade to VIP</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        {/* VIP Plan Card */}
        <View style={[styles.card, styles.vipCard]}>
          <FontAwesome
            name={"crown" as any} // Thêm 'as any' để bỏ qua kiểm tra kiểu của TypeScript
            size={24}
            color="#fff"
          />
          <View style={styles.vipTextContainer}>
            <Text style={styles.vipTitle}>VIP Premium Plan</Text>
            <Text style={styles.vipSubtitle}>
              Unlock exclusive recipes & features!
            </Text>
            <Text style={styles.vipPrice}>25.000đ/month</Text>
          </View>
        </View>

        {/* Payment Method Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Payment Method</Text>
          <Image
            source={{
              uri: "https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=Example",
            }} // Placeholder QR Code
            style={styles.qrCode}
          />
          <Text style={styles.scanText}>
            Scan to Pay with Mobile Banking App
          </Text>
        </View>

        {/* Bank Details Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Bank Transfer Details</Text>
          <View style={styles.bankRow}>
            <Text style={styles.bankLabel}>Bank:</Text>
            <Text style={styles.bankValue}>MB Bank</Text>
          </View>
          <View style={styles.bankRow}>
            <Text style={styles.bankLabel}>Account Number:</Text>
            <Text style={styles.bankValue}>PHAN PHUOC HIEU</Text>
          </View>
          <View style={styles.bankRow}>
            <Text style={styles.bankLabel}>Amount:</Text>
            <Text style={styles.bankValue}>25.000đ</Text>
          </View>
          <Text style={styles.bankNote}>
            Include your username "hieu" in transfer description
          </Text>
        </View>

        {/* Confirm Button */}
        <TouchableOpacity
          style={[styles.confirmButton, isProcessing && styles.disabledButton]}
          onPress={handleConfirmPayment}
          disabled={isProcessing}
        >
          {isProcessing ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.confirmButtonText}>Confirm Payment</Text>
          )}
        </TouchableOpacity>

        <Text style={styles.policyText}>
          By subscribing you agree to our Terms and Privacy Policy
        </Text>
      </ScrollView>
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
    paddingVertical: 10,
    backgroundColor: "#f8f5f2",
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    fontFamily: "serif",
  },
  container: {
    padding: 20,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 3,
  },
  vipCard: {
    backgroundColor: "#d4af37", // Gold color
    flexDirection: "row",
    alignItems: "center",
  },
  vipTextContainer: {
    marginLeft: 15,
  },
  vipTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
  },
  vipSubtitle: {
    fontSize: 14,
    color: "#fff",
    marginTop: 2,
  },
  vipPrice: {
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
    marginTop: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
    textAlign: "center",
  },
  qrCode: {
    width: 150,
    height: 150,
    alignSelf: "center",
  },
  scanText: {
    textAlign: "center",
    marginTop: 10,
    color: "#666",
  },
  bankRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  bankLabel: {
    fontSize: 16,
    color: "#666",
  },
  bankValue: {
    fontSize: 16,
    fontWeight: "600",
  },
  bankNote: {
    marginTop: 15,
    textAlign: "center",
    fontSize: 13,
    color: "#888",
    fontStyle: "italic",
  },
  confirmButton: {
    backgroundColor: "#D32F2F",
    padding: 18,
    borderRadius: 15,
    alignItems: "center",
    marginTop: 10,
  },
  disabledButton: {
    backgroundColor: "#aaa",
  },
  confirmButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  policyText: {
    textAlign: "center",
    marginTop: 15,
    color: "#999",
    fontSize: 12,
  },
});

export default UpgradeScreen;
