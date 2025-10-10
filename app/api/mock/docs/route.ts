import { swaggerDocument } from "@/lib/swagger";

export async function GET() {
  return Response.json(swaggerDocument);
}
