import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { collection, getDocs } from "firebase/firestore";
import React, { useCallback, useEffect, useState } from "react";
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
import { db } from "../../firebaseConfig";

interface Recipe {
  id: string;
  name: string;
  image: string;
  // SỬA: Thêm category để có thể lọc
  category?: string;
}

export default function DiscoverScreen() {
  const router = useRouter();
  // MỚI: Lấy tham số từ URL
  const params = useLocalSearchParams<{ prefill_category?: string }>();

  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [allRecipes, setAllRecipes] = useState<Recipe[]>([]);
  const [searchResults, setSearchResults] = useState<Recipe[]>([]);

  // Lấy toàn bộ dữ liệu món ăn MỘT LẦN KHI MÀN HÌNH ĐƯỢC MỞ
  useEffect(() => {
    const fetchAllRecipes = async () => {
      try {
        const recipesCol = collection(db, "recipes");
        const recipeSnapshot = await getDocs(recipesCol);
        const recipeList = recipeSnapshot.docs.map(
          (doc) =>
            ({
              id: doc.id,
              ...doc.data(),
            } as Recipe)
        );
        setAllRecipes(recipeList);
      } catch (error) {
        console.error("Lỗi khi lấy danh sách món ăn: ", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAllRecipes();
  }, []);

  // SỬA: Cập nhật logic lọc để xử lý cả tìm kiếm và bộ lọc nhanh
  useEffect(() => {
    let filtered = allRecipes;

    // 1. Lọc theo category được gửi từ Home (nếu có)
    if (params.prefill_category) {
      filtered = filtered.filter(
        (recipe) => recipe.category === params.prefill_category
      );
    }

    // 2. Lọc tiếp theo từ khóa tìm kiếm (nếu có)
    if (searchQuery.trim() !== "") {
      filtered = filtered.filter((recipe) =>
        recipe.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // 3. Cập nhật kết quả
    // Chỉ hiển thị kết quả nếu người dùng đã tìm kiếm hoặc có bộ lọc nhanh
    if (searchQuery.trim() !== "" || params.prefill_category) {
      setSearchResults(filtered);
    } else {
      setSearchResults([]);
    }
  }, [searchQuery, allRecipes, params.prefill_category]);

  const renderRecipeCard = useCallback(
    ({ item }: { item: Recipe }) => (
      <View style={styles.gridCardContainer}>
        <TouchableOpacity
          style={styles.gridCard}
          onPress={() => router.push(`/recipe/${item.id}`)}
        >
          <Image source={{ uri: item.image }} style={styles.cardImage} />
          <View style={styles.cardContent}>
            <Text style={styles.cardTitle} numberOfLines={2}>
              {item.name}
            </Text>
          </View>
        </TouchableOpacity>
      </View>
    ),
    [router]
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#D32F2F" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Thanh tìm kiếm */}
      <View style={styles.searchBarContainer}>
        <View style={styles.searchBar}>
          <Feather name="search" size={20} color="#888" />
          <TextInput
            placeholder="Search for recipes..."
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoFocus={true}
          />
        </View>
      </View>

      {/* Vùng hiển thị kết quả */}
      {/* SỬA: Thay đổi điều kiện hiển thị */}
      {searchResults.length > 0 ||
      searchQuery.trim() !== "" ||
      params.prefill_category ? (
        <FlatList
          data={searchResults}
          renderItem={renderRecipeCard}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerStyle={styles.resultsContainer}
          ListEmptyComponent={
            <View style={styles.centerContainer}>
              <Text style={styles.emptyText}>No recipes found.</Text>
            </View>
          }
        />
      ) : (
        // Trạng thái ban đầu, khi chưa tìm kiếm
        <View style={styles.centerContainer}>
          <Text style={styles.emptyText}>Find your next favorite meal!</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

// ... (Stylesheet giữ nguyên) ...
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  searchBarContainer: {
    paddingHorizontal: 15,
    paddingTop: 10,
    paddingBottom: 10,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    borderRadius: 15,
    paddingHorizontal: 15,
    height: 50,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
  },
  resultsContainer: {
    paddingHorizontal: 8,
    paddingTop: 16,
  },
  gridCardContainer: {
    flex: 1 / 2,
    padding: 8,
  },
  gridCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
    elevation: 5,
    overflow: "hidden",
  },
  cardImage: {
    width: "100%",
    height: 120,
  },
  cardContent: {
    padding: 10,
    height: 60,
    justifyContent: "center",
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "600",
  },
  emptyText: {
    fontSize: 16,
    color: "#888",
  },
});
