import React, { useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

interface ExpenseInputProps {
  loading: boolean;
  error?: string | null;
  onSubmit: (input: string) => Promise<void> | void;
}

const ExpenseInput: React.FC<ExpenseInputProps> = ({ loading, error, onSubmit }) => {
  const [value, setValue] = useState('');

  const handleAdd = async () => {
    const trimmed = value.trim();
    if (!trimmed || loading) return;

    await onSubmit(trimmed);
    Keyboard.dismiss();
    setValue('');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Describe your expense</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={setValue}
        placeholder="e.g., Spent 500 on groceries at BigBazaar"
        placeholderTextColor="#6b7280"
        multiline
        editable={!loading}
      />
      <View style={styles.footerRow}>
        <Pressable
          onPress={handleAdd}
          disabled={loading || !value.trim()}
          style={({ pressed }) => [
            styles.addButton,
            (loading || !value.trim()) && styles.addButtonDisabled,
            pressed && !loading && value.trim() && styles.addButtonPressed,
          ]}
        >
          {loading ? (
            <ActivityIndicator color="#0f172a" />
          ) : (
            <Text style={styles.addButtonText}>Add expense</Text>
          )}
        </Pressable>
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 8,
    marginHorizontal: 24,
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  label: {
    fontSize: 14,
    color: '#9ca3af',
    marginBottom: 8,
  },
  input: {
    minHeight: 60,
    maxHeight: 120,
    color: '#111827',
    fontSize: 15,
    paddingVertical: 8,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 8,
  },
  addButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#38bdf8',
  },
  addButtonDisabled: {
    opacity: 0.4,
  },
  addButtonPressed: {
    transform: [{ scale: 0.97 }],
  },
  addButtonText: {
    color: '#0f172a',
    fontWeight: '600',
    fontSize: 14,
  },
  errorText: {
    marginTop: 8,
    color: '#fecaca',
    fontSize: 13,
  },
});

export default ExpenseInput;


