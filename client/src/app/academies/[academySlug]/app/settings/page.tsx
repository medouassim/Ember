"use client"

import api from "@/lib/api"
import { AcademyTheme, AcademyTagline } from "@/types/Academy"
import axios from "axios"
import Link from "next/link"
import { ArrowRight, Bot } from "lucide-react"
import { useParams } from "next/navigation"
import { useEffect, useState } from "react"
import { useAcademy } from "@/lib/academy-context"

export default function SettingsPage() {
    const [pathName, setPathName] = useState("")
    const [tagline, setTagline] = useState<AcademyTagline>({ prefix: "", highlight: "", suffix: "" })
    const [heroSubtitle, setHeroSubtitle] = useState("")
    const [theme, setTheme] = useState<AcademyTheme>({
        primaryColor: "#7C3AED",
        secondaryColor: "#E14011",
        backgroundColor: "#0D0D0D",
        surfaceColor: "#1A1A1A",
        textColor: "#F5F5F5",
        textMutedColor: "#737373",
        borderColor: "#2E2E2E",
    })
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState("")
    const [success, setSuccess] = useState(false)

    const params = useParams()
    const academySlug = params.academySlug as string
    const { name: academyName } = useAcademy()

    useEffect(() => {
        async function fetchSettings() {
            try {
                const res = await api.get(`/academies/${academySlug}`)
                const academy = res.data.data

                setPathName(academy.pathName ?? "")
                setTagline(academy.tagline)
                setHeroSubtitle(academy.heroSubtitle)
                setTheme(academy.theme)
            } catch (err) {
                if (axios.isAxiosError(err)) {
                    setError(err.response?.data?.message || "Failed to load settings");
                } else {
                    setError("Failed to load settings");
                }
            } finally {
                setLoading(false);
            }
        }
        fetchSettings();
    }, [academySlug]);

    function updateThemeColor(field: keyof AcademyTheme, value: string) {
        setTheme((prev) => ({ ...prev, [field]: value }));
    }

    function updateTagline(field: keyof AcademyTagline, value: string) {
        setTagline((prev) => ({ ...prev, [field]: value }));
    }

    async function handleSave(e: React.FormEvent) {
        e.preventDefault();
        setSaving(true);
        setError("");
        setSuccess(false);

        try {
            // An empty subject isn't sent: it stays unset rather than failing validation.
            await api.put("/academies/settings", { pathName: pathName.trim() || undefined, tagline, heroSubtitle, theme });
            setSuccess(true);
        } catch (err) {
            if (axios.isAxiosError(err)) {
                // `error` carries the specific field message; `message` is just
                // "Validation failed", which wouldn't tell the owner what to fix.
                setError(
                    err.response?.data?.error ||
                        err.response?.data?.message ||
                        "Failed to save settings"
                );
            } else {
                setError("Failed to save settings");
            }
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return <p className="p-8 text-text-muted">Loading settings...</p>;
    }

    const colorFields: { key: keyof AcademyTheme; label: string; group: "Theme colors" | "Interface colors" }[] = [
        { key: "primaryColor", label: "Primary Color", group: "Theme colors" },
        { key: "secondaryColor", label: "Secondary Color", group: "Theme colors" },
        { key: "backgroundColor", label: "Background Color", group: "Interface colors" },
        { key: "surfaceColor", label: "Surface Color", group: "Interface colors" },
        { key: "textColor", label: "Text Color", group: "Interface colors" },
        { key: "textMutedColor", label: "Muted Text Color", group: "Interface colors" },
        { key: "borderColor", label: "Border Color", group: "Interface colors" },
    ];

    return (
        <div className="p-6 md:p-10 max-w-6xl mx-auto">
            <header className="mb-8">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary mb-3">Owner workspace</p>
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white">Academy settings</h1>
                <p className="mt-2 text-text-muted">Shape the first impression and visual identity of your learning space.</p>
            </header>

            <Link
                href={`/academies/${academySlug}/app/settings/ai-tutor`}
                className="group relative overflow-hidden rounded-3xl border border-border bg-surface/70 p-5 md:p-6 mb-6 flex flex-wrap items-center justify-between gap-4 transition-all hover:-translate-y-0.5 hover:border-primary/40"
            >
                <div className="absolute -right-8 -top-10 h-40 w-40 rounded-full bg-primary/5 blur-3xl group-hover:bg-primary/15 pointer-events-none" />
                <div className="relative flex items-center gap-4">
                    <div className="grid h-11 w-11 place-items-center rounded-2xl bg-primary/10 text-primary shrink-0"><Bot size={20} /></div>
                    <div>
                        <p className="font-bold text-white">AI tutor personality</p>
                        <p className="mt-1 text-sm text-text-muted">Name your tutor and shape how it talks to learners.</p>
                    </div>
                </div>
                <span className="relative inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                    Configure <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
                </span>
            </Link>

            <form onSubmit={handleSave} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] items-start">
                <div className="space-y-6">
                <section className="rounded-3xl border border-border bg-surface/70 p-5 md:p-6">
                    <div className="mb-6"><h2 className="text-lg font-bold text-white">Branding</h2><p className="mt-1 text-sm text-text-muted">What your academy is about, and the copy learners see when they arrive.</p></div>
                    <div className="space-y-5">
                    <div>
                        <label className="text-sm font-medium text-text-muted block mb-2">Subject</label>
                        <input
                            type="text"
                            value={pathName}
                            onChange={(e) => setPathName(e.target.value)}
                            maxLength={40}
                            placeholder="coding"
                            className="w-full px-4 py-3 rounded-xl bg-background border border-border text-white focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-shadow"
                        />
                        <p className="mt-1.5 text-xs text-text-muted">
                            What does your academy teach? Shown on your public listing and used by your AI tutor — e.g. coding, physics, languages, design.
                        </p>
                    </div>

                    <div>
                    <label className="text-sm font-medium text-text-muted block mb-2">Hero tagline</label>
                    <div className="grid sm:grid-cols-3 gap-3">
                        <div>
                            <label className="text-xs text-text-muted block mb-1.5">Opening words</label>
                            <input
                                type="text"
                                value={tagline.prefix}
                                onChange={(e) => updateTagline("prefix", e.target.value)}
                                placeholder="It's All"
                                className="w-full px-3 py-2.5 rounded-xl bg-background border border-border text-white text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-shadow"
                            />
                        </div>
                        <div>
                            <label className="text-xs text-text-muted block mb-1.5">Highlighted word</label>
                            <input
                                type="text"
                                value={tagline.highlight}
                                onChange={(e) => updateTagline("highlight", e.target.value)}
                                placeholder={academyName}
                                className="w-full px-3 py-2.5 rounded-xl bg-background border border-border text-white text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-shadow"
                            />
                        </div>
                        <div>
                            <label className="text-xs text-text-muted block mb-1.5">Closing words</label>
                            <input
                                type="text"
                                value={tagline.suffix}
                                onChange={(e) => updateTagline("suffix", e.target.value)}
                                placeholder="Man!"
                                className="w-full px-3 py-2.5 rounded-xl bg-background border border-border text-white text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-shadow"
                            />
                        </div>
                    </div>
                </div>

                <div>
                    <label className="text-sm font-medium text-text-muted block mb-2">Hero Subtitle</label>
                    <textarea
                        value={heroSubtitle}
                        onChange={(e) => setHeroSubtitle(e.target.value)}
                        rows={3}
                        className="w-full px-4 py-3 rounded-xl bg-background border border-border text-white focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-shadow resize-y"
                    />
                </div>
                </div>
                </section>

                {(["Theme colors", "Interface colors"] as const).map((group) => (
                <section key={group} className="rounded-3xl border border-border bg-surface/70 p-5 md:p-6">
                    <div className="mb-6"><h2 className="text-lg font-bold text-white">{group}</h2><p className="mt-1 text-sm text-text-muted">{group === "Theme colors" ? "Set the energy of calls to action and achievement moments." : "Fine-tune readability and depth across the app."}</p></div>
                    <div className="grid sm:grid-cols-2 gap-4">
                        {colorFields.filter((field) => field.group === group).map(({ key, label }) => (
                            <div key={key}>
                                <label className="text-sm font-medium text-text-muted block mb-2">{label}</label>
                                <div className="flex items-center gap-3 rounded-xl border border-border bg-background p-2">
                                    <input
                                        type="color"
                                        value={theme[key]}
                                        onChange={(e) => updateThemeColor(key, e.target.value)}
                                        className="w-10 h-10 shrink-0 rounded-lg border border-border bg-surface cursor-pointer"
                                    />
                                    <input
                                        type="text"
                                        value={theme[key]}
                                        onChange={(e) => updateThemeColor(key, e.target.value)}
                                        className="min-w-0 flex-1 px-2 py-2 bg-transparent text-white text-sm font-mono focus:outline-none"
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
                ))}

                {error && (
                    <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                        {error}
                    </p>
                )}

                {success && (
                    <p className="text-sm text-green-400 bg-green-500/10 border border-green-500/20 rounded-lg px-3 py-2">
                        Settings saved successfully.
                    </p>
                )}

                <button
                    type="submit"
                    disabled={saving}
                    className="px-6 py-3 rounded-xl font-semibold text-white transition-all hover:-translate-y-0.5 hover:opacity-90 disabled:opacity-50 disabled:hover:translate-y-0"
                    style={{ background: "linear-gradient(135deg, var(--color-primary), var(--color-secondary))" }}
                >
                    {saving ? "Saving..." : "Save Settings"}
                </button>
                </div>

                <aside className="lg:sticky lg:top-6 rounded-3xl border border-border bg-surface/70 overflow-hidden">
                    <div className="px-5 py-4 border-b border-border"><p className="text-sm font-bold text-white">Live preview</p><p className="mt-1 text-xs text-text-muted">Updates as you edit.</p></div>
                    <div className="p-5" style={{ backgroundColor: theme.backgroundColor }}>
                        <div className="rounded-2xl border p-4" style={{ backgroundColor: theme.surfaceColor, borderColor: theme.borderColor }}>
                            <p className="text-xs uppercase tracking-[0.14em] font-semibold" style={{ color: theme.primaryColor }}>Your academy</p>
                            <div className="mt-2 text-lg font-black leading-tight">
                                <p style={{ color: theme.textColor }}>{tagline.prefix || "Opening words"}</p>
                                <p
                                    className="italic"
                                    style={{
                                        background: `linear-gradient(135deg, ${theme.primaryColor}, ${theme.secondaryColor})`,
                                        WebkitBackgroundClip: "text",
                                        WebkitTextFillColor: "transparent",
                                    }}
                                >
                                    {tagline.highlight || "Highlighted word"}
                                </p>
                                <p style={{ color: theme.textColor }}>{tagline.suffix || "Closing words"}</p>
                            </div>
                            <p className="mt-2 text-sm leading-relaxed" style={{ color: theme.textMutedColor }}>{heroSubtitle || "Your learners will see this supporting message."}</p>
                            <button type="button" className="mt-5 px-4 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: `linear-gradient(135deg, ${theme.primaryColor}, ${theme.secondaryColor})` }}>Start learning</button>
                        </div>
                    </div>
                    <div className="px-5 py-4 border-t border-border text-xs text-text-muted">Preview reflects unsaved changes.</div>
                </aside>
            </form>
        </div>
    );
}
