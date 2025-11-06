import { onAuthStateChanged, User } from "firebase/auth";
import {
  deleteField,
  doc,
  getDoc,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import React, { createContext, useContext, useEffect, useState } from "react";
import { Alert } from "react-native";
import { auth, db } from "../firebaseConfig";

// Định dạng ngày thành 'YYYY-MM-DD' để làm ID document
const formatDate = (date: Date) => {
  return date.toISOString().split("T")[0];
};

interface MealPlan {
  breakfast?: string | null;
  lunch?: string | null;
  dinner?: string | null;
  snacks?: string | null;
}

interface MealPlanContextType {
  selectedDate: Date;
  setSelectedDate: (date: Date) => void;
  plan: MealPlan | null;
  loading: boolean;
  addMeal: (mealType: string, recipeId: string) => Promise<void>;
  removeMeal: (mealType: string) => Promise<void>;
}

const MealPlanContext = createContext<MealPlanContextType | undefined>(
  undefined
);

export const MealPlanProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [plan, setPlan] = useState<MealPlan | null>(null);
  const [loading, setLoading] = useState(false);

  // THAY ĐỔI 1: Sử dụng state để lưu thông tin user và lắng nghe thay đổi
  const [user, setUser] = useState<User | null>(() => auth.currentUser);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        // Reset state khi người dùng đăng xuất
        setPlan(null);
        setSelectedDate(new Date());
      }
    });
    return () => unsubscribe();
  }, []);

  // THAY ĐỔI 2: Thêm `user` vào dependency array để fetch lại data khi user thay đổi
  useEffect(() => {
    const fetchMealPlan = async () => {
      if (!user) {
        setPlan(null); // Xóa plan nếu không có user
        return;
      }
      setLoading(true);
      const dateId = formatDate(selectedDate);
      const planDocRef = doc(db, "users", user.uid, "mealPlans", dateId);
      try {
        const docSnap = await getDoc(planDocRef);
        if (docSnap.exists()) {
          setPlan(docSnap.data() as MealPlan);
        } else {
          setPlan(null);
        }
      } catch (error) {
        console.error("Lỗi khi lấy meal plan: ", error);
        setPlan(null);
      } finally {
        setLoading(false);
      }
    };

    fetchMealPlan();
  }, [selectedDate, user]);

  const addMeal = async (mealType: string, recipeId: string) => {
    if (!user) {
      Alert.alert("Lỗi", "Bạn cần đăng nhập để sử dụng tính năng này.");
      return;
    }
    const dateId = formatDate(selectedDate);
    const planDocRef = doc(db, "users", user.uid, "mealPlans", dateId);
    const mealTypeKey = mealType.toLowerCase();

    try {
      await setDoc(planDocRef, { [mealTypeKey]: recipeId }, { merge: true });
      setPlan((prevPlan) => ({
        ...prevPlan,
        [mealTypeKey]: recipeId,
      }));
      Alert.alert("Thành công", `Đã thêm món ăn vào bữa ${mealType}.`);
    } catch (error) {
      console.error("Lỗi khi thêm món ăn: ", error);
      Alert.alert("Lỗi", "Không thể cập nhật kế hoạch.");
    }
  };

  const removeMeal = async (mealType: string) => {
    if (!user) {
      Alert.alert("Lỗi", "Bạn cần đăng nhập để sử dụng tính năng này.");
      return;
    }
    const dateId = formatDate(selectedDate);
    const planDocRef = doc(db, "users", user.uid, "mealPlans", dateId);
    const mealTypeKey = mealType.toLowerCase();

    try {
      await updateDoc(planDocRef, {
        [mealTypeKey]: deleteField(),
      });
      setPlan((prevPlan) => {
        if (!prevPlan) return null;
        const newPlan = { ...prevPlan };
        delete newPlan[mealTypeKey as keyof MealPlan];
        return newPlan;
      });
    } catch (error) {
      console.error("Lỗi khi xóa món ăn: ", error);
      Alert.alert("Lỗi", "Không thể cập nhật kế hoạch.");
    }
  };

  return (
    <MealPlanContext.Provider
      value={{
        selectedDate,
        setSelectedDate,
        plan,
        loading,
        addMeal,
        removeMeal,
      }}
    >
      {children}
    </MealPlanContext.Provider>
  );
};

export const useMealPlan = () => {
  const context = useContext(MealPlanContext);
  if (!context) {
    throw new Error("useMealPlan must be used within a MealPlanProvider");
  }
  return context;
};
