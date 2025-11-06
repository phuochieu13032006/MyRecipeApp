// File: app/(home)/mealplan.tsx (Phiên bản cuối cùng - Đã dọn dẹp JSX)

import { Feather, FontAwesome, Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { useRouter } from "expo-router";
import {
  collection,
  doc,
  DocumentData,
  getDoc,
  getDocs,
  QueryDocumentSnapshot,
  SnapshotOptions,
} from "firebase/firestore";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useMealPlan } from "../../context/MealPlanContext";
import { db } from "../../firebaseConfig";

interface Recipe {
  id: string;
  name: string;
  image: string;
  prepTime: string;
  difficulty?: string;
  servings?: string;
}

const recipeConverter = {
  toFirestore(recipe: Recipe): DocumentData {
    return {
      name: recipe.name,
      image: recipe.image,
      prepTime: recipe.prepTime,
    };
  },
  fromFirestore(
    snapshot: QueryDocumentSnapshot,
    options: SnapshotOptions
  ): Recipe {
    const data = snapshot.data(options)!;
    return {
      id: snapshot.id,
      name: data.name,
      image: data.image,
      prepTime: data.prepTime,
      difficulty: data.difficulty,
      servings: data.servings,
    };
  },
};

const getWeekDays = () => {
  const days = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  const result = [];
  for (let i = 0; i < 7; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    result.push({
      fullDate: date,
      day: days[date.getDay()],
      date: date.getDate().toString().padStart(2, "0"),
    });
  }
  return result;
};
const mealTabs = ["Breakfast", "Lunch", "Dinner", "Snacks"];

export default function MealPlanScreen() {
  const router = useRouter();
  const { selectedDate, setSelectedDate, plan, loading, removeMeal } =
    useMealPlan();
  const [daysOfWeek, setDaysOfWeek] = useState(getWeekDays());
  const [selectedTab, setSelectedTab] = useState("Breakfast");
  const [plannedRecipe, setPlannedRecipe] = useState<Recipe | null>(null);
  const [suggestions, setSuggestions] = useState<Recipe[]>([]);
  const [isFetchingRecipe, setIsFetchingRecipe] = useState(false);

  useEffect(() => {
    const fetchSuggestions = async () => {
      const recipesRef = collection(db, "recipes").withConverter(
        recipeConverter
      );
      const querySnapshot = await getDocs(recipesRef);
      const recipeList = querySnapshot.docs.map((doc) => doc.data());
      setSuggestions(recipeList);
    };
    fetchSuggestions();
  }, []);

  useFocusEffect(
    useCallback(() => {
      const fetchPlannedRecipe = async () => {
        setIsFetchingRecipe(true);
        setPlannedRecipe(null);
        if (!plan) {
          setIsFetchingRecipe(false);
          return;
        }
        const mealType = selectedTab.toLowerCase() as keyof typeof plan;
        const recipeId = plan[mealType];
        if (recipeId) {
          const docRef = doc(db, "recipes", recipeId).withConverter(
            recipeConverter
          );
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            setPlannedRecipe(docSnap.data());
          }
        }
        setIsFetchingRecipe(false);
      };
      fetchPlannedRecipe();
    }, [plan, selectedTab])
  );

  const renderDayItem = ({
    item,
  }: {
    item: ReturnType<typeof getWeekDays>[0];
  }) => {
    const isActive =
      selectedDate.getDate() === new Date(item.fullDate).getDate();
    return (
      // *** SỬA LỖI: Xóa các khoảng trắng thừa (" ") ***
      <TouchableOpacity
        style={[styles.dayBox, isActive && styles.dayBoxActive]}
        onPress={() => setSelectedDate(item.fullDate)}
      >
        <Text style={[styles.dayText, isActive && styles.dayTextActive]}>
          {item.day}
        </Text>
        <Text style={[styles.dateText, isActive && styles.dateTextActive]}>
          {item.date}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderSuggestionItem = ({ item }: { item: Recipe }) => (
    // *** SỬA LỖI: Xóa các khoảng trắng thừa (" ") ***
    <TouchableOpacity
      onPress={() => router.push(`/recipe/${item.id}`)}
      style={styles.suggestionCard}
    >
      <Image source={{ uri: item.image }} style={styles.suggestionImage} />
      <Text style={styles.suggestionTitle} numberOfLines={1}>
        {item.name}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Meal Plan</Text>
        </View>
        <FlatList
          data={daysOfWeek}
          renderItem={renderDayItem}
          keyExtractor={(item) => item.date}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.dateStripContainer}
        />
        <View style={styles.mealTabContainer}>
          {mealTabs.map((tab) => {
            const isActive = selectedTab === tab;
            return (
              // *** SỬA LỖI: Xóa các khoảng trắng thừa (" ") ***
              <TouchableOpacity
                key={tab}
                style={[styles.tabButton, isActive && styles.tabActive]}
                onPress={() => setSelectedTab(tab)}
              >
                <Text
                  style={[styles.tabText, isActive && styles.tabTextActive]}
                >
                  {tab}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        <View style={styles.mealCardContainer}>
          {loading || isFetchingRecipe ? (
            <ActivityIndicator color="#D32F2F" />
          ) : plannedRecipe ? (
            <View style={styles.mealCard}>
              <Image
                source={{ uri: plannedRecipe.image }}
                style={styles.mealImage}
              />
              <View style={styles.mealInfo}>
                <Text style={styles.mealTitle}>{plannedRecipe.name}</Text>
                <View style={styles.ratingContainer}>
                  <View style={{ flexDirection: "row" }}>
                    {[...Array(5)].map((_, i) => (
                      <FontAwesome
                        key={i}
                        name="star"
                        size={12}
                        color="#FFD700"
                      />
                    ))}
                  </View>
                  <Text style={styles.ratingText}>
                    {plannedRecipe.prepTime}
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                style={styles.mealHeart}
                onPress={() => removeMeal(selectedTab)}
              >
                <Ionicons name="trash-outline" size={24} color="#D32F2F" />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.addDishContainer}>
              <Text style={styles.addDishText}>No meal planned yet.</Text>
              <TouchableOpacity
                style={styles.addButton}
                onPress={() =>
                  router.push({
                    pathname: "/addMeal",
                    params: { mealType: selectedTab },
                  })
                }
              >
                <Feather name="plus" size={20} color="#fff" />
                <Text style={styles.addButtonText}>Add {selectedTab}</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
        <Text style={styles.suggestionHeader}>Suggestions for you</Text>
        <FlatList
          data={suggestions}
          renderItem={renderSuggestionItem}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingLeft: 20 }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

// Styles giữ nguyên
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FAF9F6" },
  header: { alignItems: "center", padding: 20 },
  headerTitle: { fontSize: 28, fontWeight: "bold", fontFamily: "serif" },
  dateStripContainer: { paddingHorizontal: 20, paddingVertical: 10 },
  dayBox: {
    backgroundColor: "#fff",
    borderRadius: 15,
    paddingVertical: 15,
    paddingHorizontal: 18,
    marginRight: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#eee",
    minWidth: 60,
  },
  dayBoxActive: { backgroundColor: "#333" },
  dayText: { color: "#888", fontSize: 12, marginBottom: 5 },
  dayTextActive: { color: "#fff" },
  dateText: { color: "#333", fontSize: 18, fontWeight: "bold" },
  dateTextActive: { color: "#fff" },
  mealTabContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingHorizontal: 20,
    marginTop: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  tabButton: { paddingVertical: 15 },
  tabActive: { borderBottomWidth: 3, borderBottomColor: "#D32F2F" },
  tabText: { color: "#888", fontSize: 16 },
  tabTextActive: { color: "#D32F2F", fontWeight: "bold" },
  mealCardContainer: {
    margin: 20,
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
    minHeight: 100,
    justifyContent: "center",
  },
  mealCard: { flexDirection: "row", alignItems: "center" },
  mealImage: { width: 80, height: 80, borderRadius: 15 },
  mealInfo: { flex: 1, marginLeft: 15 },
  mealTitle: { fontSize: 18, fontWeight: "bold", fontFamily: "serif" },
  ratingContainer: { flexDirection: "row", alignItems: "center", marginTop: 8 },
  ratingText: { color: "#888", fontSize: 12, marginLeft: 8 },
  mealHeart: { padding: 10 },
  addDishContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  addDishText: { color: "#aaa", fontStyle: "italic", fontSize: 16 },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#D32F2F",
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  addButtonText: { color: "#fff", fontWeight: "bold", marginLeft: 5 },
  suggestionHeader: {
    fontSize: 20,
    fontWeight: "bold",
    fontFamily: "serif",
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  suggestionCard: { width: 140, marginRight: 15 },
  suggestionImage: { width: "100%", height: 100, borderRadius: 15 },
  suggestionTitle: { fontWeight: "600", marginTop: 8, paddingHorizontal: 5 },
});
