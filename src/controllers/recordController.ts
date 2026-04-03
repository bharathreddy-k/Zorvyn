import { NextFunction, Response } from "express";
import { all, get, run } from "../db/database";
import { AuthenticatedRequest } from "../types/auth";
import { HttpError } from "../utils/httpError";

interface RecordRow {
  id: number;
  amount: number;
  type: "income" | "expense";
  category: string;
  record_date: string;
  notes: string | null;
  created_by: number;
  created_at: string;
  updated_at: string;
}

export async function createRecord(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { amount, type, category, date, notes } = req.body as {
      amount: number;
      type: "income" | "expense";
      category: string;
      date: string;
      notes?: string;
    };

    if (!req.user) {
      throw new HttpError(401, "Authentication required");
    }

    const result = await run(
      `INSERT INTO financial_records
      (amount, type, category, record_date, notes, created_by)
      VALUES (?, ?, ?, ?, ?, ?)`,
      [amount, type, category, date, notes ?? null, req.user.userId],
    );

    const record = await get<RecordRow>(
      `SELECT id, amount, type, category, record_date, notes, created_by, created_at, updated_at
       FROM financial_records WHERE id = ?`,
      [result.lastID],
    );

    res.status(201).json(formatRecord(record));
  } catch (error) {
    next(error);
  }
}

export async function listRecords(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { type, category, fromDate, toDate } = req.query as {
      type?: "income" | "expense";
      category?: string;
      fromDate?: string;
      toDate?: string;
    };

    const where: string[] = ["is_deleted = 0"];
    const params: unknown[] = [];

    if (type) {
      where.push("type = ?");
      params.push(type);
    }

    if (category) {
      where.push("category = ?");
      params.push(category);
    }

    if (fromDate) {
      where.push("record_date >= ?");
      params.push(fromDate);
    }

    if (toDate) {
      where.push("record_date <= ?");
      params.push(toDate);
    }

    const records = await all<RecordRow>(
      `SELECT id, amount, type, category, record_date, notes, created_by, created_at, updated_at
       FROM financial_records
       WHERE ${where.join(" AND ")}
       ORDER BY record_date DESC, id DESC`,
      params,
    );

    res.status(200).json(records.map((r) => formatRecord(r)));
  } catch (error) {
    next(error);
  }
}

export async function updateRecord(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new HttpError(400, "Invalid record id");
    }

    const existing = await get<{ id: number }>(
      "SELECT id FROM financial_records WHERE id = ? AND is_deleted = 0",
      [id],
    );
    if (!existing) {
      throw new HttpError(404, "Record not found");
    }

    const updates: string[] = [];
    const params: unknown[] = [];
    const payload = req.body as {
      amount?: number;
      type?: "income" | "expense";
      category?: string;
      date?: string;
      notes?: string;
    };

    if (payload.amount !== undefined) {
      updates.push("amount = ?");
      params.push(payload.amount);
    }
    if (payload.type !== undefined) {
      updates.push("type = ?");
      params.push(payload.type);
    }
    if (payload.category !== undefined) {
      updates.push("category = ?");
      params.push(payload.category);
    }
    if (payload.date !== undefined) {
      updates.push("record_date = ?");
      params.push(payload.date);
    }
    if (payload.notes !== undefined) {
      updates.push("notes = ?");
      params.push(payload.notes);
    }

    if (updates.length === 0) {
      throw new HttpError(400, "No valid update fields provided");
    }

    updates.push("updated_at = CURRENT_TIMESTAMP");

    await run(
      `UPDATE financial_records
       SET ${updates.join(", ")}
       WHERE id = ?`,
      [...params, id],
    );

    const updated = await get<RecordRow>(
      `SELECT id, amount, type, category, record_date, notes, created_by, created_at, updated_at
       FROM financial_records WHERE id = ?`,
      [id],
    );

    res.status(200).json(formatRecord(updated));
  } catch (error) {
    next(error);
  }
}

export async function deleteRecord(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new HttpError(400, "Invalid record id");
    }

    const result = await run(
      `UPDATE financial_records
       SET is_deleted = 1, updated_at = CURRENT_TIMESTAMP
       WHERE id = ? AND is_deleted = 0`,
      [id],
    );

    if (result.changes === 0) {
      throw new HttpError(404, "Record not found");
    }

    res.status(200).json({ message: "Record deleted" });
  } catch (error) {
    next(error);
  }
}

function formatRecord(record: RecordRow | undefined): Record<string, unknown> {
  if (!record) {
    return {};
  }

  return {
    id: record.id,
    amount: record.amount,
    type: record.type,
    category: record.category,
    date: record.record_date,
    notes: record.notes,
    createdBy: record.created_by,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  };
}
