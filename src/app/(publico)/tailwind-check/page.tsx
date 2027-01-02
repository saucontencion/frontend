import TailwindProbe from "@/components/ui/TailwindProbe";
import DesignSystemDemo from "@/components/ui/DesignSystemDemo";

export default function TailwindCheckPage() {
  return (
    <div className="container py-5">
      <TailwindProbe />
      <DesignSystemDemo />
    </div>
  );
}
