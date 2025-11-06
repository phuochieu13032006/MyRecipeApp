// File: context/FavoritesContext.tsx (Phiên bản đã nâng cấp với thông báo lỗi)

import {
  arrayRemove,
  arrayUnion,
  doc,
  getDoc,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import React, { createContext, useContext, useEffect, useState } from "react";
import { Alert } from "react-native";
import { auth, db } from "../firebaseConfig";

interface FavoritesContextType {
  favoriteIds: string[];
  addFavorite: (recipeId: string) => void;
  removeFavorite: (recipeId: string) => void;
  isFavorite: (recipeId: string) => boolean;
  loading: boolean;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(
  undefined
);

export const FavoritesProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const user = auth.currentUser;

  useEffect(() => {
    // Listener này sẽ lắng nghe thay đổi trạng thái đăng nhập
    const unsubscribe = auth.onAuthStateChanged(async (currentUser) => {
      if (currentUser) {
        setLoading(true);
        const userDocRef = doc(db, "users", currentUser.uid);
        try {
          const docSnap = await getDoc(userDocRef);
          if (docSnap.exists() && docSnap.data().favorites) {
            setFavoriteIds(docSnap.data().favorites);
          } else {
            setFavoriteIds([]); // Reset nếu người dùng mới chưa có ds yêu thích
          }
        } catch (error) {
          console.error("Lỗi khi lấy dữ liệu favorites:", error);
        } finally {
          setLoading(false);
        }
      } else {
        // Nếu người dùng đăng xuất, xóa danh sách yêu thích
        setFavoriteIds([]);
        setLoading(false);
      }
    });

    return () => unsubscribe(); // Hủy listener khi component unmount
  }, []);

  const addFavorite = async (recipeId: string) => {
    const currentUser = auth.currentUser; // Luôn lấy user mới nhất
    // *** THÊM VÀO: Kiểm tra và thông báo lỗi rõ ràng nếu chưa đăng nhập ***
    if (!currentUser) {
      Alert.alert("Lỗi", "Bạn cần đăng nhập để sử dụng tính năng này.");
      return;
    }
    try {
      const userDocRef = doc(db, "users", currentUser.uid);
      await updateDoc(userDocRef, {
        favorites: arrayUnion(recipeId),
      });
      setFavoriteIds((prev) => [...prev, recipeId]);
      Alert.alert("Thành công", "Đã thêm món ăn vào mục Yêu thích!");
    } catch (e: any) {
      if (e.code === "not-found") {
        // Xử lý khi người dùng chưa có document
        await setDoc(doc(db, "users", currentUser.uid), {
          favorites: [recipeId],
          email: currentUser.email,
        });
        setFavoriteIds([recipeId]);
        Alert.alert("Thành công", "Đã thêm món ăn vào mục Yêu thích!");
      } else {
        // *** THÊM VÀO: Thông báo lỗi chi tiết ra console và cho người dùng ***
        console.error("Lỗi khi thêm vào Yêu thích: ", e);
        Alert.alert(
          "Lỗi",
          `Không thể thêm vào mục Yêu thích. Lỗi: ${e.message}`
        );
      }
    }
  };

  const removeFavorite = async (recipeId: string) => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;
    try {
      const userDocRef = doc(db, "users", currentUser.uid);
      await updateDoc(userDocRef, {
        favorites: arrayRemove(recipeId),
      });
      setFavoriteIds((prev) => prev.filter((id) => id !== recipeId));
    } catch (e: any) {
      // *** THÊM VÀO: Thông báo lỗi chi tiết ***
      console.error("Lỗi khi xóa khỏi Yêu thích: ", e);
      Alert.alert("Lỗi", `Không thể xóa khỏi mục Yêu thích. Lỗi: ${e.message}`);
    }
  };

  const isFavorite = (recipeId: string) => favoriteIds.includes(recipeId);

  return (
    <FavoritesContext.Provider
      value={{ favoriteIds, addFavorite, removeFavorite, isFavorite, loading }}
    >
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (context === undefined) {
    throw new Error("useFavorites must be used within a FavoritesProvider");
  }
  return context;
};
