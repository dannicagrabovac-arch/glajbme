-- CreateEnum
CREATE TYPE "StatusZahteva" AS ENUM ('NOV', 'POSLATO', 'OTKAZAN');

-- AlterTable
ALTER TABLE "korisnici" ADD COLUMN     "telefon" TEXT;

-- CreateTable
CREATE TABLE "zahtevi_za_pomoc" (
    "id" SERIAL NOT NULL,
    "korisnikId" INTEGER NOT NULL,
    "dogadjajId" INTEGER NOT NULL,
    "lat" DOUBLE PRECISION NOT NULL,
    "lng" DOUBLE PRECISION NOT NULL,
    "kilometar" DOUBLE PRECISION,
    "status" "StatusZahteva" NOT NULL DEFAULT 'NOV',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "zahtevi_za_pomoc_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "poruke" (
    "id" SERIAL NOT NULL,
    "zahtevId" INTEGER NOT NULL,
    "autorId" INTEGER NOT NULL,
    "tekst" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "poruke_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "zahtevi_za_pomoc_dogadjajId_status_idx" ON "zahtevi_za_pomoc"("dogadjajId", "status");

-- AddForeignKey
ALTER TABLE "zahtevi_za_pomoc" ADD CONSTRAINT "zahtevi_za_pomoc_korisnikId_fkey" FOREIGN KEY ("korisnikId") REFERENCES "korisnici"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "zahtevi_za_pomoc" ADD CONSTRAINT "zahtevi_za_pomoc_dogadjajId_fkey" FOREIGN KEY ("dogadjajId") REFERENCES "dogadjaji"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "poruke" ADD CONSTRAINT "poruke_zahtevId_fkey" FOREIGN KEY ("zahtevId") REFERENCES "zahtevi_za_pomoc"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "poruke" ADD CONSTRAINT "poruke_autorId_fkey" FOREIGN KEY ("autorId") REFERENCES "korisnici"("id") ON DELETE CASCADE ON UPDATE CASCADE;
