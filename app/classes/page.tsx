
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ClassForm from "./class-form";

async function ClassesContent() {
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

  const { data: classes, error } = await supabase
    .from("classes")
    .select("id, name, description, created_at")
    .eq("school_id", membership.school_id)
    .order("name", { ascending: true });

  if (error) {
    throw new Error("Unable to retrieve school classes.");
  }

  return (
    <main className="min-h-screen bg-slate-100 p-8">
      <div className="mx-auto max-w-6xl">
        <a href="/" className="text-blue-600 hover:underline">
          ← Back to Dashboard
        </a>

        <h1 className="mt-6 text-3xl font-bold text-slate-800">
          Class Management
        </h1>

        <p className="mt-2 text-slate-600">
          Register and manage your school's classes.
        </p>

        <section className="mt-8 rounded-xl bg-white p-6 shadow-sm">
          <ClassForm schoolId={membership.school_id} />
        </section>

        <section className="mt-8 rounded-xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-800">
            Registered Classes
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            {classes?.length ?? 0} class(es) registered
          </p>

          {classes && classes.length > 0 ? (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b text-slate-500">
                    <th className="p-3">Class Name</th>
                    <th className="p-3">Description</th>
                    <th className="p-3">Date Registered</th>
                  </tr>
                </thead>

                <tbody>
                  {classes.map((schoolClass) => (
                    <tr key={schoolClass.id} className="border-b">
                      <td className="p-3 font-medium text-slate-800">
                        {schoolClass.name}
                      </td>

                      <td className="p-3">
                        {schoolClass.description || "—"}
                      </td>

                      <td className="p-3">
                        {schoolClass.created_at
                          ? new Date(schoolClass.created_at).toLocaleDateString()
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-6 rounded-lg bg-slate-50 p-8 text-center text-slate-500">
              No classes have been registered yet.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}

export default function ClassesPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-slate-100">
          <p className="text-slate-600">Loading classes...</p>
        </main>
      }
    >
      <ClassesContent />
    </Suspense>
  );
}
