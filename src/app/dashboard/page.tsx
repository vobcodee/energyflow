import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { logout } from "../(auth)/login/actions";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-black p-6">
      <div className="w-full max-w-2xl space-y-8 rounded-2xl bg-primary/20 p-8 border border-white/10">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-white">Dashboard</h1>
          <form action={logout}>
            <button className="text-sm text-gray-400 hover:text-white transition-colors">
              Sign Out
            </button>
          </form>
        </div>
        <div className="p-6 rounded-xl bg-white/5 border border-white/5">
          <p className="text-gray-400 text-sm">Welcome back,</p>
          <p className="text-white font-medium">{user.email}</p>
        </div>
        <div className="text-center py-20">
          <p className="text-gray-500 italic">More insights coming soon...</p>
        </div>
      </div>
    </div>
  );
}
