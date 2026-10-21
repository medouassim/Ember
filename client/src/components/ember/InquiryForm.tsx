"use client";

import { useState } from "react";
import axios from "axios";
import api from "@/lib/api";

// Ember's warm palette — deliberately not COOD's purple.
const EMBER_GRADIENT = "linear-gradient(135deg, #FF5E1A, #FFC145)";

const FIELD_CLASS =
  "w-full px-4 py-2.5 rounded-lg bg-[#171310] border border-[#2E2620] text-white placeholder:text-[#6B6259] focus:outline-none focus:border-[#FF8A3D] transition-colors";
const LABEL_CLASS = "text-sm text-[#9C9186] block mb-1.5";

type InquiryFormData = {
  name: string;
  email: string;
  phone: string;
  academyName: string;
  message: string;
};

export default function InquiryForm() {
  const [formData, setFormData] = useState<InquiryFormData>({
    name: "",
    email: "",
    phone: "",
    academyName: "",
    message: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  function handleChange(field: keyof InquiryFormData, value: string): void {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Optional fields are omitted entirely rather than sent as empty strings,
      // which would fail the server's min-length checks.
      await api.post("/inquiries", {
        name: formData.name,
        email: formData.email,
        academyName: formData.academyName,
        ...(formData.phone.trim() ? { phone: formData.phone } : {}),
        ...(formData.message.trim() ? { message: formData.message } : {}),
      });
      setSubmitted(true);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
            err.response?.data?.error ||
            "Something went wrong. Try again."
        );
      } else {
        setError("Something went wrong. Try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <div
        className="max-w-xl mx-auto rounded-lg border p-8 text-center"
        style={{ borderColor: "#3A2E22", background: "#171310" }}
      >
        <div
          className="w-10 h-10 rounded-full mx-auto mb-4 flex items-center justify-center"
          style={{ background: EMBER_GRADIENT }}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#0D0805"
            strokeWidth="3"
          >
            <path d="M20 6L9 17l-5-5" />
          </svg>
        </div>
        <p className="text-white font-semibold text-lg">
          Thanks! We&apos;ll be in touch.
        </p>
        <p className="text-sm text-[#9C9186] mt-2">
          We&apos;ll reach out about {formData.academyName} shortly.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-xl mx-auto space-y-5 text-left"
    >
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="inquiry-name" className={LABEL_CLASS}>
            Name
          </label>
          <input
            id="inquiry-name"
            type="text"
            value={formData.name}
            onChange={(e) => handleChange("name", e.target.value)}
            required
            minLength={2}
            className={FIELD_CLASS}
            placeholder="Ada Lovelace"
          />
        </div>

        <div>
          <label htmlFor="inquiry-email" className={LABEL_CLASS}>
            Email
          </label>
          <input
            id="inquiry-email"
            type="email"
            value={formData.email}
            onChange={(e) => handleChange("email", e.target.value)}
            required
            className={FIELD_CLASS}
            placeholder="you@example.com"
          />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="inquiry-phone" className={LABEL_CLASS}>
            Phone <span className="text-[#6B6259]">(optional)</span>
          </label>
          <input
            id="inquiry-phone"
            type="tel"
            value={formData.phone}
            onChange={(e) => handleChange("phone", e.target.value)}
            className={FIELD_CLASS}
            placeholder="+213 555 000 111"
          />
        </div>

        <div>
          <label htmlFor="inquiry-academy" className={LABEL_CLASS}>
            Academy Name
          </label>
          <input
            id="inquiry-academy"
            type="text"
            value={formData.academyName}
            onChange={(e) => handleChange("academyName", e.target.value)}
            required
            minLength={2}
            className={FIELD_CLASS}
            placeholder="Your academy"
          />
        </div>
      </div>

      <div>
        <label htmlFor="inquiry-message" className={LABEL_CLASS}>
          Tell us about your academy{" "}
          <span className="text-[#6B6259]">(optional)</span>
        </label>
        <textarea
          id="inquiry-message"
          value={formData.message}
          onChange={(e) => handleChange("message", e.target.value)}
          rows={4}
          className={`${FIELD_CLASS} resize-y`}
          placeholder="What do you want to teach, and who are your students?"
        />
      </div>

      {error && (
        <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="text-sm font-semibold px-6 py-3 rounded-lg text-black transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 shadow-[0_0_0_rgba(255,94,26,0)] hover:shadow-[0_0_35px_6px_rgba(255,94,26,0.45)]"
        style={{ background: EMBER_GRADIENT }}
      >
        {loading ? "Sending..." : "Request early access"}
      </button>
    </form>
  );
}
