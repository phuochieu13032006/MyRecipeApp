import { onAuthStateChanged, User } from "firebase/auth";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  Timestamp,
  where,
} from "firebase/firestore";
import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { Alert } from "react-native";
import { auth, db } from "../firebaseConfig";

export interface Review {
  id: string;
  recipeId: string;
  recipeName: string;
  recipeImage: string;
  rating: number;
  comment: string;
  createdAt: Timestamp;
  userId: string;
  userName: string;
}

interface ReviewsContextType {
  myReviews: Review[];
  addReview: (
    reviewData: Omit<Review, "id" | "createdAt" | "userId" | "userName">
  ) => Promise<void>;
  deleteReview: (reviewId: string) => Promise<void>;
  loading: boolean;
}

const ReviewsContext = createContext<ReviewsContextType | undefined>(undefined);

export const ReviewsProvider = ({ children }: { children: ReactNode }) => {
  const [myReviews, setMyReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(() => auth.currentUser);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        setMyReviews([]); // Clear reviews on logout
      }
    });
    return () => unsubscribe();
  }, []);

  const fetchMyReviews = useCallback(async () => {
    if (user) {
      setLoading(true);
      try {
        const reviewsQuery = query(
          collection(db, "reviews"),
          where("userId", "==", user.uid)
        );
        const reviewsSnapshot = await getDocs(reviewsQuery);
        setMyReviews(
          reviewsSnapshot.docs.map(
            (doc) => ({ id: doc.id, ...doc.data() } as Review)
          )
        );
      } catch (error) {
        console.error("Error fetching user reviews:", error);
      } finally {
        setLoading(false);
      }
    } else {
      setMyReviews([]);
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchMyReviews();
  }, [fetchMyReviews]);

  const addReview = async (
    reviewData: Omit<Review, "id" | "createdAt" | "userId" | "userName">
  ) => {
    if (!user) {
      Alert.alert("Error", "You must be logged in to leave a review.");
      return;
    }
    try {
      const newReview = {
        ...reviewData,
        userId: user.uid,
        userName: user.email?.split("@")[0] || "Anonymous",
        createdAt: Timestamp.now(),
      };
      const docRef = await addDoc(collection(db, "reviews"), newReview);
      setMyReviews((prev) => [{ id: docRef.id, ...newReview }, ...prev]);
      Alert.alert("Success", "Your review has been submitted!");
    } catch (error) {
      console.error("Error adding review:", error);
      Alert.alert("Error", "Could not submit your review.");
    }
  };

  const deleteReview = async (reviewId: string) => {
    Alert.alert(
      "Delete Review",
      "Are you sure you want to delete this review?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteDoc(doc(db, "reviews", reviewId));
              setMyReviews((prev) =>
                prev.filter((review) => review.id !== reviewId)
              );
            } catch (error) {
              console.error("Error deleting review:", error);
              Alert.alert("Error", "Could not delete review.");
            }
          },
        },
      ]
    );
  };

  return (
    <ReviewsContext.Provider
      value={{ myReviews, addReview, deleteReview, loading }}
    >
      {children}
    </ReviewsContext.Provider>
  );
};

export const useReviews = () => {
  const context = useContext(ReviewsContext);
  if (context === undefined) {
    throw new Error("useReviews must be used within a ReviewsProvider");
  }
  return context;
};
