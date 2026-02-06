import Groq from 'groq-sdk';

export interface ParsedExpense {
  amount: number;
  currency: string;
  category: string;
  description: string;
  merchant: string | null;
}

interface GroqChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface GroqChatChoice {
  message: GroqChatMessage;
}

interface GroqChatCompletionResponse {
  choices: GroqChatChoice[];
}

const DEFAULT_MODEL = process.env.GROQ_MODEL || 'openai/gpt-oss-20b';

function ensureEnv(): string {
  const apiKey = process.env.GROQ_API_KEY || process.env.AI_API_KEY;
  if (!apiKey) {
    throw new Error('Groq API key missing. Set GROQ_API_KEY or AI_API_KEY in environment.');
  }
  return apiKey;
}

function createGroqClient() {
  const apiKey = ensureEnv();
  return new Groq({ apiKey });
}

function validateParsedExpense(raw: any): ParsedExpense {
  if (typeof raw !== 'object' || raw === null) {
    throw new Error('AI response is not an object');
  }

  // Handle explicit error schema from the model
  if (
    typeof (raw as any).error === 'string' &&
    Object.prototype.hasOwnProperty.call(raw, 'amount') &&
    (raw as any).amount === null
  ) {
    throw new Error((raw as any).error || 'Could not parse expense. Please include an amount.');
  }

  let { amount, currency, category, description, merchant } = raw;

  if (typeof amount !== 'number' || !Number.isFinite(amount)) {
    throw new Error('AI response has invalid "amount"');
  }

  // Default currency to INR when missing/empty
  if (typeof currency !== 'string' || !currency.trim()) {
    currency = 'INR';
  }

  // Default category to Other when missing/empty
  if (typeof category !== 'string' || !category.trim()) {
    category = 'Other';
  }

  if (typeof description !== 'string' || !description.trim()) {
    description = 'Expense';
  }

  // Null merchant if missing/empty
  if (merchant == null || typeof merchant !== 'string' || !merchant.trim()) {
    merchant = null;
  }

  return {
    amount,
    currency: currency.toUpperCase(),
    category,
    description,
    merchant,
  };
}

export async function parseExpense(text: string): Promise<ParsedExpense> {
  try {
    const groq = createGroqClient();

    console.log('[AI] Calling Groq parseExpense with text:', text, 'model:', DEFAULT_MODEL);

    const data = (await groq.chat.completions.create({
      model: DEFAULT_MODEL,
      temperature: 0,
      messages: [
        {
          role: 'system',
          content:
            'You are an expense parser. Extract expense information from natural language input.\n\n' +
            'RULES:\n' +
            '1. Extract the amount as a number (no currency symbols).\n' +
            '2. Default currency is INR unless explicitly mentioned (USD, EUR, etc.).\n' +
            '3. Categorize into EXACTLY one of these categories:\n' +
            '   - Food & Dining (restaurants, cafes, food delivery, groceries)\n' +
            '   - Transport (uber, ola, taxi, fuel, parking, metro)\n' +
            '   - Shopping (clothes, electronics, amazon, flipkart)\n' +
            '   - Entertainment (movies, netflix, spotify, games)\n' +
            '   - Bills & Utilities (electricity, water, internet, phone)\n' +
            '   - Health (medicine, doctor, gym, pharmacy)\n' +
            '   - Travel (flights, hotels, trips)\n' +
            '   - Other (anything that does not fit above)\n' +
            '4. Description should be a clean summary (not the raw input).\n' +
            '5. Merchant is the company/store name if mentioned, null otherwise.\n\n' +
            'RESPOND ONLY WITH VALID JSON, no other text:\n' +
            '{\n' +
            '  "amount": <number>,\n' +
            '  "currency": "<string>",\n' +
            '  "category": "<string>",\n' +
            '  "description": "<string>",\n' +
            '  "merchant": "<string or null>"\n' +
            '}\n\n' +
            'If the input is invalid or you cannot extract an amount, respond:\n' +
            '{\n' +
            '  "error": "Could not parse expense. Please include an amount.",\n' +
            '  "amount": null\n' +
            '}',
        },
        {
          role: 'user',
          content:
            'Extract the expense details from the following text and return ONLY the JSON object as specified:\n\n' +
            `"""${text}"""`,
        },
      ] as GroqChatMessage[],
    })) as GroqChatCompletionResponse;

    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error('Groq API returned no content in the first choice');
    }

    let parsedJson: any;
    try {
      parsedJson = JSON.parse(content);
    } catch (err) {
      throw new Error('Failed to parse AI response as JSON');
    }

    const validated = validateParsedExpense(parsedJson);
    console.log('[AI] Parsed expense result:', validated);
    return validated;
  } catch (error) {
    // Surface a controlled error while preserving original message for logging if needed
    const message =
      error instanceof Error ? error.message : 'Unknown error while calling Groq API';
    console.error('[AI] parseExpense failed:', message);
    throw new Error(`parseExpense failed: ${message}`);
  }
}


