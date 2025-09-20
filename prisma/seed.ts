import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Create demo users
  const hashedPassword = await bcrypt.hash("password123", 12);

  // Create approver
  const approver = await prisma.user.upsert({
    where: { email: "approver@demo.com" },
    update: {},
    create: {
      email: "approver@demo.com",
      name: "John Approver",
      password: hashedPassword,
      role: "APPROVER",
    },
  });

  // Create employees
  const employee1 = await prisma.user.upsert({
    where: { email: "employee@demo.com" },
    update: {},
    create: {
      email: "employee@demo.com",
      name: "Jane Employee",
      password: hashedPassword,
      role: "EMPLOYEE",
    },
  });

  const employee2 = await prisma.user.upsert({
    where: { email: "employee2@demo.com" },
    update: {},
    create: {
      email: "employee2@demo.com",
      name: "Bob Worker",
      password: hashedPassword,
      role: "EMPLOYEE",
    },
  });

  // Create some sample attendance records
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  // Sample attendance for employee1 - today (in progress)
  await prisma.attendance.upsert({
    where: {
      userId_date: {
        userId: employee1.id,
        date: new Date(today.toDateString()),
      },
    },
    update: {},
    create: {
      userId: employee1.id,
      date: new Date(today.toDateString()),
      inTime: new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate(),
        9,
        0
      ),
      inLocation: {
        latitude: 22.3072,
        longitude: 73.1812,
        address: "Vadodara, Gujarat, India",
      },
      inPhoto:
        "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/2wBDAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwA/8A",
      status: "VALID",
    },
  });

  // Sample attendance for employee1 - yesterday (complete)
  await prisma.attendance.upsert({
    where: {
      userId_date: {
        userId: employee1.id,
        date: new Date(yesterday.toDateString()),
      },
    },
    update: {},
    create: {
      userId: employee1.id,
      date: new Date(yesterday.toDateString()),
      inTime: new Date(
        yesterday.getFullYear(),
        yesterday.getMonth(),
        yesterday.getDate(),
        9,
        15
      ),
      outTime: new Date(
        yesterday.getFullYear(),
        yesterday.getMonth(),
        yesterday.getDate(),
        18,
        30
      ),
      totalHours: 9.25,
      inLocation: {
        latitude: 22.3072,
        longitude: 73.1812,
        address: "Vadodara, Gujarat, India",
      },
      outLocation: {
        latitude: 22.3072,
        longitude: 73.1812,
        address: "Vadodara, Gujarat, India",
      },
      inPhoto:
        "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/2wBDAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwA/8A",
      outPhoto:
        "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/2wBDAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwA/8A",
      status: "VALID",
    },
  });

  // Sample attendance for employee2 - invalid entry (old in-time without out-time)
  const twoDaysAgo = new Date(today);
  twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);

  await prisma.attendance.upsert({
    where: {
      userId_date: {
        userId: employee2.id,
        date: new Date(twoDaysAgo.toDateString()),
      },
    },
    update: {},
    create: {
      userId: employee2.id,
      date: new Date(twoDaysAgo.toDateString()),
      inTime: new Date(
        twoDaysAgo.getFullYear(),
        twoDaysAgo.getMonth(),
        twoDaysAgo.getDate(),
        9,
        30
      ),
      inLocation: {
        latitude: 22.3072,
        longitude: 73.1812,
        address: "Vadodara, Gujarat, India",
      },
      inPhoto:
        "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/2wBDAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwA/8A",
      status: "INVALID", // This would be marked invalid by the validation process
    },
  });

  console.log("Seed data created successfully!");
  console.log("Demo accounts:");
  console.log("- Approver: approver@demo.com / password123");
  console.log("- Employee 1: employee@demo.com / password123");
  console.log("- Employee 2: employee2@demo.com / password123");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
