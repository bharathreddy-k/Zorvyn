import { NextFunction, Request, Response } from "express";
import { all, get } from "../db/database";

interface TotalsRow {
  total_income: number | null;
  total_expense: number | null;
}

interface CategoryTotalRow {
  category: string;
  total: number;
}

interface RecentActivityRow {
  id: number;
  amount: number;
  type: "income" | "expense";
  category: string;
  record_date: string;
  notes: string | null;
}

interface TrendRow {
  bucket: string;
  income_total: number;
  expense_total: number;
}

export async function getSummary(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const totals = await get<TotalsRow>(
      `SELECT
         SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as total_income,
         SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as total_expense
       FROM financial_records
       WHERE is_deleted = 0`,
    );

    const categoryWise = await all<CategoryTotalRow>(
      `SELECT category, SUM(amount) as total
       FROM financial_records
       WHERE is_deleted = 0
       GROUP BY category
       ORDER BY total DESC`,
    );

    const recentActivity = await all<RecentActivityRow>(
      `SELECT id, amount, type, category, record_date, notes
       FROM financial_records
       WHERE is_deleted = 0
       ORDER BY record_date DESC, id DESC
       LIMIT 5`,
    );

    const totalIncome = Number(totals?.total_income ?? 0);
    const totalExpenses = Number(totals?.total_expense ?? 0);

    res.status(200).json({
      totalIncome,
      totalExpenses,
      netBalance: totalIncome - totalExpenses,
      categoryWiseTotals: categoryWise,
      recentActivity: recentActivity.map((item) => ({
        id: item.id,
        amount: item.amount,
        type: item.type,
        category: item.category,
        date: item.record_date,
        notes: item.notes,
      })),
    });
  } catch (error) {
    next(error);
  }
}

export async function getTrends(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const interval = (req.query.interval as string) ?? "monthly";
    const format = interval === "weekly" ? "%Y-W%W" : "%Y-%m";

    const rows = await all<TrendRow>(
      `SELECT
         strftime('${format}', record_date) as bucket,
         SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as income_total,
         SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as expense_total
       FROM financial_records
       WHERE is_deleted = 0
       GROUP BY bucket
       ORDER BY bucket ASC`,
    );

    res.status(200).json(
      rows.map((row) => ({
        period: row.bucket,
        income: row.income_total,
        expenses: row.expense_total,
        net: row.income_total - row.expense_total,
      })),
    );
  } catch (error) {
    next(error);
  }
}
