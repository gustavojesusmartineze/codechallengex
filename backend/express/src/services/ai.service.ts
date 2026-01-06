import type { InventoryItem } from '../entities/InventoryItem';

export const generateRestockPlan = async (items: InventoryItem[]): Promise<string> => {
  // Simulate network delay for AI
  await new Promise((resolve) => setTimeout(resolve, 1000));

  const lowStockItems = items.filter(item => item.quantity < item.threshold);
  
  if (lowStockItems.length === 0) {
    return "Inventory levels are healthy. No restocking needed at this time.";
  }

  const recommendations = lowStockItems.map(item => {
    const deficit = item.threshold - item.quantity;
    const percentBelow = Math.round((deficit / item.threshold) * 100);
    return `Order ${deficit + 10} more "${item.name}" (currently ${percentBelow}% below threshold).`;
  });

  return `AI Restock Plan:\n${recommendations.join('\n')}`;
};