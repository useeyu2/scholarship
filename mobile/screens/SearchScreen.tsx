import React, { useState } from "react";
import { View, Text, StyleSheet, TextInput, TouchableOpacity, FlatList } from "react-native";

const mockOpportunities = [
  { id: "1", title: "Engineering Scholarship", category: "Scholarship", location: "Nigeria" },
  { id: "2", title: "Tech Internship", category: "Internship", location: "Remote" },
  { id: "3", title: "Business Job", category: "Job", location: "Lagos" },
];

export default function SearchScreen({ navigation }: any) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredOpportunities, setFilteredOpportunities] = useState(mockOpportunities);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    const filtered = mockOpportunities.filter((opp) =>
      opp.title.toLowerCase().includes(query.toLowerCase())
    );
    setFilteredOpportunities(filtered);
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.searchInput}
        placeholder="Search opportunities..."
        value={searchQuery}
        onChangeText={handleSearch}
      />
      <FlatList
        data={filteredOpportunities}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.opportunityItem}
            onPress={() => navigation.navigate("Details", { opportunity: item })}
          >
            <Text style={styles.opportunityTitle}>{item.title}</Text>
            <Text style={styles.opportunityMeta}>
              {item.category} • {item.location}
            </Text>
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
  searchInput: {
    height: 40,
    borderColor: "#d1d5db",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 16,
    backgroundColor: "#ffffff",
  },
  opportunityItem: {
    backgroundColor: "#ffffff",
    padding: 16,
    marginBottom: 8,
    borderRadius: 8,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  opportunityTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  opportunityMeta: {
    fontSize: 14,
    color: "#6b7280",
    marginTop: 4,
  },
});