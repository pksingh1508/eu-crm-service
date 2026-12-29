import { NextResponse } from "next/server";
import { z } from "zod";

import { env } from "@/lib/env";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

const AUTH_HEADER = "x-api-key";

const leadStatus = z.enum([
  "new",
  "contacted",
  "qualified",
  "proposal",
  "negotiation",
  "won",
  "lost"
]);

const leadInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Lead name is required.")
    .max(255, "Lead name must be under 255 characters."),
  email: z
    .string()
    .trim()
    .email("Invalid email address.")
    .max(320, "Email must be under 320 characters.")
    .optional(),
  company: z
    .string()
    .trim()
    .max(255, "Company name must be under 255 characters.")
    .optional(),
  phone: z
    .string()
    .trim()
    .max(50, "Phone must be under 50 characters.")
    .optional(),
  notes: z.string().optional(),
  message: z.string().optional(),
  status: leadStatus.optional(),
  source: z.record(z.string(), z.unknown()).optional(),
  assignedTo: z.string().uuid().optional()
});

const parseJson = async (request: Request) => {
  try {
    return await request.json();
  } catch (error) {
    throw new Error("Invalid JSON payload.");
  }
};

const unauthorizedResponse = (message = "Unauthorized") =>
  NextResponse.json({ message }, { status: 401 });

const badRequestResponse = (message: string, issues?: unknown) =>
  NextResponse.json({ message, issues }, { status: 400 });

const serverErrorResponse = () =>
  NextResponse.json(
    { message: "Unable to ingest lead at this time." },
    { status: 500 }
  );

const duplicateResponse = () =>
  NextResponse.json({ status: "duplicate" }, { status: 409 });

export const POST = async (request: Request) => {
  const apiKey =
    request.headers.get(AUTH_HEADER) ?? request.headers.get("authorization");
  const expectedKey = env.LEAD_INGESTION_API_KEY;

  if (!apiKey) {
    return unauthorizedResponse("Missing API key.");
  }

  const normalizedApiKey = apiKey.startsWith("Bearer ")
    ? apiKey.replace("Bearer ", "")
    : apiKey;

  if (normalizedApiKey !== expectedKey) {
    return unauthorizedResponse();
  }

  let rawPayload: unknown;

  try {
    rawPayload = await parseJson(request);
  } catch (error) {
    return badRequestResponse((error as Error).message);
  }

  const parsed = leadInputSchema.safeParse(rawPayload);

  if (!parsed.success) {
    return badRequestResponse(
      "Invalid lead payload.",
      parsed.error.flatten().fieldErrors
    );
  }

  const payload = parsed.data;
  const supabase = getSupabaseAdminClient();

  const email = payload.email?.toLowerCase() ?? null;

  const phone = payload.phone || null;
  const digits = phone?.replace(/\D/g, "").replace(/^00/, "");
  if (phone && !digits) return badRequestResponse("Invalid phone number.");

  // Older leads kept their original capitalization. Match literal underscores.
  if (email) {
    const { data: existingLead, error: lookupError } = await supabase
      .from("leads")
      .select("id")
      .ilike("email", email.replace(/[%_]/g, "\\$&"))
      .limit(1)
      .maybeSingle();

    if (lookupError) {
      console.error("[lead-ingestion] lookup failed", lookupError);
      return serverErrorResponse();
    }

    if (existingLead) return duplicateResponse();
  }

  // Match existing formatted numbers even before the database trigger is installed.
  // Only digits enter the regex. Anchor both ends to avoid matching a suffix.
  if (digits) {
    const separator = "[^0-9]*";
    const pattern = `^${separator}(0${separator}0${separator})?${digits.split("").join(separator)}${separator}$`;
    const { data: match, error } = await supabase
      .from("leads")
      .select("id")
      .filter("phone", "match", pattern)
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error("[lead-ingestion] phone lookup failed", error);
      return serverErrorResponse();
    }
    if (match) return duplicateResponse();
  }

  const lead = {
    name: payload.name,
    email,
    company: payload.company ?? null,
    phone,
    notes: payload.notes ?? null,
    message: payload.message ?? null,
    status: payload.status ?? "new",
    send_by: null,
    source: payload.source ?? null,
    assigned_to: payload.assignedTo ?? null
  };

  // The database trigger skips concurrent duplicates, returning no inserted row.
  const { data: inserted, error } = await supabase
    .from("leads")
    .upsert(lead, { onConflict: "email", ignoreDuplicates: true })
    .select();

  if (error) {
    console.error("[lead-ingestion] insert failed", error);
    return serverErrorResponse();
  }

  const createdLead = inserted[0];
  if (!createdLead) return duplicateResponse();

  return NextResponse.json(
    { lead: createdLead, status: "created" },
    { status: 201 }
  );
};
