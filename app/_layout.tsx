// File: app/_layout.tsx (Đã được cập nhật đầy đủ)

import { Stack, router } from "expo-router";
import { onAuthStateChanged } from "firebase/auth";
import { useEffect } from "react";
import { auth } from "../firebaseConfig";
// *** THÊM VÀO: Import các Provider ***
import { FavoritesProvider } from "../context/FavoritesContext";
import { MealPlanProvider } from "../context/MealPlanContext";

import { CookedRecipesProvider } from "../context/CookedRecipesContext";
import { ReviewsProvider } from "../context/ReviewsContext";
export default function RootLayout() {
  // Logic kiểm tra đăng nhập của bạn được giữ nguyên
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        router.replace("/(home)");
      } else {
        router.replace("/");
      }
    });
    return () => unsubscribe();
  }, []);

  return (
    // *** THÊM VÀO: Bọc toàn bộ ứng dụng bằng các Provider ***
    // Bằng cách này, tất cả các màn hình (kể cả addMeal) đều có thể truy cập dữ liệu.
    <FavoritesProvider>
      <MealPlanProvider>
        <CookedRecipesProvider>
          <ReviewsProvider>
            <Stack>
              {/* Các màn hình cũ của bạn được giữ nguyên */}
              <Stack.Screen name="index" options={{ headerShown: false }} />
              <Stack.Screen name="signup" options={{ headerShown: false }} />
              <Stack.Screen
                name="forgot_password"
                options={{ headerShown: false }}
              />
              <Stack.Screen name="(home)" options={{ headerShown: false }} />
              <Stack.Screen
                name="settings"
                options={{ headerShown: false, presentation: "modal" }}
              />
              {/* *** THÊM VÀO: Khai báo các màn hình ngoài tab để chúng được Provider bao bọc *** */}
              <Stack.Screen
                name="addMeal"
                options={{
                  headerShown: false,
                  presentation: "modal", // Hiệu ứng trượt từ dưới lên đẹp mắt
                }}
              />
              <Stack.Screen
                name="recipe/[id]"
                options={{ headerShown: false }}
              />{" "}
              <Stack.Screen
                name="upgrade"
                options={{ headerShown: false, presentation: "modal" }}
              />
            </Stack>
          </ReviewsProvider>
        </CookedRecipesProvider>
      </MealPlanProvider>
    </FavoritesProvider>
  );
}
