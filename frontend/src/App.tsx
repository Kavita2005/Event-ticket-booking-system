import { Navigate, NavLink, Outlet, Route, Routes } from 'react-router';
import { AuthProvider, useAuth } from './auth/AuthContext';
import { button } from './components/ui';
import { AdminPage } from './pages/AdminPage';
import { AuthPage } from './pages/AuthPage';
import { BookingsPage } from './pages/BookingsPage';
import { EventsPage } from './pages/EventsPage';

const navClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-full px-3 py-1.5 text-sm font-semibold ${isActive ? 'bg-ink text-paper' : 'text-stone-600 hover:text-ink'}`;

/** Header and page frame for signed-in screens; everyone else goes to the login form. */
function Layout() {
  const { session, signOut } = useAuth();
  if (!session) return <Navigate to="/login" replace />;

  return (
    <>
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-3">
          <p className="mr-auto font-display sm:mr-4 text-2xl font-extrabold text-accent">Stubs</p>
          <nav className="order-last flex w-full gap-1 sm:order-none sm:w-auto sm:flex-1">
            <NavLink to="/" end className={navClass}>Events</NavLink>
            <NavLink to="/bookings" className={navClass}>My Bookings</NavLink>
            {session.user.role === 'admin' && <NavLink to="/admin" className={navClass}>Manage</NavLink>}
          </nav>
          <span className="hidden text-sm text-stone-500 sm:inline">Hi, {session.user.name}</span>
          <button className={button.secondary} onClick={signOut}>Log out</button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
    </>
  );
}

function AppRoutes() {
  const { session } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={session ? <Navigate to="/" replace /> : <AuthPage />} />
      <Route element={<Layout />}>
        <Route index element={<EventsPage />} />
        <Route path="bookings" element={<BookingsPage />} />
        {/* The API enforces the admin role; this only keeps the screen out of the way. */}
        {session?.user.role === 'admin' && <Route path="admin" element={<AdminPage />} />}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
