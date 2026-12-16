import ProtectedRoute from "@/components/ProtectedRoutes";
export default function DashboardLayout({ children }) {
  return (
    <main className="min-h-screen bg-white overflow-hidden w-full dark:bg-black/90">
      <ProtectedRoute>{children}</ProtectedRoute>
    </main>
  );
}
