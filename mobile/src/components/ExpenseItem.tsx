import React, { useMemo } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Expense } from '../types/expense';

interface ExpenseItemProps {
  expense: Expense;
  deleting: boolean;
  onDelete: (expense: Expense) => void;
}

function parseCreatedAt(iso: string): Date {
  // Backend stores SQLite datetime like "2025-01-20 10:30:00" in UTC.
  // Normalize to ISO UTC so Date parses it correctly as UTC, not local time.
  if (!iso) return new Date(NaN);

  let normalized = iso;

  // If there's no 'T', assume "YYYY-MM-DD HH:MM:SS" from SQLite
  if (!normalized.includes('T') && normalized.includes(' ')) {
    normalized = normalized.replace(' ', 'T');
  }

  // Ensure we treat it as UTC if there's no timezone info
  if (!/[zZ]|[+-]\d{2}:\d{2}$/.test(normalized)) {
    normalized = `${normalized}Z`;
  }

  return new Date(normalized);
}

function formatTimeAgo(iso: string): string {
  const created = parseCreatedAt(iso);
  const now = new Date();
  const diffMs = now.getTime() - created.getTime();

  if (Number.isNaN(diffMs)) return '';

  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);

  if (diffSec < 60) return 'just now';
  if (diffMin < 60) return `${diffMin} min ago`;
  if (diffHr < 24) return `${diffHr} hr${diffHr > 1 ? 's' : ''} ago`;
  if (diffDay === 1) return 'yesterday';
  return `${diffDay} days ago`;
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

function getCategoryEmoji(category: string): string {
  switch (category) {
    case 'Food & Dining':
      return '🍔';
    case 'Transport':
      return '🚗';
    case 'Shopping':
      return '🛒';
    case 'Entertainment':
      return '📺';
    case 'Bills & Utilities':
      return '📄';
    case 'Health':
      return '💊';
    case 'Travel':
      return '✈️';
    default:
      return '📦';
  }
}

const ExpenseItem: React.FC<ExpenseItemProps> = ({ expense, deleting, onDelete }) => {
  const timeAgo = useMemo(() => formatTimeAgo(expense.created_at), [expense.created_at]);
  const emoji = getCategoryEmoji(expense.category);

  return (
    <View style={styles.container}>
      <View style={styles.left}>
        <Text style={styles.emoji}>{emoji}</Text>
        <View style={styles.textContainer}>
          <Text style={styles.category}>{expense.category}</Text>
          <Text style={styles.description} numberOfLines={1}>
            {expense.description}
          </Text>
          <Text style={styles.meta}>{timeAgo}</Text>
        </View>
      </View>
      <View style={styles.right}>
        <Text style={styles.amount}>{formatAmount(expense.amount, expense.currency)}</Text>
        <Pressable
          onPress={() => onDelete(expense)}
          disabled={deleting}
          style={({ pressed }) => [
            styles.deleteButton,
            pressed && !deleting && styles.deleteButtonPressed,
            deleting && styles.deleteButtonDisabled,
          ]}
        >
          {deleting ? (
            <ActivityIndicator size="small" color="#6b7280" />
          ) : (
            <Text style={styles.deleteText}>🗑️</Text>
          )}
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  emoji: {
    fontSize: 20,
    marginRight: 10,
  },
  textContainer: {
    flex: 1,
  },
  category: {
    fontSize: 13,
    fontWeight: '600',
    color: '#111827',
  },
  description: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 2,
  },
  meta: {
    marginTop: 2,
    fontSize: 11,
    color: '#6b7280',
  },
  right: {
    alignItems: 'flex-end',
  },
  amount: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  deleteButton: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  deleteButtonPressed: {
    backgroundColor: '#f3f4f6',
  },
  deleteButtonDisabled: {
    opacity: 0.5,
  },
  deleteText: {
    fontSize: 11,
    color: '#6b7280',
  },
});

export default ExpenseItem;


