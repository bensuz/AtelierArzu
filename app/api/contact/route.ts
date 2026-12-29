import { available } from "@/lib/contact/availability";
import { submit } from "@/lib/contact/service";

export async function POST(request: Request) {
  if (!(await available(false)) && !(await available(true))) {
    return new Response(null, { status: 503 });
  }
  return submit(request);
}
