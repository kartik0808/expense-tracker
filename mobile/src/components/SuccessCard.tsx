import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Expense } from '../types/expense';

interface SuccessCardProps {
  expense: Expense | null;
}

function formatAmount(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    const symbol = currency === 'INR' ? '₹' : `${currency} `;
    return `${symbol}${amount.toFixed(2)}`;
  }
}

const SuccessCard: React.FC<SuccessCardProps> = ({ expense }) => {
  if (!expense) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Expense added</Text>
      <Text style={styles.amount}>
        {formatAmount(expense.amount, expense.currency)}
      </Text>
      <Text style={styles.category}>{expense.category}</Text>
      <Text style={styles.description}>{expense.description}</Text>
      {expense.merchant ? (
        <Text style={styles.merchant}>Merchant: {expense.merchant}</Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
    marginHorizontal: 24,
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#ecfdf3',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6ee7b7',
    marginBottom: 4,
  },
  amount: {
    fontSize: 20,
    fontWeight: '700',
    color: '#166534',
  },
  category: {
    marginTop: 4,
    fontSize: 13,
    color: '#a7f3d0',
  },
  description: {
    marginTop: 4,
    fontSize: 14,
    color: '#e5e7eb',
  },
  merchant: {
    marginTop: 4,
    fontSize: 13,
    color: '#d1fae5',
  },
});

export default SuccessCard;


