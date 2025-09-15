import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { buyerCreateSchema } from "@/validators/buyer";
import { checkRateLimit } from "@/lib/rateLimmit";
import Papa from "papaparse";

interface ImportError {
  row: number;
  message: string;
}

interface ImportResult {
  success: number;
  errors: ImportError[];
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    // Rate limiting
    const rateLimit = checkRateLimit(session.user?.email || "unknown");
    if (!rateLimit.ok) {
      return NextResponse.json(
        { message: "Too many requests" },
        { status: 429 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ message: "No file provided" }, { status: 400 });
    }

    if (file.type !== "text/csv" && !file.name.endsWith(".csv")) {
      return NextResponse.json({ message: "File must be a CSV" }, { status: 400 });
    }

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ message: "File too large (max 5MB)" }, { status: 400 });
    }

    const text = await file.text();
    
    // Parse CSV
    const parseResult = Papa.parse(text, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.trim(),
    });

    if (parseResult.errors.length > 0) {
      return NextResponse.json(
        { message: "CSV parsing error", errors: parseResult.errors },
        { status: 400 }
      );
    }

    const rows = parseResult.data as any[];
    
    // Check row limit
    if (rows.length > 200) {
      return NextResponse.json(
        { message: "Too many rows (max 200)" },
        { status: 400 }
      );
    }

    const result: ImportResult = {
      success: 0,
      errors: [],
    };

    // Validate each row
    const validRows: any[] = [];
    
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const rowNumber = i + 2; // +2 because CSV is 1-indexed and we skip header

      try {
        // Transform the row data to match our schema
        const transformedRow: any = {
          fullName: row.fullName?.trim(),
          email: row.email?.trim() || undefined,
          phone: row.phone?.trim(),
          city: row.city?.trim(),
          propertyType: row.propertyType?.trim(),
          bhk: row.bhk?.trim() || undefined,
          purpose: row.purpose?.trim(),
          budgetMin: row.budgetMin ? parseInt(row.budgetMin) : undefined,
          budgetMax: row.budgetMax ? parseInt(row.budgetMax) : undefined,
          timeline: row.timeline?.trim(),
          source: row.source?.trim(),
          notes: row.notes?.trim() || undefined,
          tags: row.tags ? row.tags.split(",").map((t: string) => t.trim()).filter(Boolean) : [],
          status: row.status?.trim() || "New",
        };

        // Validate with Zod
        const validation = buyerCreateSchema.safeParse(transformedRow);
        
        if (!validation.success) {
          const firstError = validation.error.issues[0];
          result.errors.push({
            row: rowNumber,
            message: `${firstError.path.join(".")}: ${firstError.message}`,
          });
          continue;
        }

        validRows.push(validation.data);
      } catch (error) {
        result.errors.push({
          row: rowNumber,
          message: `Invalid data: ${error instanceof Error ? error.message : "Unknown error"}`,
        });
      }
    }

    // Insert valid rows in a transaction
    if (validRows.length > 0) {
      try {
        await prisma.$transaction(async (tx) => {
          for (const row of validRows) {
            const buyer = await tx.buyer.create({
              data: {
                ...row,
                budgetMin: row.budgetMin || null,
                budgetMax: row.budgetMax || null,
                notes: row.notes || null,
                ownerId: session.user?.id || "unknown",
              },
            });

            // Create history entry
            await tx.buyerHistory.create({
              data: {
                buyerId: buyer.id,
                changedBy: session.user?.id || "unknown",
                diff: { action: "created", data: buyer },
              },
            });

            result.success++;
          }
        });
      } catch (error) {
        return NextResponse.json(
          { message: "Database error during import", error: error instanceof Error ? error.message : "Unknown error" },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({
      message: `Import completed: ${result.success} successful, ${result.errors.length} errors`,
      ...result,
    });

  } catch (error) {
    console.error("Import API Error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
