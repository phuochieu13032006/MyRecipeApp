import { onAuthStateChanged, User } from "firebase/auth";
import {
  arrayRemove,
  arrayUnion,
  doc,
  getDoc,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import { Alert } from "react-native";
import { auth, db } from "../firebaseConfig";

interface CookedRecipesContextType {
  cookedRecipeIds: string[];
  addCookedRecipe: (recipeId: string) => Promise<void>;
  removeCookedRecipe: (recipeId: string) => Promise<void>;
  isCooked: (recipeId: string) => boolean;
  loading: boolean;
}

const CookedRecipesContext = createContext<
  CookedRecipesContextType | undefined
>(undefined);

export const CookedRecipesProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [cookedRecipeIds, setCookedRecipeIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(() => auth.currentUser);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const fetchCookedRecipes = async () => {
      if (user) {
        setLoading(true);
        const userDocRef = doc(db, "users", user.uid);
        try {
          const docSnap = await getDoc(userDocRef);
          if (docSnap.exists() && docSnap.data().cookedRecipes) {
            setCookedRecipeIds(docSnap.data().cookedRecipes);
          } else {
            setCookedRecipeIds([]);
          }
        } catch (error) {
          console.error("Lỗi khi lấy danh sách món đã nấu: ", error);
        } finally {
          setLoading(false);
        }
      } else {
        setCookedRecipeIds([]);
        setLoading(false);
      }
    };

    fetchCookedRecipes();
  }, [user]);

  const addCookedRecipe = async (recipeId: string) => {
    if (!user) {
      Alert.alert("Lỗi", "Bạn cần đăng nhập để sử dụng tính năng này.");
      return;
    }
    const userDocRef = doc(db, "users", user.uid);
    try {
      // Dùng arrayUnion để tránh thêm trùng lặp
      await updateDoc(userDocRef, {
        cookedRecipes: arrayUnion(recipeId),
      });
      setCookedRecipeIds((prev) =>
        prev.includes(recipeId) ? prev : [...prev, recipeId]
      );
      Alert.alert("Hoàn thành!", "Đã lưu món ăn vào danh sách đã nấu.");
    } catch (e: any) {
      if (e.code === "not-found") {
        await setDoc(userDocRef, {
          cookedRecipes: [recipeId],
          email: user.email,
        });
        setCookedRecipeIds([recipeId]);
        Alert.alert("Hoàn thành!", "Đã lưu món ăn vào danh sách đã nấu.");
      } else {
        console.error("Lỗi khi lưu món đã nấu: ", e);
        Alert.alert("Lỗi", `Không thể lưu món ăn. Lỗi: ${e.message}`);
      }
    }
  };

  const removeCookedRecipe = async (recipeId: string) => {
    if (!user) return;
    const userDocRef = doc(db, "users", user.uid);
    try {
      await updateDoc(userDocRef, {
        cookedRecipes: arrayRemove(recipeId),
      });
      setCookedRecipeIds((prev) => prev.filter((id) => id !== recipeId));
    } catch (e: any) {
      console.error("Lỗi khi xóa món đã nấu: ", e);
      Alert.alert("Lỗi", `Không thể xóa món ăn. Lỗi: ${e.message}`);
    }
  };

  const isCooked = (recipeId: string) => cookedRecipeIds.includes(recipeId);

  return (
    <CookedRecipesContext.Provider
      value={{
        cookedRecipeIds,
        addCookedRecipe,
        removeCookedRecipe,
        isCooked,
        loading,
      }}
    >
      {children}
    </CookedRecipesContext.Provider>
  );
};

export const useCookedRecipes = () => {
  const context = useContext(CookedRecipesContext);
  if (context === undefined) {
    throw new Error(
      "useCookedRecipes must be used within a CookedRecipesProvider"
    );
  }
  return context;
};
