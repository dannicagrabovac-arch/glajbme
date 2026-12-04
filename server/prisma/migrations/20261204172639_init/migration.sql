-- CreateEnum
CREATE TYPE "Uloga" AS ENUM ('MARATONAC', 'VOLONTER');

-- CreateTable
CREATE TABLE "korisnici" (
    "id" SERIAL NOT NULL,
    "naziv" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "lozinka" TEXT NOT NULL,
    "uloga" "Uloga" NOT NULL DEFAULT 'MARATONAC',
    "slika" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "korisnici_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dogadjaji" (
    "id" SERIAL NOT NULL,
    "naziv" TEXT NOT NULL,
    "datum" TIMESTAMP(3) NOT NULL,
    "slika" TEXT,
    "ruta" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "dogadjaji_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "korisnici_email_key" ON "korisnici"("email");
