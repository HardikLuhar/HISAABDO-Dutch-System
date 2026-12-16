import { Router } from 'express';
import dotenv from 'dotenv';
import { requireAuth } from './auth.js';
import { round2 } from '../engine.js';
import { ReceiptData, ReceiptLineItem, ReceiptValidationInfo } from '../types.js';

try { dotenv.config(); } catch {}

export const ocrRouter = Router();

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp'
]);

const ALLOWED_CATEGORIES = new Set([
  'Food',
  'Transport',
  'Hotel',
  'Shopping',
  'Entertainment',
  'Rent',
  'Utilities',
  'Other'
]);

const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MB decoded limit

function sanitizeAmount(val: unknown): number | null {
  if (val === null || val === undefined || val === '') return null;
  const num = typeof val === 'number' ? val : Number(String(val).replace(/[^0-9.-]/g, ''));
  if (!Number.isFinite(num) || num < 0) return null;
  return round2(num);
}

function validateIsoDate(val: unknown): { date: string | null; warning?: string } {
  if (val === null || val === undefined) return { date: null };
  const raw = String(val).trim();
  if (!raw) return { date: null };

  const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) {
    return { date: null, warning: `Extracted date "${raw}" was not in a valid YYYY-MM-DD format.` };
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const dt = new Date(Date.UTC(year, month - 1, day));

  if (
    dt.getUTCFullYear() !== year ||
    dt.getUTCMonth() !== month - 1 ||
    dt.getUTCDate() !== day
  ) {
    return { date: null, warning: `Extracted calendar date "${raw}" is invalid.` };
  }

  const today = new Date();
  const maxAllowed = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() + 2));
  if (dt > maxAllowed) {
    return { date: raw, warning: `Extracted date (${raw}) is in the future — please double check.` };
  }

  return { date: raw };
}

function normalizeCurrency(val: unknown): string | null {
  if (val === null || val === undefined) return null;
  const raw = String(val).trim().toUpperCase();
  if (!raw) return null;
  if (raw === '₹' || raw === 'RS' || raw === 'RS.' || raw === 'INR') return 'INR';
  if (raw === '$' || raw === 'US$' || raw === 'USD') return 'USD';
  if (raw === '€' || raw === 'EUR') return 'EUR';
  if (raw === '£' || raw === 'GBP') return 'GBP';
  if (/^[A-Z]{3}$/.test(raw)) return raw;
  return null;
}

export function validateExtractedReceipt(rawParsed: any): {
  isReceipt: boolean;
  ocrResult: ReceiptData;
} {
  const isReceipt = rawParsed?.isReceipt !== false;

  const merchant =
    typeof rawParsed?.merchant === 'string' && rawParsed.merchant.trim()
      ? rawParsed.merchant.trim()
      : null;

  const dateCheck = validateIsoDate(rawParsed?.transactionDate ?? rawParsed?.date);
  const transactionDate = dateCheck.date;

  const subtotal = sanitizeAmount(rawParsed?.subtotal);
  const taxAmount = sanitizeAmount(rawParsed?.taxAmount);
  const totalAmount = sanitizeAmount(rawParsed?.totalAmount ?? rawParsed?.total);
  const currency = normalizeCurrency(rawParsed?.currency);

  const rawCategory = typeof rawParsed?.category === 'string' ? rawParsed.category.trim() : '';
  const category = ALLOWED_CATEGORIES.has(rawCategory) ? rawCategory : null;

  const items: ReceiptLineItem[] = Array.isArray(rawParsed?.items)
    ? rawParsed.items
        .map((item: any) => {
          const name = typeof item?.name === 'string' ? item.name.trim() : '';
          if (!name) return null;
          return {
            name,
            price: sanitizeAmount(item?.price)
          };
        })
        .filter((x: ReceiptLineItem | null): x is ReceiptLineItem => x !== null)
    : [];

  const missingFields: string[] = [];
  if (!merchant) missingFields.push('Merchant / Business Name');
  if (!transactionDate) missingFields.push('Transaction Date');
  if (subtotal === null) missingFields.push('Subtotal');
  if (taxAmount === null) missingFields.push('Tax Amount');
  if (totalAmount === null) missingFields.push('Total Amount');
  if (!currency) missingFields.push('Currency');
  if (items.length === 0) missingFields.push('Individual Items');

  const warnings: string[] = [];
  if (dateCheck.warning) warnings.push(dateCheck.warning);

  // Check subtotal + taxAmount == totalAmount when all three values are available
  let mathMatches: boolean | null = null;
  let mathDifference: number | null = null;
  if (subtotal !== null && taxAmount !== null && totalAmount !== null) {
    const computed = round2(subtotal + taxAmount);
    mathDifference = round2(totalAmount - computed);
    if (Math.abs(mathDifference) <= 0.05) {
      mathMatches = true;
    } else {
      mathMatches = false;
      warnings.push(
        `Subtotal (${subtotal}) + Tax (${taxAmount}) = ${computed}, which differs from Total (${totalAmount}) by ${Math.abs(mathDifference)}.`
      );
    }
  } else if (subtotal !== null && totalAmount !== null && taxAmount === null && subtotal > totalAmount + 0.05) {
    warnings.push(`Subtotal (${subtotal}) is greater than Total Amount (${totalAmount}). Please verify.`);
  }

  const hasAnyCoreData = Boolean(
    merchant || transactionDate || subtotal !== null || taxAmount !== null || totalAmount !== null || items.length > 0
  );

  const validation: ReceiptValidationInfo = {
    isValidReceipt: isReceipt && hasAnyCoreData,
    mathMatches,
    mathDifference,
    missingFields,
    warnings
  };

  return {
    isReceipt: validation.isValidReceipt,
    ocrResult: {
      merchant,
      transactionDate,
      date: transactionDate,
      subtotal,
      taxAmount,
      totalAmount,
      total: totalAmount,
      currency,
      category,
      items,
      validation
    }
  };
}

ocrRouter.post('/scan', requireAuth, async (req: any, res) => {
  try {
    const { imageBase64, mimeType } = req.body || {};

    if (!imageBase64 || typeof imageBase64 !== 'string') {
      return res.status(400).json({ error: 'Receipt image data is required.' });
    }

    // Parse optional data URI header and validate MIME type
    let resolvedMime = typeof mimeType === 'string' ? mimeType.trim().toLowerCase() : '';
    let cleanBase64 = imageBase64.trim();

    const dataUriMatch = cleanBase64.match(/^data:([^;]+);base64,(.+)$/i);
    if (dataUriMatch) {
      const headerMime = dataUriMatch[1].trim().toLowerCase();
      if (resolvedMime && resolvedMime !== headerMime) {
        return res.status(400).json({ error: 'Image MIME type mismatch.' });
      }
      resolvedMime = headerMime;
      cleanBase64 = dataUriMatch[2].replace(/\s+/g, '');
    } else {
      cleanBase64 = cleanBase64.replace(/\s+/g, '');
    }

    if (!resolvedMime || !ALLOWED_MIME_TYPES.has(resolvedMime)) {
      return res.status(400).json({
        error: 'Unsupported image format. Please upload a JPG, JPEG, PNG, or WebP receipt image.'
      });
    }

    if (!cleanBase64 || !/^[A-Za-z0-9+/=]+$/.test(cleanBase64)) {
      return res.status(400).json({ error: 'Invalid base64 image payload.' });
    }

    const decodedBytes = Buffer.from(cleanBase64, 'base64').length;
    if (decodedBytes <= 0) {
      return res.status(400).json({ error: 'Uploaded image file is empty.' });
    }
    if (decodedBytes > MAX_IMAGE_BYTES) {
      return res.status(400).json({
        error: `Receipt image is too large (${(decodedBytes / (1024 * 1024)).toFixed(1)} MB). Maximum allowed size is 8 MB.`
      });
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return res.status(503).json({
        error: 'AI receipt scanning is not configured on the server (missing GEMINI_API_KEY in .env).'
      });
    }

    const normalizedMimeForGemini = resolvedMime === 'image/jpg' ? 'image/jpeg' : resolvedMime;

    const { GoogleGenAI, Type } = await import('@google/genai');
    const ai = new GoogleGenAI({ apiKey });

    const schema = {
      type: Type.OBJECT,
      properties: {
        isReceipt: {
          type: Type.BOOLEAN,
          description: 'True if this image is a readable receipt, bill, or invoice. False otherwise.'
        },
        merchant: {
          type: Type.STRING,
          nullable: true,
          description: 'Merchant, store, or restaurant name printed on the receipt, or null if not visible.'
        },
        transactionDate: {
          type: Type.STRING,
          nullable: true,
          description: 'Transaction date in strict YYYY-MM-DD format, or null if missing or unreadable.'
        },
        subtotal: {
          type: Type.NUMBER,
          nullable: true,
          description: 'Pre-tax subtotal numeric value, or null if not printed on the receipt.'
        },
        taxAmount: {
          type: Type.NUMBER,
          nullable: true,
          description: 'Total tax / GST / VAT amount numeric value, or null if not printed.'
        },
        totalAmount: {
          type: Type.NUMBER,
          nullable: true,
          description: 'Final grand total amount paid, or null if unreadable.'
        },
        currency: {
          type: Type.STRING,
          nullable: true,
          description: '3-letter currency code such as INR, USD, EUR, GBP, or null if not determinable.'
        },
        category: {
          type: Type.STRING,
          nullable: true,
          description: 'Best matching category from Food, Transport, Hotel, Shopping, Entertainment, Rent, Utilities, Other, or null.'
        },
        items: {
          type: Type.ARRAY,
          description: 'Individual line items purchased with name and price. Empty array if no items are readable.',
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              price: { type: Type.NUMBER, nullable: true }
            },
            required: ['name']
          }
        }
      },
      required: ['isReceipt', 'items']
    };

    const promptText = `You are a high-precision receipt extraction engine for an expense-splitting app.
Inspect the attached image and extract ONLY clearly visible receipt details into structured JSON.

Strict rules:
1. NEVER invent, guess, or fabricate missing fields. If a field is not visible or unreadable, return null.
2. Set "isReceipt" to false if the image is NOT a receipt/bill/invoice or is too blurry/unreadable to extract any expense data.
3. Convert currency symbols to 3-letter ISO codes where obvious (e.g., ₹ / Rs -> "INR", $ -> "USD", € -> "EUR", £ -> "GBP"). If no currency indicator is visible, return null.
4. Format "transactionDate" strictly as YYYY-MM-DD. If only partial/ambiguous date or no date is shown, return null.
5. Extract "subtotal", "taxAmount", and "totalAmount" as plain positive numbers without currency symbols or commas (or null if absent). If multiple taxes (e.g. CGST + SGST) are listed separately, sum them into "taxAmount".
6. Extract each purchased line item into "items" as { "name": string, "price": number | null }. Do not include Subtotal, Tax, or Grand Total rows inside "items".
7. Classify "category" into one of: "Food", "Transport", "Hotel", "Shopping", "Entertainment", "Rent", "Utilities", "Other" (or null).`;

    const primaryModel = process.env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite';
    const requestPayload = {
      contents: [
        {
          role: 'user',
          parts: [
            {
              inlineData: {
                mimeType: normalizedMimeForGemini,
                data: cleanBase64
              }
            },
            { text: promptText }
          ]
        }
      ],
      config: {
        temperature: 0.1,
        responseMimeType: 'application/json',
        responseSchema: schema
      }
    };

    let response;
    try {
      response = await ai.models.generateContent({
        model: primaryModel,
        ...requestPayload
      });
    } catch (modelErr: any) {
      const msg = String(modelErr?.message || '');
      if (modelErr?.status === 404 || msg.includes('404') || msg.includes('NOT_FOUND')) {
        response = await ai.models.generateContent({
          model: 'gemini-flash-latest',
          ...requestPayload
        });
      } else {
        throw modelErr;
      }
    }

    const rawText = (response?.text || '').trim();
    if (!rawText) {
      return res.status(502).json({
        error: 'Gemini returned an empty response while analyzing this receipt. Please try again.'
      });
    }

    let parsed: any;
    try {
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      parsed = JSON.parse(jsonMatch ? jsonMatch[0] : rawText);
    } catch {
      return res.status(502).json({
        error: 'Received a malformed response from the AI scanner. Please retry with a clearer photo.'
      });
    }

    const validated = validateExtractedReceipt(parsed);
    if (!validated.isReceipt) {
      return res.status(422).json({
        error: 'Could not detect a readable receipt or bill in this image. Please upload a clearer receipt photo (JPG, PNG, or WebP).'
      });
    }

    return res.json({
      success: true,
      ocrResult: validated.ocrResult
    });
  } catch (err: any) {
    console.error('Gemini receipt scan error:', err);
    const errMsg = String(err?.message || '');
    if (errMsg.includes('API_KEY') || errMsg.includes('401') || errMsg.includes('403')) {
      return res.status(503).json({
        error: 'Gemini API authentication failed. Please verify GEMINI_API_KEY on the server.'
      });
    }
    if (errMsg.includes('429') || errMsg.includes('RESOURCE_EXHAUSTED')) {
      return res.status(429).json({
        error: 'Gemini AI rate limit reached. Please wait a few seconds and try scanning again.'
      });
    }
    return res.status(502).json({
      error: 'Failed to analyze receipt with Gemini AI. Please retry or enter expense details manually.'
    });
  }
});
