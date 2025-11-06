import { Feather, Ionicons } from "@expo/vector-icons";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { collection, getDocs } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useMealPlan } from "../context/MealPlanContext";
import { db } from "../firebaseConfig";

interface Recipe {
  id: string;
  name: string;
  image: string;
  prepTime: string;
}

export default function AddMealScreen() {
  const router = useRouter();
  const { mealType } = useLocalSearchParams(); // Nhận loại bữa ăn từ màn hình trước
  const { addMeal } = useMealPlan();

  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [filteredRecipes, setFilteredRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  // Lấy tất cả công thức
  useEffect(() => {
    const fetchRecipes = async () => {
      setLoading(true);
      const querySnapshot = await getDocs(collection(db, "recipes"));
      const recipeList = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Recipe[];
      setRecipes(recipeList);
      setFilteredRecipes(recipeList);
      setLoading(false);
    };
    fetchRecipes();
  }, []);

  // Lọc công thức khi tìm kiếm
  useEffect(() => {
    if (searchQuery) {
      const lowercasedQuery = searchQuery.toLowerCase();
      const filtered = recipes.filter((recipe) =>
        recipe.name.toLowerCase().includes(lowercasedQuery)
      );
      setFilteredRecipes(filtered);
    } else {
      setFilteredRecipes(recipes);
    }
  }, [searchQuery, recipes]);

  // Hàm xử lý khi nhấn nút '+'
  const handleSelectRecipe = async (recipeId: string) => {
    if (typeof mealType === "string") {
      await addMeal(mealType, recipeId);
      router.back(); // Quay lại màn hình Meal Plan sau khi thêm
    }
  };

  const renderRecipeItem = ({ item }: { item: Recipe }) => (
    <TouchableOpacity
      style={styles.recipeItem}
      onPress={() => handleSelectRecipe(item.id)}
    >
      <Image source={{ uri: item.image }} style={styles.recipeImage} />
      <View style={styles.recipeInfo}>
        <Text style={styles.recipeName} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.recipeTime}>{item.prepTime}</Text>
      </View>
      <Feather name="plus-circle" size={24} color="#D32F2F" />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="close" size={28} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add to {mealType}</Text>
        <View style={{ width: 28 }} />
      </View>

      <View style={styles.searchContainer}>
        <Feather
          name="search"
          size={20}
          color="#888"
          style={{ marginLeft: 15 }}
        />
        <TextInput
          style={styles.searchInput}
          placeholder="Search for recipes..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {loading ? (
        <ActivityIndicator style={{ flex: 1 }} size="large" color="#D32F2F" />
      ) : (
        <FlatList
          data={filteredRecipes}
          renderItem={renderRecipeItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 20 }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FAF9F6" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
  },
  headerTitle: { fontSize: 20, fontWeight: "bold" },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 15,
    marginHorizontal: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#eee",
  },
  searchInput: { flex: 1, height: 50, paddingHorizontal: 10, fontSize: 16 },
  recipeItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 10,
    borderRadius: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#eee",
  },
  recipeImage: { width: 60, height: 60, borderRadius: 10 },
  recipeInfo: { flex: 1, marginLeft: 15, marginRight: 10 },
  recipeName: { fontSize: 16, fontWeight: "bold" },
  recipeTime: { fontSize: 14, color: "#888", marginTop: 5 },
});
