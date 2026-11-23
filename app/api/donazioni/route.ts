import { receive } from "@/lib/inbox";

export async function POST(request: Request) {
  return receive(request, "donazione");
}
