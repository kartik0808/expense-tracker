import express, { Request, Response } from 'express';
import { parseExpense } from '../services/expenseParser';
import { createExpense, deleteExpense, getAllExpenses, NewExpense } from '../db/expenses';

const router = express.Router();

// Simple health/status endpoint
router.get('/status', (req: Request, res: Response) => {
  return res.status(200).json({
    success: true,
    data: {
      ok: true,
      message: 'Mobile app is successfully connected to the Expense Manager backend!',
    },
  });
});

// GET /api/expenses
// Returns all expenses, newest first
router.get('/expenses', (req: Request, res: Response) => {
  const expenses = getAllExpenses();
  console.log(`[API] GET /api/expenses -> ${expenses.length} record(s)`);

  return res.status(200).json({
    success: true,
    data: expenses,
  });
});

// POST /api/expenses
// Body: { input: string }
router.post('/expenses', async (req: Request, res: Response) => {
  const { input } = req.body as { input?: string };

  // Input validation
  if (typeof input !== 'string' || !input.trim()) {
    console.warn('[API] POST /api/expenses -> missing or empty "input"');
    return res.status(400).json({
      success: false,
      error: 'Could not parse expense. Please include an amount.',
    });
  }

  console.log('[API] POST /api/expenses -> parsing input:', input);

  try {
    // Call AI parser to get structured expense data
    const parsed = await parseExpense(input);
    console.log('[AI] Parsed expense:', parsed);

    const newExpense: NewExpense = {
      amount: parsed.amount,
      currency: parsed.currency,
      category: parsed.category,
      description: parsed.description,
      merchant: parsed.merchant ?? null,
      original_input: input,
    };

    // Persist to SQLite
    const saved = createExpense(newExpense);
    console.log('[DB] Created expense with id:', saved.id);

    return res.status(201).json({
      success: true,
      data: saved,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';

    // Known validation/parsing failure from AI
    if (message.includes('Could not parse expense. Please include an amount.')) {
      console.warn('[API] POST /api/expenses -> parse failed:', message);
      return res.status(400).json({
        success: false,
        error: 'Could not parse expense. Please include an amount.',
      });
    }

    console.error('[API] POST /api/expenses failed:', error);

    return res.status(500).json({
      success: false,
      error: 'Failed to create expense from input.',
    });
  }
});

// DELETE /api/expenses/:id
router.delete('/expenses/:id', (req: Request, res: Response) => {
  const idParam = req.params.id;
  const id = Number(idParam);

  // Validate ID
  if (!idParam || Number.isNaN(id) || id <= 0) {
    console.warn('[API] DELETE /api/expenses/:id -> invalid id:', idParam);
    return res.status(400).json({
      success: false,
      error: 'Invalid expense ID.',
    });
  }

  try {
    const deleted = deleteExpense(id);

    if (!deleted) {
      console.warn('[DB] DELETE /api/expenses/:id -> not found:', id);
      return res.status(404).json({
        success: false,
        error: 'Expense not found.',
      });
    }

    console.log('[DB] Deleted expense with id:', id);

    return res.status(200).json({
      success: true,
      data: { id },
    });
  } catch (error) {
    console.error('DELETE /api/expenses/:id failed:', error);

    return res.status(500).json({
      success: false,
      error: 'Failed to delete expense.',
    });
  }
});

export default router;


