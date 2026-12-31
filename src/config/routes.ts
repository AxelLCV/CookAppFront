/** Every address of the app. Those that take a value are functions. */
export const ROUTES = {
  WELCOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',

  SIGNUP_HOUSEHOLD: '/signup/household',
  SIGNUP_PEOPLE: '/signup/people',
  SIGNUP_DIETS: '/signup/diets',

  PLAN: '/plan',
  PLAN_NEW: '/plan/new',
  PLAN_SUGGESTED: '/plan/suggested',

  RECIPES: '/recipes',
  RECIPE_NEW: '/recipes/new',
  RECIPE: (slug: string) => `/recipes/${slug}`,
  RECIPE_EDIT: (slug: string) => `/recipes/${slug}/edit`,
  RECIPE_COOK: (slug: string, options?: { dishId?: number; portions?: number }) => {
    const params = new URLSearchParams();
    if (options?.dishId) params.set('dish', String(options.dishId));
    if (options?.portions) params.set('portions', String(options.portions));
    return `/recipes/${slug}/cook${params.size > 0 ? `?${params}` : ''}`;
  },

  SHOPPING: '/shopping',
  FOOD_AT_HOME: '/shopping/home',

  PROFILE: '/profile',
  HOUSEHOLD: '/profile/household',
  USTENSILS: '/profile/ustensils',
  TYPICAL_WEEK: '/profile/typical-week',
  DIETS: '/profile/diets',
  HISTORY: '/profile/history',
  ACCOUNT: '/profile/account',

  CATALOGUE: '/profile/catalogue',
  CATALOGUE_TABLE: (table: string) => `/profile/catalogue/${table}`,
} as const;
