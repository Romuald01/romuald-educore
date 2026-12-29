
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { NewSessionForm } from "./new-session-form";

async function AcademicSessionsContent() {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: membership } = await supabase
    .from("school_memberships")
    .select("school_id")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  if (!membership) {
    redirect("/onboarding");
  }

  const { data: sessions, error } = await supabase
    .from("academic_sessions")
    .select("id, name, start_date, end_date, is_current")
    .eq("school_id", membership.school_id)
    .order("start_date", { ascending: false });

  if (error) {
    throw new Error("Unable to retrieve academic sessions.");
  }

  return (
    <main className="min-h-screen bg-slate-100 p-8">
      <div className="mx-auto max-w-6xl">
        <a href="/" className="text-blue-600 hover:underline">
          ← Back to Dashboard
        </a>

        <h1 className="mt-6 text-3xl font-bold text-slate-800">
          Academic Sessions
        </h1>

        <p className="mt-2 text-slate-600">
          Manage your school's academic years.
        </p>

       <section className="mt-8 rounded-xl bg-white p-6 shadow-sm">
  <h2 className="text-xl font-semibold text-slate-800">
    All Academic Sessions
  </h2>

  <p className="mt-2 text-sm text-slate-500">
    {sessions?.length ?? 0} session(s) registered
  </p>

  <NewSessionForm schoolId={membership.school_id} />

  {/* Keep your existing sessions list below this point */}

          {sessions && sessions.length > 0 ? (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b text-slate-500">
                    <th className="p-3">Session</th>
                    <th className="p-3">Start Date</th>
                    <th className="p-3">End Date</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {sessions.map((session) => (
                    <tr key={session.id} className="border-b">
                      <td className="p-3">{session.name}</td>
                      <td className="p-3">{session.start_date}</td>
                      <td className="p-3">{session.end_date}</td>
                      <td className="p-3">
                        {session.is_current ? "Current" : "Inactive"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-6 rounded-lg bg-slate-50 p-8 text-center text-slate-500">
              No academic sessions have been created yet.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}

export default function AcademicSessionsPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-slate-100">
          <p className="text-slate-600">
            Loading academic sessions...
          </p>
        </main>
      }
    >
      <AcademicSessionsContent />
    </Suspense>
  );
}
