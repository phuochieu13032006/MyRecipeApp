// File: utils/dataTransformer.ts

// --- HÀM CŨ, GIỮ NGUYÊN ---
interface Recipe {
  id: string;
  name: string;
  image: string;
  category: string;
  difficulty: string;
  description?: string;
}
export function transformMealDbToRecipe(meal: any): Recipe {
  const description = `Một món ăn ${meal.strCategory} hấp dẫn từ vùng ${meal.strArea}.`;
  return {
    id: meal.idMeal,
    name: meal.strMeal,
    image: meal.strMealThumb,
    category: meal.strCategory,
    difficulty: "Cơ bản",
    description: description,
  };
}

// --- BẮT ĐẦU THÊM CODE MỚI ---

// Interface này đầy đủ hơn, khớp với interface trong file [id].tsx
interface DetailedRecipe {
  id: string;
  name: string;
  image: string;
  prepTime: string;
  difficulty: string;
  servings: string;
  description: string;
  ingredients: string[];
  instructions: string[]; // API chỉ trả về mảng string, không có video
}

/**
 * Biến đổi dữ liệu chi tiết của một món ăn từ TheMealDB API
 * thành cấu trúc DetailedRecipe mà màn hình chi tiết có thể hiểu.
 * @param meal - Object meal chi tiết từ API
 * @returns Object DetailedRecipe đã được chuẩn hóa
 */
export function transformMealDetailToRecipe(meal: any): DetailedRecipe {
  const ingredients: string[] = [];
  // TheMealDB có từ strIngredient1 đến strIngredient20
  for (let i = 1; i <= 20; i++) {
    const ingredient = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];
    // Chỉ thêm vào nếu có cả nguyên liệu và liều lượng
    if (ingredient && ingredient.trim() !== "") {
      ingredients.push(`${measure} ${ingredient}`);
    } else {
      break;
    }
  }

  // Tách các bước hướng dẫn bằng dấu xuống dòng và lọc bỏ các dòng trống
  const instructions = meal.strInstructions
    .split(/\r?\n/)
    .filter((step: string) => step.trim() !== "");

  return {
    id: meal.idMeal,
    name: meal.strMeal,
    image: meal.strMealThumb,
    // Gán giá trị mặc định cho các trường không có trong API
    prepTime: "Không rõ",
    difficulty: "Cơ bản",
    servings: "Không rõ",
    description: `Một món ăn ${meal.strCategory} hấp dẫn từ vùng ${meal.strArea}.`,
    ingredients: ingredients,
    instructions: instructions,
  };
}
// --- KẾT THÚC THÊM CODE MỚI ---
