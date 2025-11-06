// File: app/(home)/_layout.tsx (Đã được dọn dẹp)

import {
  FontAwesome,
  Ionicons,
  MaterialCommunityIcons,
} from "@expo/vector-icons";
import { Tabs } from "expo-router";
import React from "react";
// *** XÓA BỎ: Các dòng import Provider ở đây ***

export default function TabLayout() {
  return (
    // *** XÓA BỎ: Các thẻ <FavoritesProvider> và <MealPlanProvider> ***
    // Bây giờ file này chỉ còn làm nhiệm vụ định nghĩa các Tab
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#D32F2F",
        tabBarInactiveTintColor: "#888",
        tabBarStyle: {
          // Các styles cũ của bạn có thể ở đây
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          headerShown: false,
          tabBarIcon: ({ color }) => (
            <FontAwesome size={28} name="home" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="discover"
        options={{
          title: "Discover",
          headerShown: false,
          tabBarIcon: ({ color }) => (
            <FontAwesome size={28} name="search" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="love"
        options={{
          title: "Love",
          headerShown: false,
          tabBarIcon: ({ color }) => (
            <FontAwesome size={28} name="heart" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="mealplan"
        options={{
          title: "Meal Plan",
          headerShown: false,
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons
              name="silverware-fork-knife"
              size={28}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          headerShown: false,
          tabBarIcon: ({ color }) => (
            <Ionicons name="person" size={28} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
