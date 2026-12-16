import { createFileRoute } from "@tanstack/react-router";
import { Magazine } from "@/components/magazine";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return <Magazine />;
}
