import { deliver } from "@/lib/image";
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return deliver(request, (await params).id, true);
}
