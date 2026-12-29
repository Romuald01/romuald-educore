import { connection } from "next/server";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import LogoutButton from "@/app/components/logout-button";
async function DashboardContent() {
    await connection();
  const supabase = await createClient();

  // Get the logged-in user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Find the school membership belonging to this user
  const { data: membership, error: membershipError } = await supabase
    .from("school_memberships")
    .select("school_id, role")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

if (membershipError) {
  throw new Error(membershipError.message);
}

  // Redirect users who have not joined or registered a school
  if (!membership) {
    redirect("/onboarding");
  }

  // Retrieve the school details
  const { data: school, error: schoolError } = await supabase
    .from("schools")
    .select("name")
    .eq("id", membership.school_id)
    .single();

  if (schoolError || !school) {
    throw new Error("Unable to retrieve your school details.");
  }

  // Retrieve actual school statistics
  const [
    { count: studentCount, error: studentError },
    { count: teacherCount, error: teacherError },
    { count: classCount, error: classError },
    { count: subjectCount, error: subjectError },
  ] = await Promise.all([
    supabase
      .from("students")
      .select("*", { count: "exact", head: true })
      .eq("school_id", membership.school_id),

    supabase
      .from("teachers")
      .select("*", { count: "exact", head: true })
      .eq("school_id", membership.school_id),

    supabase
      .from("classes")
      .select("*", { count: "exact", head: true })
      .eq("school_id", membership.school_id),

    supabase
      .from("subjects")
      .select("*", { count: "exact", head: true })
      .eq("school_id", membership.school_id),
  ]);

  if (studentError || teacherError || classError || subjectError) {
    throw new Error("Unable to retrieve school statistics.");
  }


  return (
    <main className="min-h-screen bg-slate-100">
      <aside className="fixed left-0 top-0 hidden h-screen w-64 bg-slate-950 p-6 text-white md:block">
        <h1 className="text-2xl font-bold text-blue-400">EduCore</h1>
        <p className="mt-1 text-xs text-slate-400">
          School Management System
        </p>

        <nav className="mt-12 space-y-4 text-sm">
          <p className="rounded-lg bg-blue-600 p-3">Dashboard</p>
          <p className="p-3 text-slate-300">Students</p>
          <p className="p-3 text-slate-300">Teachers</p>
          <p className="p-3 text-slate-300">Classes</p>
          <p className="p-3 text-slate-300">Subjects</p>
          <p className="p-3 text-slate-300">Results</p>
          <p className="p-3 text-slate-300">Settings</p>
        </nav>

        <p className="absolute bottom-8 text-xs text-slate-500">
          Romuald FX & Technologies
        </p>
      </aside>

      <section className="p-6 md:ml-64 md:p-10">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              {school.name}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Welcome to your EduCore school dashboard
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-lg bg-white px-4 py-3 text-sm shadow-sm">
              <p className="font-medium text-slate-900">{user.email}</p>
              <p className="mt-1 text-xs capitalize text-slate-500">
                {membership.role}
              </p>
            </div>

            <LogoutButton />
          </div>
        </header>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { title: "Total Students", value: studentCount ?? 0 },
            { title: "Total Teachers", value: teacherCount ?? 0 },
            { title: "Total Classes", value: classCount ?? 0 },
            { title: "Subjects", value: subjectCount ?? 0 },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-xl bg-white p-6 shadow-sm"
            >
              <p className="text-sm text-slate-500">{item.title}</p>
              <h3 className="mt-3 text-3xl font-bold text-slate-900">
                {item.value}
              </h3>
            </div>
          ))}
        </div>

        <div className="mt-8 rounded-xl bg-white p-8 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">
            Welcome to {school.name}
          </h3>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Manage your students, teachers, classes, subjects,
            assessments and academic results from one place.
          </p>
        </div>
      </section>
    </main>
  );
}
export default function Home() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-slate-100">
          <p className="text-slate-600">Loading EduCore dashboard...</p>
        </main>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
