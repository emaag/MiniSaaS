// GET /api/projects + POST /api/projects

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    // Extract optional query params for server-side filtering
    const { searchParams } = request.nextUrl;
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "";

    // Build Prisma where clause dynamically — only add conditions for provided params.
    // Using `contains` with `mode: "insensitive"` for case-insensitive search on PostgreSQL.
    const where: Record<string, unknown> = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    if (status) {
      where.status = status;
    }

    const projects = await prisma.project.findMany({
      where,
      // Select only the fields we need from the user to avoid exposing passwords
      include: { assignedTo: { select: { id: true, name: true, email: true } } },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(projects);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch projects" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const { name, description, status, deadline, budget, assignedToId } = body;

    // Validate all required fields at the API boundary.
    // Using == null for budget to catch both null and undefined while allowing 0.
    if (!name || !description || !status || !deadline || budget == null || !assignedToId) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    // Parse deadline string to Date and budget to float before DB insertion.
    // The API accepts these as strings from the form, normalizing them here.
    const project = await prisma.project.create({
      data: {
        name,
        description,
        status,
        deadline: new Date(deadline),
        budget: parseFloat(budget),
        assignedToId,
      },
      include: { assignedTo: { select: { id: true, name: true, email: true } } },
    });

    return NextResponse.json(project, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create project" }, { status: 500 });
  }
}
