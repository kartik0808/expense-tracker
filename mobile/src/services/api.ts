import { Expense } from '../types/expense';

// Configure your API base URL here or via Expo env: EXPO_PUBLIC_API_BASE_URL
// Default backend root: http://localhost:3000
const API_ROOT = process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://192.168.31.73:3000';
const API_BASE_URL = `${API_ROOT}/api`;

interface ApiSuccessResponse<T> {
  success: true;
  data: T;
}

interface ApiErrorResponse {
  success: false;
  error: string;
}

type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

const DEFAULT_TIMEOUT_MS = 10_000;

async function requestWithTimeout(
  input: RequestInfo,
  init?: RequestInit,
  timeoutMs: number = DEFAULT_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(input, { ...init, signal: controller.signal });
    return response;
  } catch (error: any) {
    if (error?.name === 'AbortError') {
      throw new Error('Request timed out. Please try again.');
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

// 1. addExpense - POST /api/expenses with { input }
export async function addExpense(input: string): Promise<Expense> {
  try {
    const response = await requestWithTimeout(`${API_BASE_URL}/expenses`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ input }),
    });

    const json = (await response.json()) as ApiResponse<Expense>;

    if (!response.ok || !json.success) {
      const errorMessage =
        !response.ok && !json.success
          ? json.error
          : !response.ok
          ? `Request failed with status ${response.status}`
          : json.error;
      throw new Error(errorMessage || 'Failed to create expense.');
    }

    return json.data;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create expense.';
    throw new Error(message);
  }
}

// 2. getExpenses - GET /api/expenses
export async function getExpenses(): Promise<Expense[]> {
  try {
    const response = await requestWithTimeout(`${API_BASE_URL}/expenses`);

    const json = (await response.json()) as ApiResponse<Expense[]>;

    if (!response.ok || !json.success) {
      const errorMessage =
        !response.ok && !json.success
          ? json.error
          : !response.ok
          ? `Request failed with status ${response.status}`
          : json.error;
      throw new Error(errorMessage || 'Failed to load expenses.');
    }

    return json.data;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load expenses.';
    throw new Error(message);
  }
}

// 3. deleteExpense - DELETE /api/expenses/:id
export async function deleteExpense(id: number): Promise<void> {
  try {
    const response = await requestWithTimeout(`${API_BASE_URL}/expenses/${id}`, {
      method: 'DELETE',
    });

    const json = (await response.json().catch(() => null)) as
      | ApiResponse<{ id: number }>
      | null;

    if (!response.ok) {
      const errorMessage =
        json && !json.success
          ? json.error
          : `Failed to delete expense (status ${response.status}).`;
      throw new Error(errorMessage);
    }

    if (json && !json.success) {
      throw new Error(json.error);
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to delete expense.';
    throw new Error(message);
  }
}

// Backwards-compatible helpers used elsewhere in the app
export const createExpenseFromInput = addExpense;
export const fetchExpenses = getExpenses;
export const deleteExpenseById = deleteExpense;

