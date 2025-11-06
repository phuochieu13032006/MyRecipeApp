import { initializeApp } from "firebase/app";
import { Auth, getAuth } from "firebase/auth"; // Import các kiểu dữ liệu chung
import { getFirestore } from "firebase/firestore";
import { Platform } from "react-native";

const firebaseConfig = {
  apiKey: "AIzaSyB0rDDK9oKmY3DrkUUNfhiz8eRsj63dy3Y",
  authDomain: "myrecipeapp-27666.firebaseapp.com",
  projectId: "myrecipeapp-27666",
  storageBucket: "myrecipeapp-27666.firebasestorage.app",
  messagingSenderId: "155724907631",
  appId: "1:155724907631:web:6440fcf89721ca1378b99a",
  measurementId: "G-K3Q81177VM",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Khai báo biến auth ở đây
let auth: Auth;

// Logic điều kiện để xử lý từng nền tảng một cách tường minh
if (Platform.OS === "web") {
  // --- Cấu hình cho WEB ---
  // Trên web, chúng ta chỉ cần getAuth là đủ, nó tự động dùng indexedDB
  auth = getAuth(app);
} else {
  // --- Cấu hình cho DI ĐỘNG (Android, iOS) ---
  // Chúng ta sẽ import các hàm dành riêng cho di động ngay BÊN TRONG khối else này
  // để môi trường web không bao giờ "nhìn thấy" chúng.
  const {
    getReactNativePersistence,
    initializeAuth,
  } = require("firebase/auth");
  const ReactNativeAsyncStorage =
    require("@react-native-async-storage/async-storage").default;

  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(ReactNativeAsyncStorage),
  });
}

// Xuất ra các biến đã được khởi tạo đúng cách
export { auth, db };
