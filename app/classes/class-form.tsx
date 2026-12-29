
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type ClassFormProps = {
  schoolId: string;
};

export default function ClassForm({ schoolId }: ClassFormProps) {
  const router = useRouter();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (!name.trim()) {
      setMessageType("error");
      setMessage("Please enter a class name.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      const { error } = await supabase.rpc("create_school_class", {
        p_school_id: schoolId,
        p_name: name.trim(),
        p_description: description.trim() || null,
      });

      if (error) {
        setMessageType("error");
        setMessage(error.message);
        return;
      }

      setMessageType("success");
      setMessage("Class registered successfully!");

      setName("");
      setDescription("");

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
        Register New Class
      </h2>

      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          Class Name
        </label>

        <input
          type="text"
          required
          placeholder="Example: Basic 1"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          Description (Optional)
        </label>

        <textarea
          rows={3}
          placeholder="Enter a short description of this class"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3"
        />
      </div>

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
        disabled={loading}
        className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Saving..." : "Register Class"}
      </button>
    </form>
  );
}
