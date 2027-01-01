import { projectEvidence } from "@/lib/agentProfile";

export const dynamic = "force-static";

export function GET() {
  return Response.json(projectEvidence());
}
