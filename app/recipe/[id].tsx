// File: app/recipe/[id].tsx (PHIÊN BẢN NÂNG CẤP)

import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { ResizeMode, Video } from "expo-av";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { doc, getDoc } from "firebase/firestore";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useCookedRecipes } from "../../context/CookedRecipesContext";
import { db } from "../../firebaseConfig";
// --- BẮT ĐẦU THAY ĐỔI 1 ---
// Import hàm biến đổi chi tiết mới
import { transformMealDetailToRecipe } from "../../utils/dataTransformer";
// --- KẾT THÚC THAY ĐỔI 1 ---

interface InstructionStep {
  text: string;
  image: string;
  video_url?: string | null;
}

interface Recipe {
  id: string;
  name: string;
  image: string;
  prepTime: string;
  difficulty: string;
  servings: string;
  description: string;
  ingredients: string[];
  instructions: (string | InstructionStep)[];
}

const RecipeDetailScreen = () => {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { addCookedRecipe } = useCookedRecipes();

  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(true);
  const [isCookingMode, setIsCookingMode] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [checkedIngredients, setCheckedIngredients] = useState<boolean[]>([]);

  const videoRef = useRef<Video>(null);

  // --- BẮT ĐẦU THAY ĐỔI 2 ---
  // Cập nhật toàn bộ useEffect này để xử lý cả hai nguồn dữ liệu
  useEffect(() => {
    const fetchRecipeData = async () => {
      if (!id || typeof id !== "string") {
        setLoading(false);
        return;
      }

      setLoading(true);
      let recipeData: Recipe | null = null;

      // Kiểm tra xem ID có phải là dạng số (từ TheMealDB) hay không
      const isApiRecipe = /^\d+$/.test(id);

      try {
        if (isApiRecipe) {
          // NẾU LÀ CÔNG THỨC TỪ API -> Gọi API
          console.log(`Fetching API recipe with ID: ${id}`);
          const response = await fetch(
            `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`
          );
          const data = await response.json();
          if (data.meals && data.meals[0]) {
            recipeData = transformMealDetailToRecipe(data.meals[0]);
          }
        } else {
          // NẾU KHÔNG -> Tìm trong Firestore như cũ
          console.log(`Fetching Firestore recipe with ID: ${id}`);
          const docRef = doc(db, "recipes", id);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            recipeData = { id: docSnap.id, ...docSnap.data() } as Recipe;
          }
        }

        if (recipeData) {
          setRecipe(recipeData);
          setCheckedIngredients(
            new Array(recipeData.ingredients.length).fill(false)
          );
        }
      } catch (err) {
        console.error("Error fetching recipe:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchRecipeData();
  }, [id]);
  // --- KẾT THÚC THAY ĐỔI 2 ---

  useEffect(() => {
    if (isCookingMode && videoRef.current) {
      videoRef.current.replayAsync();
    }
  }, [currentStep, isCookingMode]);

  const handleToggleIngredient = (index: number) => {
    const newCheckedState = [...checkedIngredients];
    newCheckedState[index] = !newCheckedState[index];
    setCheckedIngredients(newCheckedState);
  };

  const handleStartCooking = () => setIsCookingMode(true);
  const handleExitCooking = () => {
    setIsCookingMode(false);
    setCurrentStep(0);
  };
  const handleFinishCooking = () => {
    if (recipe) {
      addCookedRecipe(recipe.id);
    }
    handleExitCooking();
  };
  const handleNextStep = () => {
    if (recipe && currentStep < recipe.instructions.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };
  const handlePrevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const renderInteractiveIngredients = () => (
    <View style={styles.tabContent}>
      {recipe?.ingredients.map((item, index) => (
        <Pressable
          key={index}
          style={styles.ingredientRow}
          onPress={() => handleToggleIngredient(index)}
        >
          <MaterialCommunityIcons
            name={
              checkedIngredients[index]
                ? "checkbox-marked-circle"
                : "checkbox-blank-circle-outline"
            }
            size={24}
            color={checkedIngredients[index] ? "#4CAF50" : "#888"}
          />
          <Text
            style={[
              styles.ingredientItem,
              checkedIngredients[index] && styles.ingredientChecked,
            ]}
          >
            {item}
          </Text>
        </Pressable>
      ))}
    </View>
  );

  const renderCookingMode = () => {
    if (!recipe) return null;

    const totalSteps = recipe.instructions.length;
    const isLastStep = currentStep === totalSteps - 1;
    const step = recipe.instructions[currentStep];
    // Logic isNewFormat sẽ tự động xử lý đúng
    // vì công thức từ API có instructions là mảng string
    const isNewFormat = typeof step === "object" && step !== null;

    return (
      <View style={styles.cookingModeContainer}>
        <StatusBar hidden />
        <View style={styles.progressContainer}>
          <View
            style={[
              styles.progressBar,
              { width: `${((currentStep + 1) / totalSteps) * 100}%` },
            ]}
          />
        </View>

        <View style={styles.cookingHeader}>
          <Text style={styles.cookingStepCounter}>
            STEP {currentStep + 1}/{totalSteps}
          </Text>
          <Pressable onPress={handleExitCooking}>
            <Ionicons name="close-circle" size={30} color="#555" />
          </Pressable>
        </View>

        <View style={styles.mediaContainer}>
          {isNewFormat && step.video_url ? (
            <Video
              ref={videoRef}
              style={styles.video}
              source={{ uri: step.video_url }}
              useNativeControls={false}
              resizeMode={ResizeMode.CONTAIN}
              shouldPlay={true}
              isLooping
            />
          ) : (
            <Image
              source={{ uri: isNewFormat ? step.image : recipe.image }}
              style={styles.stepImage}
            />
          )}
        </View>

        <View style={styles.cookingStepContent}>
          <Text style={styles.cookingInstruction}>
            {isNewFormat ? step.text : step}
          </Text>
        </View>

        <View style={styles.cookingNav}>
          <TouchableOpacity
            onPress={handlePrevStep}
            disabled={currentStep === 0}
            style={[
              styles.navButton,
              currentStep === 0 && styles.disabledButton,
            ]}
          >
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={isLastStep ? handleFinishCooking : handleNextStep}
            style={[
              styles.navButton,
              isLastStep ? styles.finishButton : styles.nextButton,
            ]}
          >
            <Text
              style={[
                styles.navButtonText,
                isLastStep && styles.finishButtonText,
              ]}
            >
              {isLastStep ? "Finish" : "Next"}
            </Text>
            {!isLastStep && (
              <Ionicons name="arrow-forward" size={24} color="#fff" />
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderRecipeDetails = () => (
    <>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        <View style={styles.imageContainer}>
          <Image source={{ uri: recipe!.image }} style={styles.image} />
        </View>
        <View style={styles.contentContainer}>
          <Text style={styles.title}>{recipe!.name}</Text>
          <View style={styles.metaContainer}>
            <View style={styles.metaItem}>
              <Ionicons name="time-outline" size={24} color="#888" />
              <Text style={styles.metaText}>{recipe!.prepTime}</Text>
            </View>
            <View style={styles.metaItem}>
              <MaterialCommunityIcons name="chef-hat" size={24} color="#888" />
              <Text style={styles.metaText}>{recipe!.difficulty}</Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="person-outline" size={24} color="#888" />
              <Text style={styles.metaText}>{recipe!.servings}</Text>
            </View>
          </View>
          <Text style={styles.description}>{recipe!.description}</Text>
          <Text style={styles.sectionTitle}>Ingredients</Text>
          {renderInteractiveIngredients()}
        </View>
      </ScrollView>

      <Pressable onPress={() => router.back()} style={styles.backButton}>
        <Ionicons name="arrow-back" size={28} color="#fff" />
      </Pressable>

      <View style={styles.footer}>
        <Pressable style={styles.cookButton} onPress={handleStartCooking}>
          <MaterialCommunityIcons
            name="silverware-fork-knife"
            size={24}
            color="#fff"
          />
          <Text style={styles.cookButtonText}>Start Cooking</Text>
        </Pressable>
      </View>
    </>
  );

  if (loading) {
    return (
      <ActivityIndicator
        size="large"
        color="#A0522D"
        style={{ flex: 1, justifyContent: "center" }}
      />
    );
  }

  if (!recipe) {
    return (
      <SafeAreaView
        style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
      >
        <Text>Recipe not found.</Text>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.safeArea}>
      <Stack.Screen options={{ headerShown: false }} />
      {isCookingMode ? renderCookingMode() : renderRecipeDetails()}
    </View>
  );
};

export default RecipeDetailScreen;

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#fff" },
  imageContainer: {
    width: "100%",
    height: 350,
  },
  image: { width: "100%", height: "100%" },
  backButton: {
    position: "absolute",
    top: 50,
    left: 20,
    backgroundColor: "rgba(0,0,0,0.4)",
    padding: 8,
    borderRadius: 25,
    zIndex: 10,
  },
  contentContainer: {
    marginTop: -30,
    padding: 20,
    paddingBottom: 20,
    backgroundColor: "white",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  title: {
    fontFamily: "serif",
    fontSize: 32,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
  },
  metaContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: "#f9f9f9",
    borderRadius: 12,
    paddingVertical: 15,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#eee",
  },
  metaItem: { alignItems: "center" },
  metaText: { color: "#555", marginTop: 4, fontSize: 14 },
  description: {
    fontSize: 16,
    color: "#666",
    lineHeight: 24,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "bold",
    fontFamily: "serif",
    color: "#333",
    marginBottom: 15,
    borderLeftWidth: 4,
    borderLeftColor: "#8B4513",
    paddingLeft: 10,
  },
  tabContent: { paddingHorizontal: 0 },
  ingredientRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  ingredientItem: { fontSize: 16, color: "#333", marginLeft: 15, flex: 1 },
  ingredientChecked: { textDecorationLine: "line-through", color: "#aaa" },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    borderTopWidth: 1,
    borderTopColor: "#eee",
  },
  cookButton: {
    backgroundColor: "#8B4513",
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
  },
  cookButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    marginLeft: 10,
  },

  cookingModeContainer: {
    flex: 1,
    backgroundColor: "#fff",
  },
  progressContainer: {
    height: 8,
    backgroundColor: "#eee",
    marginHorizontal: 20,
    borderRadius: 4,
    marginTop: 50,
  },
  progressBar: {
    height: "100%",
    backgroundColor: "#D32F2F",
    borderRadius: 4,
  },
  cookingHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginTop: 20,
  },
  cookingStepCounter: { fontSize: 16, fontWeight: "bold", color: "#888" },
  mediaContainer: {
    flex: 1,
    marginVertical: 20,
    backgroundColor: "#000",
  },
  video: {
    width: "100%",
    height: "100%",
  },
  stepImage: {
    width: "100%",
    height: "100%",
    resizeMode: "contain",
  },
  cookingStepContent: {
    paddingHorizontal: 25,
    minHeight: 150,
    justifyContent: "center",
  },
  cookingInstruction: {
    fontSize: 24,
    lineHeight: 36,
    textAlign: "left",
    color: "#333",
    fontFamily: "serif",
  },
  cookingNav: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: "#eee",
    paddingBottom: 30,
  },
  navButton: {
    padding: 15,
    borderRadius: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  nextButton: {
    backgroundColor: "#333",
    flex: 1,
    marginLeft: 10,
  },
  finishButton: {
    backgroundColor: "#4CAF50",
    flex: 1,
    marginLeft: 10,
  },
  disabledButton: {
    backgroundColor: "#f0f0f0",
  },
  navButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    marginLeft: 8,
  },
  finishButtonText: {
    marginLeft: 0,
  },
});
