import PathForm from "@/components/instructor/PathForm";

export default function NewPathPage() {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-white mb-6">
        Create a Path
      </h1>
      <PathForm />
    </div>
  );
}
