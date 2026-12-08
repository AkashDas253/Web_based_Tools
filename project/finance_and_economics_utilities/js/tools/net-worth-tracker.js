export function calculateNetWorth(items) {
  if (!Array.isArray(items)) {
    throw new Error("items must be an array");
  }
  let assets = 0;
  let liabilities = 0;

  for (const item of items) {
    if (!item || typeof item.name !== "string" || typeof item.amount !== "number") {
      throw new Error("each item needs a name and a numeric amount");
    }
    if (!Number.isFinite(item.amount)) {
      throw new Error(`amount for "${item.name}" is not a valid number`);
    }
    if (item.type === "asset") {
      assets += item.amount;
    } else if (item.type === "liability") {
      liabilities += item.amount;
    } else {
      throw new Error(`item "${item.name}" must be type "asset" or "liability"`);
    }
  }

  return { assets, liabilities, netWorth: assets - liabilities };
}

export function addSnapshot(history, snapshot) {
  if (!Array.isArray(history)) throw new Error("history must be an array");
  if (!snapshot || typeof snapshot.date !== "string" || typeof snapshot.netWorth !== "number") {
    throw new Error("snapshot needs a date and a numeric netWorth");
  }
  return [...history, snapshot].sort((a, b) => a.date.localeCompare(b.date));
}
