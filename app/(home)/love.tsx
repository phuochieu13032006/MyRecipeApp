import { FontAwesome, Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { useRouter } from "expo-router";
import { collection, getDocs, query, where } from "firebase/firestore";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useCookedRecipes } from "../../context/CookedRecipesContext";
import { useFavorites } from "../../context/FavoritesContext";
import { Review, useReviews } from "../../context/ReviewsContext";
import { db } from "../../firebaseConfig";

interface Recipe {
  id: string;
  name: string;
  image: string;
  prepTime: string;
}

export default function LoveScreen() {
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
  const [activeTab, setActiveTab] = useState("Saved");

  const fetchDetails = useCallback(async () => {
    if (favoritesLoading || cookedIdsLoading) return;

    const fetchRecipeDataByIds = async (ids: string[]): Promise<Recipe[]> => {
      if (ids.length === 0) return [];

      try {
        const firestoreIds: string[] = [];
        const apiIds: string[] = [];

        ids.forEach((id) => {
          if (/^\d+$/.test(id)) {
            apiIds.push(id);
          } else {
            firestoreIds.push(id);
          }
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

  useFocusEffect(
    useCallback(() => {
      fetchDetails();
    }, [fetchDetails])
  );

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
    <View style={styles.cardContainer}>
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

  const renderContent = () => {
    if (activeTab === "Saved") {
      if (favoritesLoading)
        return <ActivityIndicator style={{ marginTop: 50 }} />;
      if (favoriteRecipes.length === 0)
        return (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No saved recipes yet.</Text>
          </View>
        );
      return (
        <FlatList
          data={favoriteRecipes}
          renderItem={renderFavoriteItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 20 }}
        />
      );
    }
    if (activeTab === "My Recipes") {
      if (cookedIdsLoading)
        return <ActivityIndicator style={{ marginTop: 50 }} />;
      if (cookedRecipes.length === 0)
        return (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No cooked recipes yet.</Text>
          </View>
        );
      return (
        <FlatList
          data={cookedRecipes}
          renderItem={renderMyRecipeItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 20 }}
        />
      );
    }
    if (activeTab === "Reviews") {
      if (reviewsLoading)
        return <ActivityIndicator style={{ marginTop: 50 }} />;
      if (myReviews.length === 0)
        return (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              You haven't written any reviews.
            </Text>
          </View>
        );
      return (
        <FlatList
          data={myReviews}
          renderItem={renderReviewItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 20 }}
        />
      );
    }
    return null;
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Library</Text>
      </View>
      <View style={styles.tabContainer}>
        {["My Recipes", "Saved", "Reviews"].map((tabName) => (
          <TouchableOpacity
            key={tabName}
            style={[
              styles.tabButton,
              activeTab === tabName && styles.tabActive,
            ]}
            onPress={() => setActiveTab(tabName)}
          >
            <Text
              style={
                activeTab === tabName
                  ? styles.tabTextActive
                  : styles.tabTextInactive
              }
            >
              {tabName}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      {renderContent()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FAF9F6" },
  header: { padding: 20, alignItems: "center", paddingTop: 40 },
  headerTitle: { fontSize: 28, fontWeight: "bold", fontFamily: "serif" },
  tabContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 0,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  tabButton: { paddingVertical: 15, paddingHorizontal: 25 },
  tabActive: { borderBottomWidth: 3, borderBottomColor: "#D32F2F" },
  tabTextActive: { fontSize: 16, fontWeight: "bold", color: "#D32F2F" },
  tabTextInactive: { fontSize: 16, color: "#888" },
  cardContainer: {
    backgroundColor: "#fff",
    borderRadius: 15,
    marginBottom: 20,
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
  cardTextContainer: { flex: 1, marginRight: 10 },
  cardTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 4 },
  cardSubtitle: { fontSize: 14, color: "#666", marginBottom: 4 },
  cardMeta: { flexDirection: "row", alignItems: "center" },
  metaText: { marginLeft: 5, color: "#888", fontSize: 12 },
  heartButton: { padding: 8 },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: 50,
  },
  emptyText: { fontSize: 18, fontWeight: "500", color: "#555", marginTop: 20 },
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
