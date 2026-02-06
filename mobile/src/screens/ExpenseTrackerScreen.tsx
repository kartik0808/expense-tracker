import React, { useEffect, useMemo, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import Header from '../components/Header';
import ExpenseInput from '../components/ExpenseInput';
import SuccessCard from '../components/SuccessCard';
import ExpenseList from '../components/ExpenseList';
import { Expense } from '../types/expense';
import { createExpenseFromInput, deleteExpenseById, fetchExpenses } from '../services/api';
import SearchBar from '../components/SearchBar';

const ExpenseTrackerScreen: React.FC = () => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const [lastCreated, setLastCreated] = useState<Expense | null>(null);
  const [hideSuccessTimeout, setHideSuccessTimeout] = useState<NodeJS.Timeout | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const loadExpenses = async () => {
    try {
      const data = await fetchExpenses();
      setExpenses(data);
    } catch (error) {
      console.error('Failed to load expenses', error);
      Alert.alert('Error', 'Failed to load expenses. Please try again.');
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    void loadExpenses();
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const data = await fetchExpenses();
      setExpenses(data);
    } catch (error) {
      console.error('Failed to refresh expenses', error);
      Alert.alert('Error', 'Failed to refresh expenses. Please try again.');
    } finally {
      setRefreshing(false);
    }
  };

  const handleAddExpense = async (input: string) => {
    setAdding(true);
    setAddError(null);
    try {
      const created = await createExpenseFromInput(input);
      setLastCreated(created);

      if (hideSuccessTimeout) {
        clearTimeout(hideSuccessTimeout);
      }
      const timeout = setTimeout(() => {
        setLastCreated(null);
      }, 3000);
      setHideSuccessTimeout(timeout);
      setExpenses((prev) => [created, ...prev]);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to add expense.';
      setAddError(message);
      Alert.alert('Error', message);
    } finally {
      setAdding(false);
    }
  };

  const performDeleteExpense = async (expense: Expense) => {
    setDeletingId(expense.id);
    const previous = expenses;
    // Optimistic remove
    setExpenses((prev) => prev.filter((item) => item.id !== expense.id));

    try {
      await deleteExpenseById(expense.id);
      if (lastCreated && lastCreated.id === expense.id) {
        setLastCreated(null);
      }
    } catch (error) {
      console.error('Failed to delete expense', error);
      // Rollback
      setExpenses(previous);
      const message = error instanceof Error ? error.message : 'Failed to delete expense.';
      Alert.alert('Error', message);
    } finally {
      setDeletingId(null);
    }
  };

  const handleDeleteRequest = (expense: Expense) => {
    Alert.alert('Delete this expense?', 'This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          void performDeleteExpense(expense);
        },
      },
    ]);
  };

  const filteredExpenses = useMemo(() => {
    if (!searchQuery.trim()) return expenses;

    const q = searchQuery.toLowerCase();
    return expenses.filter((exp) => {
      return (
        exp.description.toLowerCase().includes(q) ||
        exp.category.toLowerCase().includes(q) ||
        (exp.merchant ?? '').toLowerCase().includes(q) ||
        exp.original_input.toLowerCase().includes(q)
      );
    });
  }, [expenses, searchQuery]);

  return (
    <View style={styles.container}>
      <Header />
      <SearchBar value={searchQuery} onChange={setSearchQuery} />
      <ExpenseInput loading={adding} error={addError} onSubmit={handleAddExpense} />
      <ExpenseList
        expenses={filteredExpenses}
        loading={loadingList}
        refreshing={refreshing}
        onRefresh={handleRefresh}
        deletingId={deletingId}
        onDelete={handleDeleteRequest}
      />
      <SuccessCard expense={lastCreated} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
});

export default ExpenseTrackerScreen;


