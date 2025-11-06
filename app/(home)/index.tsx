import { Feather, FontAwesome } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { collection, getDocs } from "firebase/firestore";
import React, { FC, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Image,
  ImageBackground,
  Modal,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Carousel from "react-native-reanimated-carousel";
import { useFavorites } from "../../context/FavoritesContext";
import { useMealPlan } from "../../context/MealPlanContext";
import { auth, db } from "../../firebaseConfig";
// --- BẮT ĐẦU CHỈNH SỬA 1 ---
// Import hàm biến đổi dữ liệu chúng ta vừa tạo
import { transformMealDbToRecipe } from "../../utils/dataTransformer";
// --- KẾT THÚC CHỈNH SỬA 1 ---

// ... (Interfaces và Dữ liệu tĩnh giữ nguyên) ...
interface Recipe {
  id: string;
  name: string;
  image: string;
  category: string;
  difficulty: string;
  description?: string;
}
interface Chef {
  id: string;
  name: string;
  image: string;
  specialty: string;
}
interface Video {
  id: string;
  title: string;
  chefName: string;
  thumbnail: string;
  videoUrl: string;
}
const carouselData = [
  {
    id: "1",
    image:
      "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?q=80&w=1887&auto=format&fit=crop",
  },
  {
    id: "2",
    image:
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=1981&auto=format&fit=crop",
  },
];
const videoData: Video[] = [
  {
    id: "1",
    title: "Mastering the Art of Pasta",
    chefName: "Gordon Ramsay",
    thumbnail:
      "https://images.pexels.com/photos/1279330/pexels-photo-1279330.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1",
    videoUrl: "https://youtu.be/sEtRGXU-Mbg?si=uSn6w8PvcFoz1L51",
  },
  {
    id: "2",
    title: "The Best Way To Cook Steak?",
    chefName: "Jamie Oliver",
    thumbnail:
      "https://res.cloudinary.com/dbemi1ljd/image/upload/v1760545858/Generated_Image_October_15_2025_-_11_29PM_xdzyl8.png",
    videoUrl: "https://www.youtube.com/watch?v=uJcO1W_TD74",
  },
];

// ... (Component FilterModal giữ nguyên) ...
interface FilterModalProps {
  visible: boolean;
  onClose: () => void;
  onApply: (filters: {
    category: string | null;
    difficulty: string | null;
  }) => void;
  categories: string[];
  difficulties: string[];
  initialFilters: {
    category: string | null;
    difficulty: string | null;
  };
}

const FilterModal: FC<FilterModalProps> = ({
  visible,
  onClose,
  onApply,
  categories,
  difficulties,
  initialFilters,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState<string | null>(
    null
  );

  useEffect(() => {
    if (visible) {
      setSelectedCategory(initialFilters.category);
      setSelectedDifficulty(initialFilters.difficulty);
    }
  }, [visible, initialFilters]);

  const handleSelection = (
    item: string,
    selection: string | null,
    setSelection: React.Dispatch<React.SetStateAction<string | null>>
  ) => {
    setSelection((prev) => (prev === item ? null : item));
  };

  const handleApply = () => {
    onApply({
      category: selectedCategory,
      difficulty: selectedDifficulty,
    });
  };

  const handleReset = () => {
    setSelectedCategory(null);
    setSelectedDifficulty(null);
    onApply({ category: null, difficulty: null });
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.modalBackdrop}
        activeOpacity={1}
        onPress={onClose}
      />
      <SafeAreaView style={styles.modalContent}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Filter Recipes</Text>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.modalCloseButton}>Close</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.modalSectionTitle}>Category</Text>
        <View style={styles.optionsContainer}>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.option,
                selectedCategory === cat && styles.optionSelected,
              ]}
              onPress={() =>
                handleSelection(cat, selectedCategory, setSelectedCategory)
              }
            >
              <Text
                style={[
                  styles.optionText,
                  selectedCategory === cat && styles.optionTextSelected,
                ]}
              >
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.modalSectionTitle}>Difficulty</Text>
        <View style={styles.optionsContainer}>
          {difficulties.map((diff) => (
            <TouchableOpacity
              key={diff}
              style={[
                styles.option,
                selectedDifficulty === diff && styles.optionSelected,
              ]}
              onPress={() =>
                handleSelection(diff, selectedDifficulty, setSelectedDifficulty)
              }
            >
              <Text
                style={[
                  styles.optionText,
                  selectedDifficulty === diff && styles.optionTextSelected,
                ]}
              >
                {diff}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.modalFooter}>
          <TouchableOpacity
            style={[styles.button, styles.resetButton]}
            onPress={handleReset}
          >
            <Text style={[styles.buttonText, styles.resetButtonText]}>
              Reset
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, styles.applyButton]}
            onPress={handleApply}
          >
            <Text style={[styles.buttonText, styles.applyButtonText]}>
              Apply Filters
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

// ... (Component TodaysPlan, QuickFilters, RecipeOfTheWeek giữ nguyên) ...
const TodaysPlan = () => {
  const { plan, loading } = useMealPlan();
  const router = useRouter();

  if (loading) {
    return (
      <View style={[styles.planContainer, { justifyContent: "center" }]}>
        <ActivityIndicator color="#888" />
      </View>
    );
  }

  const plannedMeals = plan
    ? Object.entries(plan).filter(([_, recipeId]) => recipeId)
    : [];

  if (plannedMeals.length === 0) {
    return (
      <View style={styles.planContainer}>
        <View>
          <Text style={styles.planTitle}>Kế hoạch hôm nay</Text>
          <Text style={styles.planEmptyText}>
            Lên thực đơn để có một ngày ăn uống lành mạnh!
          </Text>
        </View>
        <TouchableOpacity
          style={styles.planButton}
          onPress={() => router.push("/(home)/mealplan")}
        >
          <Text style={styles.planButtonText}>Lên thực đơn</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <TouchableOpacity
      style={styles.planContainer}
      onPress={() => router.push("/(home)/mealplan")}
    >
      <View>
        <Text style={styles.planTitle}>Kế hoạch hôm nay</Text>
        <View style={styles.planItemsContainer}>
          {plannedMeals.map(([mealType, _]) => (
            <Text key={mealType} style={styles.planItem}>
              ✓ {mealType.charAt(0).toUpperCase() + mealType.slice(1)}
            </Text>
          ))}
        </View>
      </View>
      <FontAwesome name="arrow-right" size={16} color="#D32F2F" />
    </TouchableOpacity>
  );
};

const QuickFilters = () => {
  const router = useRouter();
  const filters = [
    { label: "🇻🇳 Món Việt", value: "vietnamese" },
    { label: "🌍 Quốc tế", value: "international" },
    { label: "🍳 Bữa sáng", value: "breakfast" },
    { label: "🍰 Tráng miệng", value: "dessert" },
  ];

  const handlePress = (category: string) => {
    router.push({
      pathname: "/(home)/discover",
      params: { prefill_category: category },
    });
  };

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Khám phá nhanh</Text>
      <FlatList
        data={filters}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.filterChip}
            onPress={() => handlePress(item.value)}
          >
            <Text style={styles.filterChipText}>{item.label}</Text>
          </TouchableOpacity>
        )}
        keyExtractor={(item) => item.value}
        horizontal
        showsHorizontalScrollIndicator={false}
      />
    </View>
  );
};

const RecipeOfTheWeek = ({
  recipe,
  router,
}: {
  recipe: Recipe;
  router: any;
}) => {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Công thức của Tuần</Text>
      <TouchableOpacity
        style={styles.featuredContainer}
        onPress={() => router.push(`/recipe/${recipe.id}`)}
      >
        <ImageBackground
          source={{ uri: recipe.image }}
          style={styles.featuredImageBackground}
          imageStyle={{ borderRadius: 15 }}
        >
          <View style={styles.featuredOverlay} />
          <View style={styles.featuredContent}>
            <Text style={styles.featuredTitle}>{recipe.name}</Text>
            <Text style={styles.featuredDescription} numberOfLines={2}>
              {recipe.description}
            </Text>
          </View>
        </ImageBackground>
      </TouchableOpacity>
    </View>
  );
};

export default function HomeScreen() {
  const router = useRouter();
  const userName = auth.currentUser?.email?.split("@")[0] || "Guest";
  const { isFavorite, addFavorite, removeFavorite } = useFavorites();
  const [loading, setLoading] = useState(true);
  const screenWidth = Dimensions.get("window").width;

  const [searchQuery, setSearchQuery] = useState("");
  const [allRecipes, setAllRecipes] = useState<Recipe[]>([]);
  const [searchResults, setSearchResults] = useState<Recipe[]>([]);
  const [chefs, setChefs] = useState<Chef[]>([]);

  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [availableCategories, setAvailableCategories] = useState<string[]>([]);
  const [availableDifficulties, setAvailableDifficulties] = useState<string[]>(
    []
  );
  const [appliedFilters, setAppliedFilters] = useState<{
    category: string | null;
    difficulty: string | null;
  }>({ category: null, difficulty: null });

  // --- BẮT ĐẦU CHỈNH SỬA 2 ---
  // Thay thế toàn bộ useEffect này
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // --- BƯỚC 1: LẤY DỮ LIỆU TỪ FIRESTORE (CÔNG THỨC "XỊN" CỦA BẠN) ---
        const recipesCol = collection(db, "recipes");
        const recipeSnapshot = await getDocs(recipesCol);
        const firestoreRecipes = recipeSnapshot.docs.map(
          (doc) => ({ id: doc.id, ...doc.data() } as Recipe)
        );

        // --- BƯỚC 2: LẤY DỮ LIỆU TỪ THEMEALDB API ---
        let apiRecipes: Recipe[] = [];
        try {
          const response = await fetch(
            "https://www.themealdb.com/api/json/v1/1/search.php?f=a"
          );
          const apiData = await response.json();
          if (apiData.meals) {
            apiRecipes = apiData.meals.map(transformMealDbToRecipe);
          }
        } catch (apiError) {
          console.error("Lỗi khi lấy dữ liệu từ TheMealDB API: ", apiError);
          // Nếu API lỗi, vẫn tiếp tục với dữ liệu từ Firestore
        }

        // --- BƯỚC 3: KẾT HỢP CẢ HAI NGUỒN DỮ LIỆU ---
        const combinedRecipes = [...firestoreRecipes, ...apiRecipes];
        setAllRecipes(combinedRecipes);

        // Lấy categories và difficulties từ TẤT CẢ công thức
        const uniqueCategories = [
          ...new Set(combinedRecipes.map((r) => r.category).filter(Boolean)),
        ];
        const uniqueDifficulties = [
          ...new Set(combinedRecipes.map((r) => r.difficulty).filter(Boolean)),
        ];
        setAvailableCategories(uniqueCategories);
        setAvailableDifficulties(uniqueDifficulties);

        // Lấy dữ liệu chefs (giữ nguyên)
        const chefsCol = collection(db, "chefs");
        const chefSnapshot = await getDocs(chefsCol);
        const chefList = chefSnapshot.docs.map(
          (doc) => ({ id: doc.id, ...doc.data() } as Chef)
        );
        setChefs(chefList);
      } catch (error) {
        console.error("Lỗi khi lấy dữ liệu: ", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);
  // --- KẾT THÚC CHỈNH SỬA 2 ---

  useEffect(() => {
    if (searchQuery.trim() === "") {
      setSearchResults([]);
      return;
    }
    const filtered = allRecipes.filter((recipe) =>
      recipe.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setSearchResults(filtered);
  }, [searchQuery, allRecipes]);

  const filteredHomePageRecipes = useMemo(() => {
    if (!appliedFilters.category && !appliedFilters.difficulty) {
      return allRecipes;
    }
    return allRecipes.filter((recipe) => {
      const categoryMatch =
        !appliedFilters.category || recipe.category === appliedFilters.category;
      const difficultyMatch =
        !appliedFilters.difficulty ||
        recipe.difficulty === appliedFilters.difficulty;
      return categoryMatch && difficultyMatch;
    });
  }, [allRecipes, appliedFilters]);

  const recipeOfTheWeek = useMemo(() => {
    return allRecipes.find((recipe) => recipe.name === "Bò Kho");
  }, [allRecipes]);

  // --- BẮT ĐẦU CHỈNH SỬA 3 ---
  // Thêm một section mới vào mảng homePageData
  const homePageData = useMemo(
    () => [
      { type: "carousel", id: "carousel" },
      { type: "todays_plan", id: "todays_plan" },
      { type: "quick_filters", id: "quick_filters" },
      {
        type: "recipe_of_the_week",
        id: "recipe_of_the_week",
        data: recipeOfTheWeek,
      },
      {
        type: "recipe_section",
        id: "vietnam_flavors",
        title: "Flavors of Vietnam",
        data: filteredHomePageRecipes.filter(
          (r) => r.category === "vietnamese"
        ),
      },
      {
        type: "recipe_section",
        id: "world_cuisine",
        title: "World Cuisine",
        data: filteredHomePageRecipes.filter(
          (r) => r.category === "international"
        ),
      },
      // --- SECTION MỚI CHO DỮ LIỆU TỪ API ---
      {
        type: "recipe_section",
        id: "api_recipes",
        title: "Công thức Quốc tế Đa dạng",
        // Lấy các công thức không thuộc 2 category chính của bạn
        data: filteredHomePageRecipes.filter(
          (r) => r.category !== "vietnamese" && r.category !== "international"
        ),
      },
      // ------------------------------------
      { type: "chef_section", id: "chefs", title: "Top Chefs", data: chefs },
      {
        type: "video_section",
        id: "videos",
        title: "Cooking Videos",
        data: videoData,
      },
    ],
    [filteredHomePageRecipes, chefs, recipeOfTheWeek]
  );
  // --- KẾT THÚC CHỈNH SỬA 3 ---

  const RenderGridRecipeCard = ({ item }: { item: Recipe }) => {
    const favorited = isFavorite(item.id);
    return (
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
          <TouchableOpacity
            style={styles.cardHeartIcon}
            onPress={() =>
              favorited ? removeFavorite(item.id) : addFavorite(item.id)
            }
          >
            <FontAwesome
              name={favorited ? "heart" : "heart-o"}
              size={18}
              color="#fff"
            />
          </TouchableOpacity>
        </TouchableOpacity>
      </View>
    );
  };

  const renderChefCard = ({ item }: { item: Chef }) => (
    <TouchableOpacity style={styles.chefCard}>
      <Image source={{ uri: item.image }} style={styles.chefImage} />
      <Text style={styles.chefName}>{item.name}</Text>
    </TouchableOpacity>
  );

  const handleVideoPress = async (url: string) => {
    await WebBrowser.openBrowserAsync(url);
  };

  const renderVideoCard = ({ item }: { item: Video }) => (
    <TouchableOpacity
      style={styles.videoCard}
      onPress={() => handleVideoPress(item.videoUrl)}
    >
      <Image source={{ uri: item.thumbnail }} style={styles.videoThumbnail} />
      <View style={styles.videoContent}>
        <Text style={styles.videoTitle} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={styles.videoChefName}>{item.chefName}</Text>
      </View>
    </TouchableOpacity>
  );

  const renderSection = ({ item }: { item: any }) => {
    switch (item.type) {
      case "carousel":
        return (
          <View style={styles.carouselContainer}>
            <Carousel
              loop
              width={screenWidth}
              height={screenWidth / 2}
              autoPlay={true}
              data={carouselData}
              scrollAnimationDuration={1000}
              renderItem={({ item: carouselItem }) => (
                <View style={styles.slide}>
                  <Image
                    source={{ uri: carouselItem.image }}
                    style={styles.slideImage}
                  />
                </View>
              )}
            />
          </View>
        );
      case "todays_plan":
        return <TodaysPlan />;
      case "quick_filters":
        return <QuickFilters />;
      case "recipe_of_the_week":
        if (!item.data) return null;
        return <RecipeOfTheWeek recipe={item.data} router={router} />;

      case "recipe_section":
        if (!item.data || item.data.length === 0) return null;
        return (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{item.title}</Text>
            <View style={styles.gridContainer}>
              {item.data.map((recipe: Recipe) => (
                <RenderGridRecipeCard key={recipe.id} item={recipe} />
              ))}
            </View>
          </View>
        );

      case "chef_section":
        if (!item.data || item.data.length === 0) return null;
        return (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{item.title}</Text>
            <FlatList
              data={item.data}
              renderItem={renderChefCard}
              keyExtractor={(c) => c.id}
              horizontal
              showsHorizontalScrollIndicator={false}
            />
          </View>
        );

      case "video_section":
        if (!item.data || item.data.length === 0) return null;
        return (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{item.title}</Text>
            <FlatList
              data={item.data}
              renderItem={renderVideoCard}
              keyExtractor={(v) => v.id}
              horizontal
              showsHorizontalScrollIndicator={false}
            />
          </View>
        );

      default:
        return null;
    }
  };

  const SearchResultsComponent = () => (
    <FlatList
      data={searchResults}
      renderItem={RenderGridRecipeCard}
      keyExtractor={(item) => item.id}
      numColumns={2}
      style={{ paddingHorizontal: 15, paddingTop: 10 }}
      ListEmptyComponent={
        <Text style={styles.noResultsText}>No recipes found.</Text>
      }
    />
  );

  const handleApplyFilters = (filters: {
    category: string | null;
    difficulty: string | null;
  }) => {
    setAppliedFilters(filters);
    setFilterModalVisible(false);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#D32F2F" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.helloText}>Hello {userName},</Text>
        <View style={styles.searchBar}>
          <Feather name="search" size={20} color="#888" />
          <TextInput
            placeholder="Search for masterpice recipes..."
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          <TouchableOpacity onPress={() => setFilterModalVisible(true)}>
            <Feather name="sliders" size={20} color="#333" />
          </TouchableOpacity>
        </View>
      </View>

      {searchQuery.trim().length > 0 ? (
        <SearchResultsComponent />
      ) : filteredHomePageRecipes.length === 0 ? (
        <View style={styles.centerContainer}>
          <Text style={styles.noResultsText}>
            No recipes match your filters.
          </Text>
        </View>
      ) : (
        <FlatList
          data={homePageData}
          renderItem={renderSection}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
        />
      )}

      <FilterModal
        visible={filterModalVisible}
        onClose={() => setFilterModalVisible(false)}
        onApply={handleApplyFilters}
        categories={availableCategories}
        difficulties={availableDifficulties}
        initialFilters={appliedFilters}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // ... (các styles cũ giữ nguyên) ...
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  container: { flex: 1, backgroundColor: "#fff" },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  helloText: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#333",
    fontFamily: "serif",
    marginBottom: 15,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    borderRadius: 15,
    paddingHorizontal: 15,
    height: 50,
  },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 16 },
  carouselContainer: {
    height: Dimensions.get("window").width / 2,
    marginTop: 10,
  },
  slide: { flex: 1, justifyContent: "center", alignItems: "center" },
  slideImage: { width: "90%", height: "100%", borderRadius: 20 },
  section: { paddingLeft: 20, marginVertical: 12 },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 15,
  },

  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginRight: 20,
  },
  gridCardContainer: {
    width: "50%",
    padding: 8,
  },
  gridCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  cardImage: {
    width: "100%",
    height: 120,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
  },
  cardHeartIcon: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "rgba(0,0,0,0.4)",
    borderRadius: 15,
    padding: 6,
  },
  cardContent: {
    padding: 10,
    height: 70,
    justifyContent: "center",
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "600",
  },
  noResultsText: {
    textAlign: "center",
    marginTop: 50,
    fontSize: 16,
    color: "#888",
  },
  chefCard: { alignItems: "center", marginRight: 20, width: 90 },
  chefImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: "#E53935",
    backgroundColor: "#e0e0e0",
  },
  chefName: { fontSize: 14, fontWeight: "600", textAlign: "center" },

  videoCard: {
    width: 250,
    marginRight: 15,
  },
  videoThumbnail: {
    width: "100%",
    height: 140,
    borderRadius: 15,
    backgroundColor: "#e0e0e0",
  },
  videoContent: {
    paddingVertical: 10,
  },
  videoTitle: {
    fontSize: 16,
    fontWeight: "bold",
  },
  videoChefName: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },

  planContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#FAF9F6",
    borderRadius: 15,
    padding: 20,
    marginHorizontal: 20,
    marginTop: 20,
    minHeight: 100,
  },
  planTitle: {
    fontSize: 18,
    fontWeight: "bold",
    fontFamily: "serif",
    color: "#333",
  },
  planEmptyText: {
    fontSize: 14,
    color: "#666",
    marginTop: 8,
    maxWidth: "80%",
  },
  planButton: {
    backgroundColor: "#D32F2F",
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 20,
  },
  planButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 14,
  },
  planItemsContainer: {
    marginTop: 8,
    flexDirection: "row",
    flexWrap: "wrap",
  },
  planItem: {
    fontSize: 15,
    color: "#333",
    marginRight: 15,
    marginBottom: 5,
  },

  filterChip: {
    backgroundColor: "#F3F4F6",
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 20,
    marginRight: 10,
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#333",
  },

  featuredContainer: {
    marginRight: 20,
    borderRadius: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 8,
  },
  featuredImageBackground: {
    width: "100%",
    height: 200,
    justifyContent: "flex-end",
  },
  featuredOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.4)",
    borderRadius: 15,
  },
  featuredContent: {
    padding: 15,
  },
  featuredTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
    fontFamily: "serif",
  },
  featuredDescription: {
    fontSize: 14,
    color: "#eee",
    marginTop: 4,
  },

  // ... (styles cho Modal giữ nguyên) ...
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "white",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingVertical: 24,
    paddingHorizontal: 20,
    height: "auto",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    paddingBottom: 16,
    marginBottom: 16,
  },
  modalTitle: { fontSize: 22, fontWeight: "bold" },
  modalCloseButton: { fontSize: 16, color: "#D32F2F", fontWeight: "500" },
  modalSectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: 16,
    marginBottom: 12,
  },
  optionsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  option: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: "#f0f0f0",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  optionSelected: {
    backgroundColor: "#D32F2F",
    borderColor: "#D32F2F",
  },
  optionText: { fontSize: 15, color: "#333" },
  optionTextSelected: { color: "#fff", fontWeight: "bold" },
  modalFooter: {
    flexDirection: "row",
    marginTop: 32,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#eee",
    gap: 12,
  },
  button: {
    flex: 1,
    padding: 16,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  resetButton: {
    backgroundColor: "#f0f0f0",
  },
  resetButtonText: {
    color: "#333",
  },
  applyButton: {
    backgroundColor: "#333",
  },
  applyButtonText: {
    color: "#fff",
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "bold",
  },
});
