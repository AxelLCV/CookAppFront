import { nameOf } from '@/utils/names';
import type { Dish, Meal, PlannedDay } from '../types/planner';

export const dishName = (dish: Dish): string => dish.note ?? nameOf(dish.recipe, dish.recipeName ?? '');

export const isPlanned = (day: PlannedDay): boolean => day.meals.some((meal) => meal.dishes.length > 0);

/** Those the AI would fill: somebody eats, or nobody has said, and nothing is planned. */
export const isToFill = (meal: Meal): boolean => meal.isNeeded !== false && meal.dishes.length === 0;
