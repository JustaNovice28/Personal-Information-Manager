import { useEffect, useState } from "react";
import {
    FlatList,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { useAppDispatch, useAppSelector } from "../../store";
import {
    addEntryRequest,
    deleteEntryRequest,
    fetchEntriesRequest,
} from "../../store/entriesSlice";

export default function EntriesScreen() {
  const dispatch = useAppDispatch();
  const { items, loading, error } = useAppSelector((s) => s.entries);

  // useState: local form fields
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [value, setValue] = useState("");
  const [formError, setFormError] = useState<string | undefined>();

  // useEffect: load entries once when the screen mounts
  useEffect(() => {
    dispatch(fetchEntriesRequest());
  }, [dispatch]);

  const handleAdd = () => {
    if (!title.trim() || !category.trim() || !value.trim()) {
      setFormError("Title, category and value are all required.");
      return;
    }
    setFormError(undefined);
    dispatch(
      addEntryRequest({
        title: title.trim(),
        category: category.trim(),
        value: value.trim(),
      }),
    );
    setTitle("");
    setCategory("");
    setValue("");
  };

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={{ padding: 20 }}
      data={items}
      keyExtractor={(e) => e.id}
      ListHeaderComponent={
        <View>
          <Text style={styles.title}>My Information</Text>
          <Text style={styles.hint}>
            Save details you need often. Do not store passwords here.
          </Text>

          {(formError || error) && (
            <Text style={styles.error}>{formError ?? error}</Text>
          )}

          <TextInput
            style={styles.input}
            placeholder="Title (e.g. School email)"
            value={title}
            onChangeText={setTitle}
          />
          <TextInput
            style={styles.input}
            placeholder="Category (e.g. School)"
            value={category}
            onChangeText={setCategory}
          />
          <TextInput
            style={styles.input}
            placeholder="Value"
            value={value}
            onChangeText={setValue}
          />

          <TouchableOpacity
            style={styles.addBtn}
            onPress={handleAdd}
            disabled={loading}
          >
            <Text style={styles.addBtnText}>
              {loading ? "Please wait…" : "Add entry"}
            </Text>
          </TouchableOpacity>
          <Text style={styles.sectionLabel}>Saved ({items.length})</Text>
        </View>
      }
      ListEmptyComponent={
        <Text style={styles.empty}>
          {loading ? "Loading…" : "No entries yet."}
        </Text>
      }
      renderItem={({ item }) => (
        <View style={styles.card}>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardCategory}>{item.category}</Text>
            <Text style={styles.cardValue}>{item.value}</Text>
          </View>
          <TouchableOpacity
            onPress={() => dispatch(deleteEntryRequest(item.id))}
          >
            <Text style={styles.delete}>Delete</Text>
          </TouchableOpacity>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc" },
  title: { fontSize: 20, fontWeight: "800", color: "#1e293b" },
  hint: { fontSize: 12, color: "#64748b", marginTop: 4, marginBottom: 16 },
  input: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#fff",
    marginBottom: 10,
  },
  addBtn: {
    backgroundColor: "#2563eb",
    borderRadius: 10,
    paddingVertical: 12,
    marginTop: 4,
  },
  addBtnText: { color: "#fff", textAlign: "center", fontWeight: "700" },
  sectionLabel: {
    marginTop: 24,
    marginBottom: 8,
    fontWeight: "700",
    color: "#1e293b",
  },
  empty: { color: "#64748b", textAlign: "center", marginTop: 12 },
  error: { color: "#dc2626", marginBottom: 10, fontSize: 13 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  cardTitle: { fontWeight: "700", color: "#1e293b" },
  cardCategory: { fontSize: 12, color: "#64748b", marginTop: 2 },
  cardValue: { color: "#334155", marginTop: 4 },
  delete: { color: "#dc2626", fontWeight: "600" },
});
