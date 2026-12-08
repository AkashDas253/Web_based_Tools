export function calculateBudget(categories) {
  if (!Array.isArray(categories)) {
    throw new Error("categories must be an array");
  }
  let income = 0;
  let expenses = 0;
  const byType = { income: [], expense: [] };

  for (const c of categories) {
    if (!c || typeof c.name !== "string" || typeof c.amount !== "number") {
      throw new Error("each category needs a name and a numeric amount");
    }
    if (!Number.isFinite(c.amount)) {
      throw new Error(`amount for "${c.name}" is not a valid number`);
    }
    if (c.type === "income") {
      income += c.amount;
      byType.income.push(c);
    } else if (c.type === "expense") {
      expenses += c.amount;
      byType.expense.push(c);
    } else {
      throw new Error(`category "${c.name}" must be type "income" or "expense"`);
    }
  }

  const balance = income - expenses;
  return {
    income,
    expenses,
    balance,
    byType,
  };
}
