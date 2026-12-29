
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type NewSessionFormProps = {
  schoolId: string;
};

export default function NewSessionForm({
  schoolId,
}: NewSessionFormProps) {
  const router = useRouter();

  const [name, setName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isCurrent, setIsCurrent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (startDate > endDate) {
      setMessageType("error");
      setMessage("The start date cannot be later than the end date.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      const { error } = await supabase.rpc("create_academic_session", {
        p_school_id: schoolId,
        p_name: name.trim(),
        p_start_date: startDate,
        p_end_date: endDate,
        p_is_current: isCurrent,
      });

      if (error) {
        setMessageType("error");
        setMessage(error.message);
        return;
      }

      setMessageType("success");
      setMessage("Academic session created successfully!");

      setName("");
      setStartDate("");
      setEndDate("");
      setIsCurrent(false);

      router.refresh();
    } catch {
      setMessageType("error");
      setMessage("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-6 space-y-5 rounded-xl border border-slate-200 bg-slate-50 p-5"
    >
      <h3 className="text-lg font-semibold text-slate-800">
        Create New Academic Session
      </h3>

      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          Academic Session
        </label>
        <input
          type="text"
          required
          placeholder="Example: 2026/2027"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Start Date
          </label>
          <input
            type="date"
            required
            value={startDate}
            onChange={(event) => setStartDate(event.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            End Date
          </label>
          <input
            type="date"
            required
            min={startDate || undefined}
            value={endDate}
            onChange={(event) => setEndDate(event.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3"
          />
        </div>
      </div>

      <label className="flex items-center gap-3 text-sm text-slate-700">
        <input
          type="checkbox"
          checked={isCurrent}
          onChange={(event) => setIsCurrent(event.target.checked)}
          className="h-4 w-4"
        />
        Set as current academic session
      </label>

      {message && (
        <p className={`rounded-lg p-3 text-sm ${
          messageType === "success"
            ? "bg-green-100 text-green-700"
            : "bg-red-100 text-red-700"
        }`}>
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-60"
      >
        {loading ? "Saving..." : "Create Academic Session"}
      </button>
    </form>
  );
}
