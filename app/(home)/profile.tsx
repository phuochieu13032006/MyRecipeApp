import { FontAwesome, Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { useRouter } from "expo-router";
import { onAuthStateChanged, User } from "firebase/auth";
import { collection, getDocs, query, where } from "firebase/firestore";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { useCookedRecipes } from "../../context/CookedRecipesContext";
import { useFavorites } from "../../context/FavoritesContext";
import { Review, useReviews } from "../../context/ReviewsContext";
import { auth, db } from "../../firebaseConfig";

interface Recipe {
  id: string;
  name: string;
  image: string;
  prepTime: string;
}

const ProfileScreen = () => {
  const [activeTab, setActiveTab] = useState("My Recipes");
  const [user, setUser] = useState<User | null>(null);
  const router = useRouter();

  const {
    favoriteIds,
    removeFavorite,
    loading: favoritesLoading,
  } = useFavorites();
  const {
    cookedRecipeIds,
    removeCookedRecipe,
    loading: cookedIdsLoading,
  } = useCookedRecipes();
  const { myReviews, deleteReview, loading: reviewsLoading } = useReviews();

  const [favoriteRecipes, setFavoriteRecipes] = useState<Recipe[]>([]);
  const [cookedRecipes, setCookedRecipes] = useState<Recipe[]>([]);

  const fetchDetails = useCallback(async () => {
    if (favoritesLoading || cookedIdsLoading) return;

    const fetchRecipeDataByIds = async (ids: string[]): Promise<Recipe[]> => {
      if (ids.length === 0) return [];
      try {
        const firestoreIds: string[] = [];
        const apiIds: string[] = [];
        ids.forEach((id) => {
          if (/^\d+$/.test(id)) apiIds.push(id);
          else firestoreIds.push(id);
        });

        const promises: Promise<Recipe | Recipe[] | null>[] = [];

        if (firestoreIds.length > 0) {
          const firestoreQuery = query(
            collection(db, "recipes"),
            where("__name__", "in", firestoreIds)
          );
          promises.push(
            getDocs(firestoreQuery).then((snapshot) =>
              snapshot.docs.map(
                (doc) => ({ id: doc.id, ...doc.data() } as Recipe)
              )
            )
          );
        }

        apiIds.forEach((id) => {
          promises.push(
            fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`)
              .then((res) => res.json())
              .then((data) => {
                if (data.meals && data.meals[0]) {
                  const meal = data.meals[0];
                  return {
                    id: meal.idMeal,
                    name: meal.strMeal,
                    image: meal.strMealThumb,
                    prepTime: "Không rõ",
                  } as Recipe;
                }
                return null;
              })
          );
        });

        const results = await Promise.all(promises);
        return results
          .flat()
          .filter((recipe): recipe is Recipe => recipe !== null);
      } catch (error) {
        console.error("Lỗi khi fetch chi tiết công thức:", error);
        return [];
      }
    };

    fetchRecipeDataByIds(favoriteIds).then(setFavoriteRecipes);
    fetchRecipeDataByIds(cookedRecipeIds).then(setCookedRecipes);
  }, [favoriteIds, cookedRecipeIds, favoritesLoading, cookedIdsLoading]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchDetails();
    }, [fetchDetails])
  );

  // --- CÁC HÀM RENDER ITEM GIỮ NGUYÊN ---
  const renderFavoriteItem = ({ item }: { item: Recipe }) => (
    <TouchableOpacity
      style={styles.cardContainer}
      onPress={() => router.push(`/recipe/${item.id}`)}
    >
      <Image source={{ uri: item.image }} style={styles.cardImage} />
      <View style={styles.cardInfo}>
        <View style={styles.cardTextContainer}>
          <Text style={styles.cardTitle}>{item.name}</Text>
          <Text style={styles.cardSubtitle}>Saved Recipe</Text>
          <View style={styles.cardMeta}>
            <Ionicons name="time-outline" color="#888" size={12} />
            <Text style={styles.metaText}>{item.prepTime}</Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.heartButton}
          onPress={() => removeFavorite(item.id)}
        >
          <FontAwesome name="heart" size={20} color="#D32F2F" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  const renderMyRecipeItem = ({ item }: { item: Recipe }) => (
    <TouchableOpacity
      style={styles.cardContainer}
      onPress={() => router.push(`/recipe/${item.id}`)}
    >
      <Image source={{ uri: item.image }} style={styles.cardImage} />
      <View style={styles.cardInfo}>
        <View style={styles.cardTextContainer}>
          <Text style={styles.cardTitle}>{item.name}</Text>
          <Text style={styles.cardSubtitle}>Cooked History</Text>
          <View style={styles.cardMeta}>
            <Ionicons name="time-outline" color="#888" size={12} />
            <Text style={styles.metaText}>{item.prepTime}</Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.heartButton}
          onPress={() => removeCookedRecipe(item.id)}
        >
          <Ionicons name="trash-outline" size={22} color="#888" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  const renderReviewItem = ({ item }: { item: Review }) => (
    <View style={[styles.cardContainer, { alignItems: "flex-start" }]}>
      <TouchableOpacity onPress={() => router.push(`/recipe/${item.recipeId}`)}>
        <Image source={{ uri: item.recipeImage }} style={styles.cardImage} />
      </TouchableOpacity>
      <View style={styles.cardInfo}>
        <View style={styles.cardTextContainer}>
          <Text style={styles.cardSubtitle}>You reviewed</Text>
          <Text style={styles.cardTitle}>{item.recipeName}</Text>
          <View style={styles.ratingContainer}>
            {[...Array(5)].map((_, index) => (
              <FontAwesome
                key={index}
                name={index < item.rating ? "star" : "star-o"}
                size={16}
                color="#FFD700"
                style={{ marginRight: 3 }}
              />
            ))}
          </View>
          <Text style={styles.commentText}>"{item.comment}"</Text>
        </View>
        <TouchableOpacity
          style={styles.heartButton}
          onPress={() => deleteReview(item.id)}
        >
          <Ionicons name="trash-outline" size={22} color="#888" />
        </TouchableOpacity>
      </View>
    </View>
  );

  // --- BẮT ĐẦU SỬA LỖI ---

  // TẠO COMPONENT HEADER ĐỂ GỘP CÁC PHẦN TĨNH LẠI
  const ListHeader = () => (
    <View style={styles.headerContainer}>
      <Pressable
        style={styles.settingsIcon}
        onPress={() => router.push("/settings")}
      >
        <Ionicons name="settings-outline" size={28} color="#333" />
      </Pressable>
      <Text style={styles.title}>My Profile</Text>
      <View style={styles.avatarContainer}>
        <FontAwesome name="user-circle-o" size={80} color="#ccc" />
      </View>
      <Text style={styles.username}>
        {user ? user.email?.split("@")[0] : "Guest"}
      </Text>
      <Text style={styles.bio}>Passionate home cook and food explorer.</Text>
      <View style={styles.tabContainer}>
        {["My Recipes", "Saved", "Reviews"].map((tab) => (
          <Pressable
            key={tab}
            onPress={() => setActiveTab(tab)}
            style={[styles.tab, activeTab === tab && styles.activeTab]}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === tab && styles.activeTabText,
              ]}
            >
              {tab}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );

  // HÀM RENDER NỘI DUNG CHÍNH, TRẢ VỀ FLATLIST TƯƠNG ỨNG
  const renderActiveTabContent = () => {
    switch (activeTab) {
      case "Saved":
        if (favoritesLoading)
          return <ActivityIndicator style={{ marginTop: 50 }} />;
        return (
          <FlatList
            data={favoriteRecipes}
            renderItem={renderFavoriteItem}
            keyExtractor={(item) => item.id}
            ListHeaderComponent={<ListHeader />}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No saved recipes yet.</Text>
              </View>
            }
            contentContainerStyle={styles.listContentContainer}
          />
        );

      case "My Recipes":
        if (cookedIdsLoading)
          return <ActivityIndicator style={{ marginTop: 50 }} />;
        return (
          <FlatList
            data={cookedRecipes}
            renderItem={renderMyRecipeItem}
            keyExtractor={(item) => item.id}
            ListHeaderComponent={<ListHeader />}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No cooked recipes yet.</Text>
              </View>
            }
            contentContainerStyle={styles.listContentContainer}
          />
        );

      case "Reviews":
        if (reviewsLoading)
          return <ActivityIndicator style={{ marginTop: 50 }} />;
        return (
          <FlatList
            data={myReviews}
            renderItem={renderReviewItem}
            keyExtractor={(item) => item.id}
            ListHeaderComponent={<ListHeader />}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>
                  You haven't written any reviews.
                </Text>
              </View>
            }
            contentContainerStyle={styles.listContentContainer}
          />
        );
      default:
        // Fallback để header luôn hiển thị dù không có data
        return (
          <FlatList
            data={[]}
            ListHeaderComponent={<ListHeader />}
            renderItem={() => null}
          />
        );
    }
  };

  // THAY THẾ HÀM RETURN CHÍNH, LOẠI BỎ SCROLLVIEW
  return (
    <SafeAreaView style={styles.safeArea}>
      {renderActiveTabContent()}
    </SafeAreaView>
  );
  // --- KẾT THÚC SỬA LỖI ---
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#f8f5f2",
  },
  // Style mới cho header và list
  headerContainer: {
    alignItems: "center",
    width: "100%",
  },
  listContentContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  settingsIcon: {
    position: "absolute",
    top: 20,
    right: 0, // Điều chỉnh lại vị trí
    zIndex: 1,
  },
  title: {
    fontSize: 42,
    fontFamily: "serif",
    fontWeight: "bold",
    color: "#333",
    marginTop: 60,
  },
  avatarContainer: {
    marginTop: 30,
  },
  username: {
    fontSize: 22,
    fontWeight: "600",
    color: "#444",
    marginTop: 15,
  },
  bio: {
    fontSize: 16,
    color: "#777",
    marginTop: 8,
    marginBottom: 30,
    textAlign: "center",
  },
  tabContainer: {
    flexDirection: "row",
    width: "100%",
    justifyContent: "space-around",
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
    marginBottom: 20, // Thêm khoảng cách
  },
  tab: {
    paddingVertical: 15,
    flex: 1,
    alignItems: "center",
  },
  activeTab: {
    borderBottomWidth: 3,
    borderBottomColor: "#D32F2F",
  },
  tabText: {
    fontSize: 16,
    color: "#888",
    fontWeight: "500",
  },
  activeTabText: {
    color: "#D32F2F",
    fontWeight: "bold",
  },
  cardContainer: {
    backgroundColor: "#fff",
    borderRadius: 15,
    marginBottom: 15, // Giảm khoảng cách
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
  },
  cardImage: {
    width: 100,
    height: 100,
    borderRadius: 10,
  },
  cardInfo: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginLeft: 15,
  },
  cardTextContainer: {
    flex: 1,
    marginRight: 10,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 14,
    color: "#666",
    marginBottom: 4,
  },
  cardMeta: {
    flexDirection: "row",
    alignItems: "center",
  },
  metaText: {
    marginLeft: 5,
    color: "#888",
    fontSize: 12,
  },
  heartButton: {
    padding: 8,
  },
  emptyContainer: {
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 50,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "500",
    color: "#555",
    marginTop: 20,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  commentText: {
    fontSize: 15,
    color: "#333",
    fontStyle: "italic",
  },
});

export default ProfileScreen;
