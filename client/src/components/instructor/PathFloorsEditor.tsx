"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ChevronDown, GripVertical, Plus, Trash2 } from "lucide-react";
import api from "@/lib/api";
import { LESSON_TYPE_LABELS } from "@/lib/lessonTypes";
import { PATHS_KEY, type Path, type PathFloor } from "@/lib/hooks/usePaths";
import { MY_LESSONS_KEY, type MyLesson } from "@/lib/hooks/useMyLessons";

// Structure editor for one path: floors (add, rename, describe, drag to
// reorder, remove) and each floor's lessons (drag to reorder, move to another
// floor, edit, delete). Everything is saved through the existing endpoints:
// PUT /paths/:id (floors), PUT /paths/:id/floors/:floorId/order (lesson
// order) and PUT/DELETE /instructor/lessons/:id.

const inputClass =
  "w-full px-3 py-2 rounded-lg bg-surface border border-border text-text focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors";

function apiError(err: unknown, fallback: string): string {
  return axios.isAxiosError(err)
    ? err.response?.data?.error || err.response?.data?.message || fallback
    : fallback;
}

// Screen-reader announcements that use names, not ids.
function announcements(label: (id: UniqueIdentifier) => string): Announcements {
  return {
    onDragStart: ({ active }) => `Picked up ${label(active.id)}.`,
    onDragOver: ({ active, over }) =>
      over ? `${label(active.id)} is over the position of ${label(over.id)}.` : `${label(active.id)} is no longer over a list position.`,
    onDragEnd: ({ active, over }) =>
      over ? `${label(active.id)} was dropped at the position of ${label(over.id)}.` : `${label(active.id)} was dropped.`,
    onDragCancel: ({ active }) => `Moving ${label(active.id)} was cancelled.`,
  };
}

function useSortSensors() {
  return useSensors(
    // A small distance keeps clicks on the handle from starting a drag.
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );
}

// React 19: `ref` is a regular prop (dnd-kit's setActivatorNodeRef).
function DragHandle({
  label,
  ref,
  ...props
}: { label: string; ref?: React.Ref<HTMLButtonElement> } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      className="shrink-0 grid h-9 w-7 place-items-center rounded-md text-text-muted hover:text-text hover:bg-background/60 cursor-grab active:cursor-grabbing touch-none focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      {...props}
    >
      <GripVertical size={16} aria-hidden />
    </button>
  );
}

type FloorInput = { _id?: string; name: string; description?: string };
const toInput = (floors: PathFloor[]): FloorInput[] =>
  floors.map((f) => ({ _id: f._id, name: f.name, ...(f.description ? { description: f.description } : {}) }));

// ── Floors ──────────────────────────────────────────────────────────

export default function PathFloorsEditor({
  path,
  lessons,
  academySlug,
}: {
  path: Path;
  lessons: MyLesson[];
  academySlug: string;
}) {
  const queryClient = useQueryClient();
  const sensors = useSortSensors();
  const dndId = useId();
  const savedFloors = path.floors ?? [];
  // Floor ids in the order being saved, shown at once so a dropped floor
  // never snaps back while the request is in flight.
  const [pendingOrder, setPendingOrder] = useState<string[] | null>(null);
  const floors = pendingOrder
    ? pendingOrder.flatMap((id) => savedFloors.filter((f) => f._id === id))
    : savedFloors;
  const [floorError, setFloorError] = useState("");
  // First floor starts open; the rest are collapsed.
  const [openFloors, setOpenFloors] = useState<Set<string>>(() => new Set(floors[0] ? [floors[0]._id] : []));

  // Saves the full ordered floor list (the server matches existing floors by
  // _id). Optimistic for edits of existing floors; rolled back on error.
  const floorsMutation = useMutation({
    mutationFn: async (next: FloorInput[]) => {
      const res = await api.put(`/paths/${path._id}`, { floors: next });
      return res.data.data as Path;
    },
    onMutate: async (next) => {
      setFloorError("");
      await queryClient.cancelQueries({ queryKey: PATHS_KEY });
      const previous = queryClient.getQueryData<Path[]>(PATHS_KEY);
      // Only floors that already exist can be shown before the server answers.
      if (next.every((f) => f._id)) {
        queryClient.setQueryData<Path[]>(PATHS_KEY, (list) =>
          list?.map((p) => (p._id === path._id ? { ...p, floors: next as PathFloor[] } : p))
        );
      }
      return { previous };
    },
    onError: (err, _next, context) => {
      if (context?.previous) queryClient.setQueryData(PATHS_KEY, context.previous);
      setFloorError(apiError(err, "Couldn't save the floors. Try again."));
    },
    onSuccess: (saved) => {
      queryClient.setQueryData<Path[]>(PATHS_KEY, (list) => list?.map((p) => (p._id === saved._id ? saved : p)));
      queryClient.invalidateQueries({ queryKey: ["progress"] });
    },
    onSettled: () => setPendingOrder(null),
  });

  const saveFloors = (next: FloorInput[]) => floorsMutation.mutate(next);

  function addFloor() {
    saveFloors([...toInput(floors), { name: `Floor ${floors.length + 1}` }]);
  }

  function updateFloor(floorId: string, patch: { name?: string; description?: string }) {
    saveFloors(
      toInput(floors).map((f) => {
        if (f._id !== floorId) return f;
        const merged = { ...f, ...patch };
        // An emptied description is removed rather than stored as "".
        if (!merged.description?.trim()) delete merged.description;
        return merged;
      })
    );
  }

  function removeFloor(floorId: string) {
    saveFloors(toInput(floors).filter((f) => f._id !== floorId));
  }

  function onFloorDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    const from = floors.findIndex((f) => f._id === active.id);
    const to = floors.findIndex((f) => f._id === over.id);
    const next = arrayMove(toInput(floors), from, to);
    setPendingOrder(next.map((f) => f._id!));
    saveFloors(next);
  }

  function toggleFloor(floorId: string) {
    setOpenFloors((prev) => {
      const next = new Set(prev);
      if (next.has(floorId)) next.delete(floorId);
      else next.add(floorId);
      return next;
    });
  }

  const floorName = (id: UniqueIdentifier) => `floor ${floors.find((f) => f._id === id)?.name ?? ""}`;

  return (
    <div className="space-y-3">
      {floorError && (
        <p role="alert" className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
          {floorError}
        </p>
      )}

      <DndContext
        id={dndId}
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={onFloorDragEnd}
        accessibility={{ announcements: announcements(floorName) }}
      >
        <SortableContext items={floors.map((f) => f._id)} strategy={verticalListSortingStrategy}>
          <ul className="space-y-3">
            {floors.map((floor) => (
              <FloorItem
                key={floor._id}
                floor={floor}
                floors={floors}
                lessons={lessons
                  .filter((l) => (l.floor?._id ?? l.floorId) === floor._id)
                  .sort((a, b) => a.order - b.order)}
                pathId={path._id}
                academySlug={academySlug}
                isOpen={openFloors.has(floor._id)}
                onToggle={() => toggleFloor(floor._id)}
                onUpdate={(patch) => updateFloor(floor._id, patch)}
                onRemove={() => removeFloor(floor._id)}
                canRemove={floors.length > 1}
                saving={floorsMutation.isPending}
              />
            ))}
          </ul>
        </SortableContext>
      </DndContext>

      <button
        type="button"
        onClick={addFloor}
        disabled={floorsMutation.isPending}
        className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-border py-3 text-sm font-medium text-text-muted hover:border-primary hover:text-primary transition-colors disabled:opacity-50"
      >
        <Plus size={15} aria-hidden /> Add floor
      </button>
    </div>
  );
}

function FloorItem({
  floor,
  floors,
  lessons,
  pathId,
  academySlug,
  isOpen,
  onToggle,
  onUpdate,
  onRemove,
  canRemove,
  saving,
}: {
  floor: PathFloor;
  floors: PathFloor[];
  lessons: MyLesson[];
  pathId: string;
  academySlug: string;
  isOpen: boolean;
  onToggle: () => void;
  onUpdate: (patch: { name?: string; description?: string }) => void;
  onRemove: () => void;
  canRemove: boolean;
  saving: boolean;
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: floor._id,
  });
  const panelId = useId();
  const nameId = useId();
  const descriptionId = useId();

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`rounded-xl border bg-surface ${isDragging ? "border-primary shadow-lg relative z-10" : "border-border"}`}
    >
      {/* Handle and disclosure button are siblings, never nested. */}
      <div className="flex items-center gap-1 px-2 py-2">
        <DragHandle label={`Drag to reorder floor ${floor.name}`} ref={setActivatorNodeRef} {...attributes} {...listeners} />
        <h3 className="flex-1 min-w-0">
          <button
            type="button"
            aria-expanded={isOpen}
            aria-controls={panelId}
            onClick={onToggle}
            className="w-full flex items-center gap-3 rounded-lg px-2 py-1.5 text-left hover:bg-background/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            <span className="min-w-0 flex-1 truncate font-semibold text-text">{floor.name}</span>
            <span className="shrink-0 text-xs text-text-muted">
              {lessons.length} {lessons.length === 1 ? "lesson" : "lessons"}
            </span>
            <ChevronDown
              size={16}
              aria-hidden
              className={`shrink-0 text-text-muted transition-transform ${isOpen ? "rotate-180" : ""}`}
            />
          </button>
        </h3>
      </div>

      <div id={panelId} hidden={!isOpen} className="border-t border-border px-4 py-4 space-y-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
          <div>
            <label htmlFor={nameId} className="text-xs text-text-muted block mb-1">
              Floor name
            </label>
            {/* Saved on blur/Enter; keyed on the saved name so it resets after a save or rollback. */}
            <input
              key={floor.name}
              id={nameId}
              defaultValue={floor.name}
              maxLength={60}
              required
              onBlur={(e) => {
                const name = e.target.value.trim();
                if (!name) e.target.value = floor.name;
                else if (name !== floor.name) onUpdate({ name });
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") e.currentTarget.blur();
              }}
              className={inputClass}
            />
          </div>
          <button
            type="button"
            onClick={onRemove}
            disabled={!canRemove || saving}
            title={canRemove ? undefined : "A path needs at least one floor"}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm text-text-muted hover:text-red-400 hover:border-red-500/40 transition-colors disabled:opacity-40 disabled:hover:text-text-muted disabled:hover:border-border"
          >
            <Trash2 size={14} aria-hidden /> Remove floor
          </button>
        </div>

        <div>
          <label htmlFor={descriptionId} className="text-xs text-text-muted block mb-1">
            Description (optional)
          </label>
          <textarea
            key={floor.description ?? ""}
            id={descriptionId}
            defaultValue={floor.description ?? ""}
            maxLength={300}
            rows={2}
            onBlur={(e) => {
              const description = e.target.value.trim();
              if (description !== (floor.description ?? "")) onUpdate({ description });
            }}
            className={`${inputClass} resize-y text-sm`}
            placeholder="What students will learn on this floor"
          />
        </div>

        <FloorLessons
          floor={floor}
          floors={floors}
          lessons={lessons}
          pathId={pathId}
          academySlug={academySlug}
        />
      </div>
    </li>
  );
}

// ── Lessons in a floor ──────────────────────────────────────────────

function FloorLessons({
  floor,
  floors,
  lessons: savedLessons,
  pathId,
  academySlug,
}: {
  floor: PathFloor;
  floors: PathFloor[];
  lessons: MyLesson[];
  pathId: string;
  academySlug: string;
}) {
  const queryClient = useQueryClient();
  const sensors = useSortSensors();
  const dndId = useId();
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  // Lesson ids in the order being saved, shown at once (see floors above).
  const [pendingOrder, setPendingOrder] = useState<string[] | null>(null);
  const lessons = pendingOrder
    ? pendingOrder.flatMap((id) => savedLessons.filter((l) => l._id === id))
    : savedLessons;

  // Drop → optimistic new order → PUT the floor's order; rolled back on error.
  const orderMutation = useMutation({
    mutationFn: async (lessonIds: string[]) => {
      await api.put(`/paths/${pathId}/floors/${floor._id}/order`, { lessonIds });
    },
    onMutate: async (lessonIds) => {
      setError("");
      await queryClient.cancelQueries({ queryKey: MY_LESSONS_KEY });
      const previous = queryClient.getQueryData<MyLesson[]>(MY_LESSONS_KEY);
      const position = new Map(lessonIds.map((id, i) => [id, i + 1]));
      queryClient.setQueryData<MyLesson[]>(MY_LESSONS_KEY, (list) =>
        list?.map((l) => (position.has(l._id) ? { ...l, order: position.get(l._id)! } : l))
      );
      return { previous };
    },
    onError: (err, _ids, context) => {
      if (context?.previous) queryClient.setQueryData(MY_LESSONS_KEY, context.previous);
      setError(apiError(err, "Couldn't save the new order. It's been put back."));
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: MY_LESSONS_KEY });
      queryClient.invalidateQueries({ queryKey: ["progress"] });
      setPendingOrder(null);
    },
  });

  async function moveLesson(lesson: MyLesson, floorId: string) {
    setError("");
    setBusyId(lesson._id);
    try {
      await api.put(`/instructor/lessons/${lesson._id}`, { floorId });
      await queryClient.invalidateQueries({ queryKey: MY_LESSONS_KEY });
      queryClient.invalidateQueries({ queryKey: ["progress"] });
    } catch (err) {
      setError(apiError(err, "Couldn't move the lesson. Try again."));
    } finally {
      setBusyId(null);
    }
  }

  async function deleteLesson(lesson: MyLesson) {
    if (!confirm(`Delete "${lesson.title}"? This can't be undone.`)) return;
    setError("");
    setBusyId(lesson._id);
    try {
      await api.delete(`/instructor/lessons/${lesson._id}`);
      await queryClient.invalidateQueries({ queryKey: MY_LESSONS_KEY });
      queryClient.invalidateQueries({ queryKey: ["progress"] });
    } catch (err) {
      setError(apiError(err, "Couldn't delete the lesson. Try again."));
    } finally {
      setBusyId(null);
    }
  }

  function onDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    const ids = lessons.map((l) => l._id);
    const next = arrayMove(ids, ids.indexOf(String(active.id)), ids.indexOf(String(over.id)));
    setPendingOrder(next);
    orderMutation.mutate(next);
  }

  const lessonName = (id: UniqueIdentifier) => `lesson ${lessons.find((l) => l._id === id)?.title ?? ""}`;
  const otherFloors = floors.filter((f) => f._id !== floor._id);
  const newLessonHref = `/academies/${academySlug}/app/instructor/lessons/new?pathId=${pathId}&floorId=${floor._id}`;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-text-muted">Lessons</p>
        <Link href={newLessonHref} className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:text-text transition-colors">
          <Plus size={14} aria-hidden /> Add lesson
        </Link>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {lessons.length === 0 ? (
        <p className="text-sm text-text-muted italic">No lessons on this floor yet.</p>
      ) : (
        <DndContext
          id={dndId}
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={onDragEnd}
          accessibility={{ announcements: announcements(lessonName) }}
        >
          <SortableContext items={lessons.map((l) => l._id)} strategy={verticalListSortingStrategy}>
            <ol className="space-y-2">
              {lessons.map((lesson) => (
                <LessonRow
                  key={lesson._id}
                  lesson={lesson}
                  otherFloors={otherFloors}
                  academySlug={academySlug}
                  busy={busyId === lesson._id || orderMutation.isPending}
                  onMove={(floorId) => moveLesson(lesson, floorId)}
                  onDelete={() => deleteLesson(lesson)}
                />
              ))}
            </ol>
          </SortableContext>
        </DndContext>
      )}
    </div>
  );
}

function LessonRow({
  lesson,
  otherFloors,
  academySlug,
  busy,
  onMove,
  onDelete,
}: {
  lesson: MyLesson;
  otherFloors: PathFloor[];
  academySlug: string;
  busy: boolean;
  onMove: (floorId: string) => void;
  onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: lesson._id,
  });
  const moveId = useId();

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`flex flex-wrap items-center gap-2 rounded-lg border bg-background/40 px-2 py-1.5 ${
        isDragging ? "border-primary shadow-lg relative z-10" : "border-border"
      } ${busy ? "opacity-70" : ""}`}
    >
      <DragHandle label={`Drag to reorder lesson ${lesson.title}`} ref={setActivatorNodeRef} {...attributes} {...listeners} />
      {/* The row's main target is a real link to the lesson's editor. */}
      <Link
        href={`/academies/${academySlug}/app/instructor/lessons/${lesson._id}/edit`}
        className="min-w-0 flex-1 truncate text-sm font-medium text-text hover:text-primary hover:underline"
      >
        {lesson.title}
      </Link>
      <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
        {LESSON_TYPE_LABELS[lesson.type]}
      </span>
      {otherFloors.length > 0 && (
        <>
          <label htmlFor={moveId} className="sr-only">
            Move {lesson.title} to floor
          </label>
          <select
            id={moveId}
            value=""
            disabled={busy}
            onChange={(e) => e.target.value && onMove(e.target.value)}
            className="shrink-0 rounded-md bg-surface border border-border px-2 py-1 text-xs text-text-muted focus:outline-none focus:border-primary"
          >
            <option value="">Move to floor…</option>
            {otherFloors.map((f) => (
              <option key={f._id} value={f._id}>
                {f.name}
              </option>
            ))}
          </select>
        </>
      )}
      <button
        type="button"
        onClick={onDelete}
        disabled={busy}
        aria-label={`Delete ${lesson.title}`}
        className="shrink-0 grid h-8 w-8 place-items-center rounded-md text-text-muted hover:text-red-400 transition-colors disabled:opacity-40"
      >
        <Trash2 size={14} aria-hidden />
      </button>
    </li>
  );
}
