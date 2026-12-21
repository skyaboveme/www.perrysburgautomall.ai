import { z } from "zod";
import { runShoppingAssistant } from "@/lib/ai/assistant";

export const dynamic = "force-dynamic";

const ChatSchema = z.object({
  message: z.string().min(1).max(600),
  contextVin: z.string().optional(),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(2000),
      })
    )
    .max(12)
    .optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = ChatSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: "Invalid chat message payload." },
        { status: 400 }
      );
    }

    const result = await runShoppingAssistant(parsed.data);
    return Response.json(result);
  } catch (err) {
    return Response.json(
      {
        error:
          err instanceof Error ? err.message : "Unable to process AI request.",
      },
      { status: 500 }
    );
  }
}
