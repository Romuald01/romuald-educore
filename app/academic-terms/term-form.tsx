
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type AcademicSession = {
  id: string;
  name: string;
  start_date: string;
  end_date: string;
};

type TermFormProps = {
  schoolId: string;
  sessions: AcademicSession[];
};

export default function TermForm({
  schoolId,
  sessions,
}: TermFormProps) {
  const router = useRouter();

  const [sessionId, setSessionId] = useState("");
  const [name, setName] = useState("First Term");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");

  const selectedSession = sessions.find(
    (session) => session.id === sessionId
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (!sessionId) {
      setMessageType("error");
      setMessage("Please select an academic session.");
      return;
    }

    if (startDate > endDate) {
      setMessageType("error");
      setMessage("The start date cannot be later than the end date.");
      return;
    }

    if (
      selectedSession &&
      (startDate < selectedSession.start_date ||
        endDate > selectedSession.end_date)
    ) {
      setMessageType("error");
      setMessage("Term dates must fall within the selected academic session.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      const { error } = await supabase.rpc("create_academic_term", {
        p_school_id: schoolId,
        p_academic_session_id: sessionId,
        p_name: name,
        p_start_date: startDate,
        p_end_date: endDate,
      });

      if (error) {
        setMessageType("error");
        setMessage(error.message);
        return;
      }

      setMessageType("success");
      setMessage("Academic term created successfully!");

      setName("First Term");
      setStartDate("");
      setEndDate("");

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
      <h2 className="text-lg font-semibold text-slate-800">
        Create New Academic Term
      </h2>

      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          Academic Session
        </label>

        <select
          required
          value={sessionId}
          onChange={(event) => setSessionId(event.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3"
        >
          <option value="">Select Academic Session</option>
          {sessions.map((session) => (
            <option key={session.id} value={session.id}>
              {session.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          Term
        </label>

        <select
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3"
        >
          <option value="First Term">First Term</option>
          <option value="Second Term">Second Term</option>
          <option value="Third Term">Third Term</option>
        </select>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Start Date
          </label>

          <input
            type="date"
            required
            min={selectedSession?.start_date}
            max={selectedSession?.end_date}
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
            min={startDate || selectedSession?.start_date}
            max={selectedSession?.end_date}
            value={endDate}
            onChange={(event) => setEndDate(event.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3"
          />
        </div>
      </div>

      {sessions.length === 0 && (
        <p className="rounded-lg bg-yellow-100 p-3 text-sm text-yellow-800">
          Create an academic session before registering terms.
        </p>
      )}

      {message && (
        <p
          className={`rounded-lg p-3 text-sm ${
            messageType === "success"
              ? "bg-green-100 text-green-700"
              : "bg-red-100 text-red-700"
          }`}
        >
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={loading || sessions.length === 0}
        className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Saving..." : "Create Academic Term"}
      </button>
    </form>
  );
}
