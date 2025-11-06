// File: components/FilterModal.tsx

import React, { FC, useEffect, useState } from "react";
import {
  Modal,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface FilterModalProps {
  visible: boolean;
  onClose: () => void;
  onApply: (filters: { category: string[]; difficulty: string[] }) => void;
  categories: string[];
  difficulties: string[];
  initialFilters: { category: string[]; difficulty: string[] };
}

const FilterModal: FC<FilterModalProps> = ({
  visible,
  onClose,
  onApply,
  categories,
  difficulties,
  initialFilters,
}) => {
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedDifficulties, setSelectedDifficulties] = useState<string[]>(
    []
  );

  useEffect(() => {
    if (visible) {
      setSelectedCategories(initialFilters.category);
      setSelectedDifficulties(initialFilters.difficulty);
    }
  }, [visible, initialFilters]);

  const toggleSelection = (
    item: string,
    selection: string[],
    setSelection: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    setSelection((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const handleApply = () =>
    onApply({ category: selectedCategories, difficulty: selectedDifficulties });
  const handleReset = () => {
    setSelectedCategories([]);
    setSelectedDifficulties([]);
    onApply({ category: [], difficulty: [] });
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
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
                  selectedCategories.includes(cat) && styles.optionSelected,
                ]}
                onPress={() =>
                  toggleSelection(
                    cat,
                    selectedCategories,
                    setSelectedCategories
                  )
                }
              >
                <Text
                  style={[
                    styles.optionText,
                    selectedCategories.includes(cat) &&
                      styles.optionTextSelected,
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
                  selectedDifficulties.includes(diff) && styles.optionSelected,
                ]}
                onPress={() =>
                  toggleSelection(
                    diff,
                    selectedDifficulties,
                    setSelectedDifficulties
                  )
                }
              >
                <Text
                  style={[
                    styles.optionText,
                    selectedDifficulties.includes(diff) &&
                      styles.optionTextSelected,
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
              <Text style={styles.buttonText}>Reset</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.applyButton]}
              onPress={handleApply}
            >
              <Text style={styles.buttonText}>Apply Filters</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    backgroundColor: "white",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    minHeight: "50%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    paddingBottom: 10,
  },
  modalTitle: { fontSize: 20, fontWeight: "bold" },
  modalCloseButton: { fontSize: 16, color: "#D32F2F" },
  modalSectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: 20,
    marginBottom: 10,
  },
  optionsContainer: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  option: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: "#f0f0f0",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  optionSelected: { backgroundColor: "#D32F2F", borderColor: "#D32F2F" },
  optionText: { fontSize: 14, color: "#333" },
  optionTextSelected: { color: "#fff" },
  modalFooter: {
    flexDirection: "row",
    marginTop: "auto",
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: "#eee",
  },
  button: { flex: 1, padding: 15, borderRadius: 15, alignItems: "center" },
  resetButton: { backgroundColor: "#f0f0f0", marginRight: 10 },
  applyButton: { backgroundColor: "#333" },
  buttonText: { fontSize: 16, fontWeight: "bold", color: "#333" },
  applyButtonText: { color: "#fff" },
});

export default FilterModal;
