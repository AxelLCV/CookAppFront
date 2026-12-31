import { createBrowserRouter, createRoutesFromElements, Navigate, Outlet, Route, RouterProvider, ScrollRestoration } from 'react-router-dom';
import { AppLayout } from '@/components/layout';
import { ROUTES } from '@/config/routes';
import { ProtectedRoute } from '@/features/auth';
import { HouseholdRoute } from '@/features/household';
import { MealChangeLayout, PlanProvider } from '@/features/planner';
import { useAndroidBackButton } from '@/hooks/useAndroidBackButton';
import { CreatePlan, Plan, SuggestedPlan } from '@/pages/plan';
import { Account, Catalogue, CatalogueTable, Diets, History, Household, Profile, TypicalWeek, Ustensils } from '@/pages/profile';
import { Cook, EditRecipe, NewRecipe, Recipe, Recipes } from '@/pages/recipes';
import { FoodAtHome, ShoppingList } from '@/pages/shopping';
import { Login, Register, SignupDiets, SignupHousehold, SignupPeople, Welcome } from '@/pages/start';

function Root() {
  useAndroidBackButton();
  return (
    <>
      <Outlet />
      {/* A new screen starts at the top; going back finds the same place. */}
      <ScrollRestoration />
    </>
  );
}

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route element={<Root />}>
      <Route path={ROUTES.WELCOME} element={<Welcome />} />
      <Route path={ROUTES.LOGIN} element={<Login />} />
      <Route path={ROUTES.REGISTER} element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route path={ROUTES.SIGNUP_HOUSEHOLD} element={<SignupHousehold />} />

        <Route element={<HouseholdRoute />}>
          <Route path={ROUTES.SIGNUP_PEOPLE} element={<SignupPeople />} />
          <Route path={ROUTES.SIGNUP_DIETS} element={<SignupDiets />} />

          <Route element={<PlanProvider />}>
            <Route path={ROUTES.PLAN_NEW} element={<CreatePlan />} />
            <Route path={ROUTES.PLAN_SUGGESTED} element={<SuggestedPlan />} />
            <Route path={ROUTES.RECIPE_COOK(':slug')} element={<Cook />} />

            {/* While a meal is being changed, a bar at the top reminds which one. */}
            <Route element={<MealChangeLayout />}>
              <Route path={ROUTES.RECIPE_NEW} element={<NewRecipe />} />
              <Route path={ROUTES.RECIPE_EDIT(':slug')} element={<EditRecipe />} />
              <Route path={ROUTES.RECIPE(':slug')} element={<Recipe />} />

              <Route element={<AppLayout />}>
                <Route path={ROUTES.PLAN} element={<Plan />} />
                <Route path={ROUTES.RECIPES} element={<Recipes />} />
                <Route path={ROUTES.SHOPPING} element={<ShoppingList />} />
                <Route path={ROUTES.FOOD_AT_HOME} element={<FoodAtHome />} />
              </Route>
            </Route>
          </Route>

          <Route path={ROUTES.PROFILE} element={<Profile />} />
          <Route path={ROUTES.HOUSEHOLD} element={<Household />} />
          <Route path={ROUTES.USTENSILS} element={<Ustensils />} />
          <Route path={ROUTES.TYPICAL_WEEK} element={<TypicalWeek />} />
          <Route path={ROUTES.DIETS} element={<Diets />} />
          <Route path={ROUTES.HISTORY} element={<History />} />
          <Route path={ROUTES.ACCOUNT} element={<Account />} />
          <Route path={ROUTES.CATALOGUE} element={<Catalogue />} />
          <Route path={ROUTES.CATALOGUE_TABLE(':table')} element={<CatalogueTable />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to={ROUTES.WELCOME} replace />} />
    </Route>
  )
);

export default function App() {
  return <RouterProvider router={router} />;
}
