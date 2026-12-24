
export default function Home() {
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
              Dashboard
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Welcome to Romuald EduCore
            </p>
          </div>

          <div className="rounded-lg bg-white px-4 py-3 text-sm shadow-sm">
            School Administrator
          </div>
        </header>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { title: "Total Students", value: "0" },
            { title: "Total Teachers", value: "0" },
            { title: "Total Classes", value: "0" },
            { title: "Subjects", value: "0" },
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
            Welcome to EduCore
          </h3>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Your school management and academic result automation
            platform. Manage students, teachers, classes, subjects,
            assessments and academic results from one place.
          </p>
        </div>
      </section>
    </main>
  );
}
