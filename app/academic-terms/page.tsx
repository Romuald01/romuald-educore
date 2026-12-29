
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import TermForm from "./term-form";

async function AcademicTermsContent() {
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

  const [
    { data: sessions, error: sessionsError },
    { data: terms, error: termsError },
  ] = await Promise.all([
    supabase
      .from("academic_sessions")
      .select("id, name, start_date, end_date")
      .eq("school_id", membership.school_id)
      .order("start_date", { ascending: false }),

    supabase
      .from("terms")
      .select("id, academic_session_id, name, start_date, end_date")
      .eq("school_id", membership.school_id)
      .order("start_date", { ascending: false }),
  ]);

  if (sessionsError || termsError) {
    throw new Error("Unable to retrieve academic terms.");
  }

  return (
    <main className="min-h-screen bg-slate-100 p-8">
      <div className="mx-auto max-w-6xl">
        <a href="/" className="text-blue-600 hover:underline">
          ← Back to Dashboard
        </a>

        <h1 className="mt-6 text-3xl font-bold text-slate-800">
          Academic Terms
        </h1>

        <p className="mt-2 text-slate-600">
          Create and manage terms within your school's academic sessions.
        </p>

        <section className="mt-8 rounded-xl bg-white p-6 shadow-sm">
          <TermForm
            schoolId={membership.school_id}
            sessions={sessions ?? []}
          />
        </section>

        <section className="mt-8 rounded-xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-800">
            All Academic Terms
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            {terms?.length ?? 0} term(s) registered
          </p>

          {terms && terms.length > 0 ? (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b text-slate-500">
                    <th className="p-3">Term</th>
                    <th className="p-3">Academic Session</th>
                    <th className="p-3">Start Date</th>
                    <th className="p-3">End Date</th>
                  </tr>
                </thead>

                <tbody>
                  {terms.map((term) => {
                    const session = sessions?.find(
                      (item) => item.id === term.academic_session_id
                    );

                    return (
                      <tr key={term.id} className="border-b">
                        <td className="p-3 font-medium text-slate-800">
                          {term.name}
                        </td>
                        <td className="p-3">
                          {session?.name ?? "Unknown session"}
                        </td>
                        <td className="p-3">{term.start_date}</td>
                        <td className="p-3">{term.end_date}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-6 rounded-lg bg-slate-50 p-8 text-center text-slate-500">
              No academic terms have been created yet.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}

export default function AcademicTermsPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-slate-100">
          <p className="text-slate-600">
            Loading academic terms...
          </p>
        </main>
      }
    >
      <AcademicTermsContent />
    </Suspense>
  );
}
