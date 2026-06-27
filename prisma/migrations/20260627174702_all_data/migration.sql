/*
  Warnings:

  - You are about to drop the `employees` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "FacultyType" AS ENUM ('PERMANENT', 'CONTRACT', 'PART_TIME', 'GUEST', 'INTERN');

-- CreateEnum
CREATE TYPE "FacultyStatus" AS ENUM ('ACTIVE', 'ON_LEAVE', 'TERMINATED', 'RETIRED', 'RESIGNED');

-- DropForeignKey
ALTER TABLE "employees" DROP CONSTRAINT "employees_institutionId_fkey";

-- DropForeignKey
ALTER TABLE "employees" DROP CONSTRAINT "employees_userId_fkey";

-- DropTable
DROP TABLE "employees";

-- DropEnum
DROP TYPE "EmployeeStatus";

-- DropEnum
DROP TYPE "EmploymentType";

-- CreateTable
CREATE TABLE "faculties" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "institutionId" TEXT NOT NULL,
    "facultyId" TEXT NOT NULL,
    "joiningDate" TIMESTAMP(3) NOT NULL,
    "facultyType" "FacultyType" NOT NULL,
    "department" TEXT,
    "qualification" TEXT,
    "specialization" TEXT,
    "experienceYears" INTEGER,
    "basicSalary" DECIMAL(12,2),
    "bankName" TEXT,
    "bankAccount" TEXT,
    "bankBranch" TEXT,
    "panNumber" TEXT,
    "status" "FacultyStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "faculties_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "faculties_userId_key" ON "faculties"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "faculties_facultyId_institutionId_key" ON "faculties"("facultyId", "institutionId");

-- AddForeignKey
ALTER TABLE "faculties" ADD CONSTRAINT "faculties_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "faculties" ADD CONSTRAINT "faculties_institutionId_fkey" FOREIGN KEY ("institutionId") REFERENCES "institutions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
