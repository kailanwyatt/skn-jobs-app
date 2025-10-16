/**
 * Utility functions for handling budget formatting and validation
 */

/**
 * Format budget for display on cards
 * If it's a number, add $ prefix
 * If it's a string, display as-is
 */
export const formatBudgetForDisplay = (budget: any): string => {
  if (!budget) return 'Budget not specified';
  
  // Convert to string to handle both numbers and strings
  const budgetStr = String(budget).trim();
  
  if (!budgetStr) return 'Budget not specified';
  
  // Check if it's a valid number
  const numericValue = parseFloat(budgetStr);
  
  if (!isNaN(numericValue) && isFinite(numericValue)) {
    // It's a valid number, add $ prefix
    return `$${numericValue}`;
  } else {
    // It's a string, display as-is
    return budgetStr;
  }
};

/**
 * Format budget for form submission
 * Keep as string to preserve user input
 */
export const formatBudgetForSubmission = (budget: string): string => {
  return budget.trim();
};

/**
 * Check if budget is numeric
 */
export const isBudgetNumeric = (budget: any): boolean => {
  if (!budget) return false;
  
  const budgetStr = String(budget).trim();
  const numericValue = parseFloat(budgetStr);
  
  return !isNaN(numericValue) && isFinite(numericValue);
};

/**
 * Get budget placeholder text
 */
export const getBudgetPlaceholder = (): string => {
  return 'Enter your budget (e.g., 100, $100, or "Negotiable")';
};
