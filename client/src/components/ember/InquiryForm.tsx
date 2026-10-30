"use client";

import { useState } from "react";
import axios from "axios";
import api from "@/lib/api";
import { CHAMFER_14 } from "./ForgeButton";
import { EMBER_GRADIENT, FORGE_FOCUS } from "./emberTheme";

// Forge tokens throughout. The border colours are border-forge-* classes, which
// forge.css lets through the global `* { border-color }` rule, so the focus
// border shows. focus:outline-none is replaced by that border plus a 1px ring.
const FIELD_CLASS =
  "w-full px-4 py-2.5 bg-forge-panel border border-forge-line-3 text-forge-text placeholder:text-forge-quiet hover:border-forge-heat-0 focus:outline-none focus:border-forge-heat-2 focus:shadow-[0_0_0_1px_var(--forge-heat-2)] transition-[border-color,box-shadow]";
const LABEL_CLASS = "text-sm text-forge-muted block mb-1.5";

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
      <div className="border border-forge-line-3 bg-forge-panel p-8 text-center">
        <div
          className="w-10 h-10 rounded-full mx-auto mb-4 flex items-center justify-center text-forge-ink"
          style={{ background: EMBER_GRADIENT }}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
          >
            <path d="M20 6L9 17l-5-5" />
          </svg>
        </div>
        <p className="text-forge-text font-semibold text-lg">
          Thanks! We&apos;ll be in touch.
        </p>
        <p className="text-sm text-forge-muted mt-2">
          We&apos;ll reach out about {formData.academyName} shortly.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 text-left">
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
            Phone <span className="text-forge-quiet">(optional)</span>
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
          <span className="text-forge-quiet">(optional)</span>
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
        <p role="alert" className="text-sm text-forge-text bg-forge-heat-1/15 border border-forge-heat-1 px-3 py-2">
          {error}
        </p>
      )}

      {/* The chamfer is on the span so the focus ring on the button isn't clipped */}
      <button
        type="submit"
        disabled={loading}
        className={`inline-flex cursor-pointer drop-shadow-[0_0_14px_rgba(255,94,26,0.5)] transition-[filter,translate,opacity] duration-250 hover:-translate-y-px hover:drop-shadow-[0_0_26px_rgba(255,94,26,0.7)] disabled:cursor-default disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:drop-shadow-[0_0_14px_rgba(255,94,26,0.5)] ${FORGE_FOCUS}`}
      >
        <span
          className="inline-flex min-h-14 items-center px-[30px] text-base font-semibold text-forge-ink"
          style={{ clipPath: CHAMFER_14, background: EMBER_GRADIENT }}
        >
          {loading ? "Sending..." : "Request early access"}
        </span>
      </button>
    </form>
  );
}
