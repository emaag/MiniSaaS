/**
 * Database Seed Script
 *
 * Populates the database with realistic demo data by fetching from the
 * JSONPlaceholder public API (https://jsonplaceholder.typicode.com).
 * This approach was chosen over hardcoded fixtures to demonstrate
 * external API integration and to produce more varied, realistic data.
 *
 * Strategy:
 * - Fetch /users endpoint for team member names and emails
 * - Fetch /posts endpoint and transform titles/bodies into project names/descriptions
 * - Create one admin user with known credentials for demo login
 * - Distribute projects across statuses and assignees using modular arithmetic
 *   for even coverage without randomness-induced gaps
 *
 * Run with: npx prisma db seed
 */

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// Fetch 5 users from JSONPlaceholder to use as team members.
// We only need name and email — the API returns 10 users, we take the first 5
// to keep the team size realistic for a small SaaS dashboard.
async function fetchUsersFromAPI(): Promise<
  { name: string; email: string }[]
> {
  const res = await fetch("https://jsonplaceholder.typicode.com/users");
  const data = await res.json();
  return data.slice(0, 5).map((u: { name: string; email: string }) => ({
    name: u.name,
    email: u.email.toLowerCase(),
  }));
}

// Fetch 12 posts from JSONPlaceholder and repurpose as project data.
// Post titles become project names, post bodies become descriptions.
// 12 projects gives us 4 per status (active/on_hold/completed) when cycled.
async function fetchProjectsFromAPI(): Promise<
  { title: string; body: string }[]
> {
  const res = await fetch("https://jsonplaceholder.typicode.com/posts");
  const data = await res.json();
  return data.slice(0, 12).map((p: { title: string; body: string }) => ({
    title: p.title,
    body: p.body,
  }));
}

// Transform API post titles into readable project names.
// Limits to 5 words and title-cases each word for a clean dashboard display.
function toProjectName(title: string): string {
  return title
    .split(" ")
    .slice(0, 5)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

async function main() {
  // Clear existing data before re-seeding — projects first due to FK constraint
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();

  // bcrypt with cost factor 10 — good balance of security and speed for seeding.
  // All seeded users share the same password for demo convenience.
  const hashedPassword = await bcrypt.hash("password123", 10);

  // Create admin user first with a known email for reliable demo login
  const admin = await prisma.user.create({
    data: {
      name: "Admin User",
      email: "admin@minisaas.com",
      password: hashedPassword,
    },
  });

  // Fetch and create team members from the external API
  const apiUsers = await fetchUsersFromAPI();
  const teamMembers = await Promise.all(
    apiUsers.map((u) =>
      prisma.user.create({
        data: {
          name: u.name,
          email: u.email,
          password: hashedPassword,
        },
      })
    )
  );

  // Combine admin + API users into a single pool for project assignment
  const allUsers = [admin, ...teamMembers];

  const apiPosts = await fetchProjectsFromAPI();
  const statuses = ["active", "on_hold", "completed"];
  const now = new Date();

  // Create projects with staggered deadlines and cycled statuses/assignees.
  // Deadline formula: (i+1)*7 - 30 days from now, giving a mix of past and future dates
  // to demonstrate overdue vs upcoming projects in the UI.
  // Budget: random between $10,000-$100,000 — rounded to cents for realistic figures.
  await Promise.all(
    apiPosts.map((post, i) => {
      const deadline = new Date(now);
      deadline.setDate(deadline.getDate() + (i + 1) * 7 - 30);

      return prisma.project.create({
        data: {
          name: toProjectName(post.title),
          description: post.body.slice(0, 200),
          status: statuses[i % 3],
          deadline,
          budget: Math.round((10000 + Math.random() * 90000) * 100) / 100,
          assignedToId: allUsers[i % allUsers.length].id,
        },
      });
    })
  );

  const projectCount = await prisma.project.count();
  const userCount = await prisma.user.count();
  console.log(`Seeded ${userCount} users and ${projectCount} projects`);
  console.log(`Login: admin@minisaas.com / password123`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
