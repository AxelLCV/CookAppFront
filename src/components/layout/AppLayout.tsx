import { Outlet } from 'react-router-dom';
import { BottomNav } from './BottomNav/BottomNav';

/** The three tabs share the bar at the bottom. */
export function AppLayout() {
  return (
    <>
      <Outlet />
      <BottomNav />
    </>
  );
}
