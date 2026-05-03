import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";

export default function DetailsScreen({ route, navigation }: any) {
  const { opportunity } = route.params;

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>{opportunity.title}</Text>
      <Text style={styles.meta}>
        {opportunity.category} • {opportunity.location}
      </Text>
      <Text style={styles.description}>
        This is a detailed description of the opportunity. It includes eligibility criteria, requirements, and how to apply.
      </Text>
      <TouchableOpacity style={styles.button} onPress={() => navigation.navigate("Bookmarks")}>
        <Text style={styles.buttonText}>Bookmark</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#f8fafc",
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 8,
  },
  meta: {
    fontSize: 16,
    color: "#6b7280",
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 32,
  },
  button: {
    backgroundColor: "#1f2937",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
});