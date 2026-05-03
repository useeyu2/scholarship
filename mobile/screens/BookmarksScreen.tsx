import React from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from "react-native";

const mockBookmarks = [
  { id: "1", title: "Engineering Scholarship", category: "Scholarship" },
  { id: "2", title: "Tech Internship", category: "Internship" },
];

export default function BookmarksScreen({ navigation }: any) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Bookmarked Opportunities</Text>
      <FlatList
        data={mockBookmarks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.bookmarkItem}
            onPress={() => navigation.navigate("Details", { opportunity: item })}
          >
            <Text style={styles.bookmarkTitle}>{item.title}</Text>
            <Text style={styles.bookmarkMeta}>{item.category}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#f8fafc",
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 16,
  },
  bookmarkItem: {
    backgroundColor: "#ffffff",
    padding: 16,
    marginBottom: 8,
    borderRadius: 8,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  bookmarkTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  bookmarkMeta: {
    fontSize: 14,
    color: "#6b7280",
    marginTop: 4,
  },
});