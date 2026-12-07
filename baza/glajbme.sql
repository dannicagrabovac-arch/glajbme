--
-- PostgreSQL database dump
--

\restrict Eq9eeXzXUUPPeQoObdMSHecyeYoBnOk9pNStJ3zgfThUml6IlOTgMUZvc1ymPFR

-- Dumped from database version 19.0 (Debian 19.0-2.pgdg13+1)
-- Dumped by pg_dump version 19.0 (Debian 19.0-2.pgdg13+1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: StatusZahteva; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."StatusZahteva" AS ENUM (
    'NOV',
    'POSLATO',
    'OTKAZAN'
);


--
-- Name: Uloga; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."Uloga" AS ENUM (
    'MARATONAC',
    'VOLONTER'
);


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: _prisma_migrations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public._prisma_migrations (
    id character varying(36) NOT NULL,
    checksum character varying(64) NOT NULL,
    finished_at timestamp with time zone,
    migration_name character varying(255) NOT NULL,
    logs text,
    rolled_back_at timestamp with time zone,
    started_at timestamp with time zone DEFAULT now() NOT NULL,
    applied_steps_count integer DEFAULT 0 NOT NULL
);


--
-- Name: dogadjaji; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.dogadjaji (
    id integer NOT NULL,
    naziv text NOT NULL,
    datum timestamp(3) without time zone NOT NULL,
    slika text,
    ruta jsonb NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


--
-- Name: dogadjaji_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.dogadjaji_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: dogadjaji_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.dogadjaji_id_seq OWNED BY public.dogadjaji.id;


--
-- Name: korisnici; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.korisnici (
    id integer NOT NULL,
    naziv text NOT NULL,
    email text NOT NULL,
    lozinka text NOT NULL,
    uloga public."Uloga" DEFAULT 'MARATONAC'::public."Uloga" NOT NULL,
    slika text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    telefon text
);


--
-- Name: korisnici_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.korisnici_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: korisnici_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.korisnici_id_seq OWNED BY public.korisnici.id;


--
-- Name: poruke; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.poruke (
    id integer NOT NULL,
    "zahtevId" integer NOT NULL,
    "autorId" integer NOT NULL,
    tekst text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: poruke_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.poruke_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: poruke_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.poruke_id_seq OWNED BY public.poruke.id;


--
-- Name: zahtevi_za_pomoc; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.zahtevi_za_pomoc (
    id integer NOT NULL,
    "korisnikId" integer NOT NULL,
    "dogadjajId" integer NOT NULL,
    lat double precision NOT NULL,
    lng double precision NOT NULL,
    kilometar double precision,
    status public."StatusZahteva" DEFAULT 'NOV'::public."StatusZahteva" NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


--
-- Name: zahtevi_za_pomoc_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.zahtevi_za_pomoc_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: zahtevi_za_pomoc_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.zahtevi_za_pomoc_id_seq OWNED BY public.zahtevi_za_pomoc.id;


--
-- Name: dogadjaji id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.dogadjaji ALTER COLUMN id SET DEFAULT nextval('public.dogadjaji_id_seq'::regclass);


--
-- Name: korisnici id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.korisnici ALTER COLUMN id SET DEFAULT nextval('public.korisnici_id_seq'::regclass);


--
-- Name: poruke id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.poruke ALTER COLUMN id SET DEFAULT nextval('public.poruke_id_seq'::regclass);


--
-- Name: zahtevi_za_pomoc id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.zahtevi_za_pomoc ALTER COLUMN id SET DEFAULT nextval('public.zahtevi_za_pomoc_id_seq'::regclass);


--
-- Data for Name: _prisma_migrations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public._prisma_migrations (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count) FROM stdin;
883c0081-d583-4c9b-9754-522b4e62be37	8d004341f9660032b0b5bb6d867dc2d9bb3e740335c2115fe8325ec35834ff02	2026-12-04 17:26:39.482112+00	20261204172639_init	\N	\N	2026-12-04 17:26:39.393823+00	1
f52e6790-fa87-41dd-b5a8-04d65d1e2959	e0e345068155cf591aa1e8a5f01bdc8e8894da6174e808fb7dc31503bbf2bcba	2026-12-04 18:47:53.160023+00	20261204184753_zahtevi_i_telefon	\N	\N	2026-12-04 18:47:53.117562+00	1
\.


--
-- Data for Name: dogadjaji; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.dogadjaji (id, naziv, datum, slika, ruta, "createdAt", "updatedAt") FROM stdin;
1	Beogradski maraton 2027	2027-07-21 10:00:00	\N	[{"lat": 44.809927, "lng": 20.466603}, {"lat": 44.806801, "lng": 20.471609}, {"lat": 44.802255, "lng": 20.466002}, {"lat": 44.806872, "lng": 20.457993}, {"lat": 44.808861, "lng": 20.458693}, {"lat": 44.814828, "lng": 20.452786}, {"lat": 44.814149, "lng": 20.438968}, {"lat": 44.817417, "lng": 20.437366}, {"lat": 44.825228, "lng": 20.420111}, {"lat": 44.834342, "lng": 20.418378}, {"lat": 44.845723, "lng": 20.409376}, {"lat": 44.841785, "lng": 20.405492}, {"lat": 44.829775, "lng": 20.400287}, {"lat": 44.829244, "lng": 20.401523}, {"lat": 44.830475, "lng": 20.411181}, {"lat": 44.824155, "lng": 20.413128}, {"lat": 44.814735, "lng": 20.404828}, {"lat": 44.818696, "lng": 20.396075}, {"lat": 44.815859, "lng": 20.394944}, {"lat": 44.812808, "lng": 20.391095}, {"lat": 44.811416, "lng": 20.385587}, {"lat": 44.803691, "lng": 20.3667}, {"lat": 44.797855, "lng": 20.371454}, {"lat": 44.80027, "lng": 20.376449}, {"lat": 44.802465, "lng": 20.374638}, {"lat": 44.806796, "lng": 20.385489}, {"lat": 44.803209, "lng": 20.388582}, {"lat": 44.804442, "lng": 20.399445}, {"lat": 44.807868, "lng": 20.39937}, {"lat": 44.809902, "lng": 20.400275}, {"lat": 44.807814, "lng": 20.404199}, {"lat": 44.806369, "lng": 20.403595}, {"lat": 44.80412, "lng": 20.403897}, {"lat": 44.803371, "lng": 20.422912}, {"lat": 44.803478, "lng": 20.427446}, {"lat": 44.805191, "lng": 20.426239}, {"lat": 44.814184, "lng": 20.434388}, {"lat": 44.815061, "lng": 20.452953}, {"lat": 44.813944, "lng": 20.457981}, {"lat": 44.807661, "lng": 20.462341}, {"lat": 44.808338, "lng": 20.463907}, {"lat": 44.812978, "lng": 20.460978}]	2026-12-07 20:12:47.957	2026-12-07 20:12:47.957
\.


--
-- Data for Name: korisnici; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.korisnici (id, naziv, email, lozinka, uloga, slika, "createdAt", "updatedAt", telefon) FROM stdin;
1	Trkač	trkac@gmail.com	$2b$10$sfa.Oi1tVbYMgF9bF1XdJubXov7kjwbTbPoqIyOaleb3Zm0L6kB3C	MARATONAC	\N	2026-12-07 19:58:40.057	2026-12-07 19:58:40.057	+3817646494949
2	Volonter	volonter@gmail.com	$2b$10$m0VhdU6ijG5a3xL2mEtfKuqRIZXbO7G.ocU7v2729L2p/r54RkuPi	VOLONTER	\N	2026-12-07 19:59:09.57	2026-12-07 19:59:09.57	421421421421
\.


--
-- Data for Name: poruke; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.poruke (id, "zahtevId", "autorId", tekst, "createdAt") FROM stdin;
\.


--
-- Data for Name: zahtevi_za_pomoc; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.zahtevi_za_pomoc (id, "korisnikId", "dogadjajId", lat, lng, kilometar, status, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Name: dogadjaji_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.dogadjaji_id_seq', 1, true);


--
-- Name: korisnici_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.korisnici_id_seq', 2, true);


--
-- Name: poruke_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.poruke_id_seq', 1, false);


--
-- Name: zahtevi_za_pomoc_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.zahtevi_za_pomoc_id_seq', 1, false);


--
-- Name: _prisma_migrations _prisma_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._prisma_migrations
    ADD CONSTRAINT _prisma_migrations_pkey PRIMARY KEY (id);


--
-- Name: dogadjaji dogadjaji_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.dogadjaji
    ADD CONSTRAINT dogadjaji_pkey PRIMARY KEY (id);


--
-- Name: korisnici korisnici_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.korisnici
    ADD CONSTRAINT korisnici_pkey PRIMARY KEY (id);


--
-- Name: poruke poruke_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.poruke
    ADD CONSTRAINT poruke_pkey PRIMARY KEY (id);


--
-- Name: zahtevi_za_pomoc zahtevi_za_pomoc_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.zahtevi_za_pomoc
    ADD CONSTRAINT zahtevi_za_pomoc_pkey PRIMARY KEY (id);


--
-- Name: korisnici_email_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX korisnici_email_key ON public.korisnici USING btree (email);


--
-- Name: zahtevi_za_pomoc_dogadjajId_status_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "zahtevi_za_pomoc_dogadjajId_status_idx" ON public.zahtevi_za_pomoc USING btree ("dogadjajId", status);


--
-- Name: poruke poruke_autorId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.poruke
    ADD CONSTRAINT "poruke_autorId_fkey" FOREIGN KEY ("autorId") REFERENCES public.korisnici(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: poruke poruke_zahtevId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.poruke
    ADD CONSTRAINT "poruke_zahtevId_fkey" FOREIGN KEY ("zahtevId") REFERENCES public.zahtevi_za_pomoc(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: zahtevi_za_pomoc zahtevi_za_pomoc_dogadjajId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.zahtevi_za_pomoc
    ADD CONSTRAINT "zahtevi_za_pomoc_dogadjajId_fkey" FOREIGN KEY ("dogadjajId") REFERENCES public.dogadjaji(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: zahtevi_za_pomoc zahtevi_za_pomoc_korisnikId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.zahtevi_za_pomoc
    ADD CONSTRAINT "zahtevi_za_pomoc_korisnikId_fkey" FOREIGN KEY ("korisnikId") REFERENCES public.korisnici(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict Eq9eeXzXUUPPeQoObdMSHecyeYoBnOk9pNStJ3zgfThUml6IlOTgMUZvc1ymPFR

