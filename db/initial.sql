--
-- PostgreSQL database dump
--

\restrict Tou7Rn3rteEaxyz8ZoAfbxR5ExAg96H7XTcRpRo1jAMrqiPXgVGPtF7B2pIz9Q5

-- Dumped from database version 18.1
-- Dumped by pg_dump version 18.1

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
-- Name: uuid-ossp; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA public;


--
-- Name: EXTENSION "uuid-ossp"; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION "uuid-ossp" IS 'generate universally unique identifiers (UUIDs)';


--
-- Name: generate_tracking_code(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.generate_tracking_code() RETURNS text
    LANGUAGE plpgsql
    AS $$
DECLARE
    new_code TEXT;
    code_exists BOOLEAN;
BEGIN
    LOOP
        -- 生成16位随机字符串
        new_code := UPPER(substring(md5(random()::text || clock_timestamp()::text) from 1 for 16));

        -- 检查是否已存在
        SELECT EXISTS(SELECT 1 FROM sites WHERE tracking_code = new_code) INTO code_exists;

        -- 如果不存在，退出循环
        IF NOT code_exists THEN
            EXIT;
        END IF;
    END LOOP;

    RETURN new_code;
END;
$$;


--
-- Name: update_updated_at_column(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.update_updated_at_column() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;


SET default_tablespace = '';

--
-- Name: ip_logs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ip_logs (
    id bigint NOT NULL,
    site_id integer NOT NULL,
    ip_address inet NOT NULL,
    user_agent text,
    url_path character varying(500),
    visit_time timestamp without time zone DEFAULT now() NOT NULL,
    country character varying(100),
    city character varying(100),
    latitude numeric(10,7),
    longitude numeric(10,7)
)
PARTITION BY RANGE (visit_time);


--
-- Name: ip_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.ip_logs_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: ip_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.ip_logs_id_seq OWNED BY public.ip_logs.id;


SET default_table_access_method = heap;

--
-- Name: ip_logs_2026_01; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ip_logs_2026_01 (
    id bigint DEFAULT nextval('public.ip_logs_id_seq'::regclass) CONSTRAINT ip_logs_id_not_null NOT NULL,
    site_id integer CONSTRAINT ip_logs_site_id_not_null NOT NULL,
    ip_address inet CONSTRAINT ip_logs_ip_address_not_null NOT NULL,
    user_agent text,
    url_path character varying(500),
    visit_time timestamp without time zone DEFAULT now() CONSTRAINT ip_logs_visit_time_not_null NOT NULL,
    country character varying(100),
    city character varying(100),
    latitude numeric(10,7),
    longitude numeric(10,7)
);


--
-- Name: ip_logs_2026_02; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ip_logs_2026_02 (
    id bigint DEFAULT nextval('public.ip_logs_id_seq'::regclass) CONSTRAINT ip_logs_id_not_null NOT NULL,
    site_id integer CONSTRAINT ip_logs_site_id_not_null NOT NULL,
    ip_address inet CONSTRAINT ip_logs_ip_address_not_null NOT NULL,
    user_agent text,
    url_path character varying(500),
    visit_time timestamp without time zone DEFAULT now() CONSTRAINT ip_logs_visit_time_not_null NOT NULL,
    country character varying(100),
    city character varying(100),
    latitude numeric(10,7),
    longitude numeric(10,7)
);


--
-- Name: ip_logs_2026_03; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ip_logs_2026_03 (
    id bigint DEFAULT nextval('public.ip_logs_id_seq'::regclass) CONSTRAINT ip_logs_id_not_null NOT NULL,
    site_id integer CONSTRAINT ip_logs_site_id_not_null NOT NULL,
    ip_address inet CONSTRAINT ip_logs_ip_address_not_null NOT NULL,
    user_agent text,
    url_path character varying(500),
    visit_time timestamp without time zone DEFAULT now() CONSTRAINT ip_logs_visit_time_not_null NOT NULL,
    country character varying(100),
    city character varying(100),
    latitude numeric(10,7),
    longitude numeric(10,7)
);


--
-- Name: ip_logs_2026_04; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ip_logs_2026_04 (
    id bigint DEFAULT nextval('public.ip_logs_id_seq'::regclass) CONSTRAINT ip_logs_id_not_null NOT NULL,
    site_id integer CONSTRAINT ip_logs_site_id_not_null NOT NULL,
    ip_address inet CONSTRAINT ip_logs_ip_address_not_null NOT NULL,
    user_agent text,
    url_path character varying(500),
    visit_time timestamp without time zone DEFAULT now() CONSTRAINT ip_logs_visit_time_not_null NOT NULL,
    country character varying(100),
    city character varying(100),
    latitude numeric(10,7),
    longitude numeric(10,7)
);


--
-- Name: ip_logs_2026_05; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ip_logs_2026_05 (
    id bigint DEFAULT nextval('public.ip_logs_id_seq'::regclass) CONSTRAINT ip_logs_id_not_null NOT NULL,
    site_id integer CONSTRAINT ip_logs_site_id_not_null NOT NULL,
    ip_address inet CONSTRAINT ip_logs_ip_address_not_null NOT NULL,
    user_agent text,
    url_path character varying(500),
    visit_time timestamp without time zone DEFAULT now() CONSTRAINT ip_logs_visit_time_not_null NOT NULL,
    country character varying(100),
    city character varying(100),
    latitude numeric(10,7),
    longitude numeric(10,7)
);


--
-- Name: ip_logs_2026_06; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ip_logs_2026_06 (
    id bigint DEFAULT nextval('public.ip_logs_id_seq'::regclass) CONSTRAINT ip_logs_id_not_null NOT NULL,
    site_id integer CONSTRAINT ip_logs_site_id_not_null NOT NULL,
    ip_address inet CONSTRAINT ip_logs_ip_address_not_null NOT NULL,
    user_agent text,
    url_path character varying(500),
    visit_time timestamp without time zone DEFAULT now() CONSTRAINT ip_logs_visit_time_not_null NOT NULL,
    country character varying(100),
    city character varying(100),
    latitude numeric(10,7),
    longitude numeric(10,7)
);


--
-- Name: ip_logs_2026_07; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ip_logs_2026_07 (
    id bigint DEFAULT nextval('public.ip_logs_id_seq'::regclass) CONSTRAINT ip_logs_id_not_null NOT NULL,
    site_id integer CONSTRAINT ip_logs_site_id_not_null NOT NULL,
    ip_address inet CONSTRAINT ip_logs_ip_address_not_null NOT NULL,
    user_agent text,
    url_path character varying(500),
    visit_time timestamp without time zone DEFAULT now() CONSTRAINT ip_logs_visit_time_not_null NOT NULL,
    country character varying(100),
    city character varying(100),
    latitude numeric(10,7),
    longitude numeric(10,7)
);


--
-- Name: ip_logs_2026_08; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ip_logs_2026_08 (
    id bigint DEFAULT nextval('public.ip_logs_id_seq'::regclass) CONSTRAINT ip_logs_id_not_null NOT NULL,
    site_id integer CONSTRAINT ip_logs_site_id_not_null NOT NULL,
    ip_address inet CONSTRAINT ip_logs_ip_address_not_null NOT NULL,
    user_agent text,
    url_path character varying(500),
    visit_time timestamp without time zone DEFAULT now() CONSTRAINT ip_logs_visit_time_not_null NOT NULL,
    country character varying(100),
    city character varying(100),
    latitude numeric(10,7),
    longitude numeric(10,7)
);


--
-- Name: ip_logs_2026_09; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ip_logs_2026_09 (
    id bigint DEFAULT nextval('public.ip_logs_id_seq'::regclass) CONSTRAINT ip_logs_id_not_null NOT NULL,
    site_id integer CONSTRAINT ip_logs_site_id_not_null NOT NULL,
    ip_address inet CONSTRAINT ip_logs_ip_address_not_null NOT NULL,
    user_agent text,
    url_path character varying(500),
    visit_time timestamp without time zone DEFAULT now() CONSTRAINT ip_logs_visit_time_not_null NOT NULL,
    country character varying(100),
    city character varying(100),
    latitude numeric(10,7),
    longitude numeric(10,7)
);


--
-- Name: ip_logs_2026_10; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ip_logs_2026_10 (
    id bigint DEFAULT nextval('public.ip_logs_id_seq'::regclass) CONSTRAINT ip_logs_id_not_null NOT NULL,
    site_id integer CONSTRAINT ip_logs_site_id_not_null NOT NULL,
    ip_address inet CONSTRAINT ip_logs_ip_address_not_null NOT NULL,
    user_agent text,
    url_path character varying(500),
    visit_time timestamp without time zone DEFAULT now() CONSTRAINT ip_logs_visit_time_not_null NOT NULL,
    country character varying(100),
    city character varying(100),
    latitude numeric(10,7),
    longitude numeric(10,7)
);


--
-- Name: ip_logs_2026_11; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ip_logs_2026_11 (
    id bigint DEFAULT nextval('public.ip_logs_id_seq'::regclass) CONSTRAINT ip_logs_id_not_null NOT NULL,
    site_id integer CONSTRAINT ip_logs_site_id_not_null NOT NULL,
    ip_address inet CONSTRAINT ip_logs_ip_address_not_null NOT NULL,
    user_agent text,
    url_path character varying(500),
    visit_time timestamp without time zone DEFAULT now() CONSTRAINT ip_logs_visit_time_not_null NOT NULL,
    country character varying(100),
    city character varying(100),
    latitude numeric(10,7),
    longitude numeric(10,7)
);


--
-- Name: ip_logs_2026_12; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ip_logs_2026_12 (
    id bigint DEFAULT nextval('public.ip_logs_id_seq'::regclass) CONSTRAINT ip_logs_id_not_null NOT NULL,
    site_id integer CONSTRAINT ip_logs_site_id_not_null NOT NULL,
    ip_address inet CONSTRAINT ip_logs_ip_address_not_null NOT NULL,
    user_agent text,
    url_path character varying(500),
    visit_time timestamp without time zone DEFAULT now() CONSTRAINT ip_logs_visit_time_not_null NOT NULL,
    country character varying(100),
    city character varying(100),
    latitude numeric(10,7),
    longitude numeric(10,7)
);

ALTER TABLE public.ip_logs
    ADD COLUMN referrer_url text,
    ADD COLUMN entry_url text,
    ADD COLUMN visitor_id character varying(64),
    ADD COLUMN session_id character varying(64),
    ADD COLUMN is_new_visitor boolean DEFAULT false,
    ADD COLUMN browser character varying(100);


--
-- Name: sites; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sites (
    id integer NOT NULL,
    user_id integer NOT NULL,
    name character varying(100) NOT NULL,
    url character varying(500) NOT NULL,
    tracking_code character varying(50) NOT NULL,
    icon_style jsonb DEFAULT '{"size": "medium", "type": "default", "color": "#4F46E5"}'::jsonb,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


--
-- Name: sites_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.sites_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: sites_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.sites_id_seq OWNED BY public.sites.id;


--
-- Name: stats_daily; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.stats_daily (
    id integer NOT NULL,
    site_id integer NOT NULL,
    stat_date date NOT NULL,
    total_visits integer DEFAULT 0 NOT NULL,
    unique_ips integer DEFAULT 0 NOT NULL,
    top_pages jsonb,
    top_countries jsonb,
    created_at timestamp without time zone DEFAULT now()
);


--
-- Name: stats_daily_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.stats_daily_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: stats_daily_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.stats_daily_id_seq OWNED BY public.stats_daily.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id integer NOT NULL,
    username character varying(50) NOT NULL,
    password_hash character varying(255) NOT NULL,
    email character varying(100) NOT NULL,
    role character varying(20) DEFAULT 'user'::character varying NOT NULL,
    status character varying(20) DEFAULT 'pending'::character varying NOT NULL,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: v_site_stats_overview; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public.v_site_stats_overview AS
 SELECT s.id AS site_id,
    s.name AS site_name,
    s.url AS site_url,
    u.username AS owner_username,
    count(DISTINCT il.ip_address) AS total_unique_ips,
    count(il.id) AS total_visits,
    count(DISTINCT
        CASE
            WHEN (il.visit_time >= CURRENT_DATE) THEN il.ip_address
            ELSE NULL::inet
        END) AS today_unique_ips,
    count(
        CASE
            WHEN (il.visit_time >= CURRENT_DATE) THEN il.id
            ELSE NULL::bigint
        END) AS today_visits,
    max(il.visit_time) AS last_visit_time,
    s.created_at AS site_created_at
   FROM ((public.sites s
     LEFT JOIN public.users u ON ((s.user_id = u.id)))
     LEFT JOIN public.ip_logs il ON ((s.id = il.site_id)))
  GROUP BY s.id, s.name, s.url, u.username, s.created_at;


--
-- Name: ip_logs_2026_01; Type: TABLE ATTACH; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ip_logs ATTACH PARTITION public.ip_logs_2026_01 FOR VALUES FROM ('2026-01-01 00:00:00') TO ('2026-02-01 00:00:00');


--
-- Name: ip_logs_2026_02; Type: TABLE ATTACH; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ip_logs ATTACH PARTITION public.ip_logs_2026_02 FOR VALUES FROM ('2026-02-01 00:00:00') TO ('2026-03-01 00:00:00');


--
-- Name: ip_logs_2026_03; Type: TABLE ATTACH; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ip_logs ATTACH PARTITION public.ip_logs_2026_03 FOR VALUES FROM ('2026-03-01 00:00:00') TO ('2026-04-01 00:00:00');


--
-- Name: ip_logs_2026_04; Type: TABLE ATTACH; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ip_logs ATTACH PARTITION public.ip_logs_2026_04 FOR VALUES FROM ('2026-04-01 00:00:00') TO ('2026-05-01 00:00:00');


--
-- Name: ip_logs_2026_05; Type: TABLE ATTACH; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ip_logs ATTACH PARTITION public.ip_logs_2026_05 FOR VALUES FROM ('2026-05-01 00:00:00') TO ('2026-06-01 00:00:00');


--
-- Name: ip_logs_2026_06; Type: TABLE ATTACH; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ip_logs ATTACH PARTITION public.ip_logs_2026_06 FOR VALUES FROM ('2026-06-01 00:00:00') TO ('2026-07-01 00:00:00');


--
-- Name: ip_logs_2026_07; Type: TABLE ATTACH; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ip_logs ATTACH PARTITION public.ip_logs_2026_07 FOR VALUES FROM ('2026-07-01 00:00:00') TO ('2026-08-01 00:00:00');


--
-- Name: ip_logs_2026_08; Type: TABLE ATTACH; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ip_logs ATTACH PARTITION public.ip_logs_2026_08 FOR VALUES FROM ('2026-08-01 00:00:00') TO ('2026-09-01 00:00:00');


--
-- Name: ip_logs_2026_09; Type: TABLE ATTACH; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ip_logs ATTACH PARTITION public.ip_logs_2026_09 FOR VALUES FROM ('2026-09-01 00:00:00') TO ('2026-10-01 00:00:00');


--
-- Name: ip_logs_2026_10; Type: TABLE ATTACH; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ip_logs ATTACH PARTITION public.ip_logs_2026_10 FOR VALUES FROM ('2026-10-01 00:00:00') TO ('2026-11-01 00:00:00');


--
-- Name: ip_logs_2026_11; Type: TABLE ATTACH; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ip_logs ATTACH PARTITION public.ip_logs_2026_11 FOR VALUES FROM ('2026-11-01 00:00:00') TO ('2026-12-01 00:00:00');


--
-- Name: ip_logs_2026_12; Type: TABLE ATTACH; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ip_logs ATTACH PARTITION public.ip_logs_2026_12 FOR VALUES FROM ('2026-12-01 00:00:00') TO ('2027-01-01 00:00:00');


--
-- Name: ip_logs id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ip_logs ALTER COLUMN id SET DEFAULT nextval('public.ip_logs_id_seq'::regclass);


--
-- Name: sites id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sites ALTER COLUMN id SET DEFAULT nextval('public.sites_id_seq'::regclass);


--
-- Name: stats_daily id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stats_daily ALTER COLUMN id SET DEFAULT nextval('public.stats_daily_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Name: ip_logs ip_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ip_logs
    ADD CONSTRAINT ip_logs_pkey PRIMARY KEY (id, visit_time);


--
-- Name: ip_logs_2026_01 ip_logs_2026_01_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ip_logs_2026_01
    ADD CONSTRAINT ip_logs_2026_01_pkey PRIMARY KEY (id, visit_time);


--
-- Name: ip_logs_2026_02 ip_logs_2026_02_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ip_logs_2026_02
    ADD CONSTRAINT ip_logs_2026_02_pkey PRIMARY KEY (id, visit_time);


--
-- Name: ip_logs_2026_03 ip_logs_2026_03_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ip_logs_2026_03
    ADD CONSTRAINT ip_logs_2026_03_pkey PRIMARY KEY (id, visit_time);


--
-- Name: ip_logs_2026_04 ip_logs_2026_04_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ip_logs_2026_04
    ADD CONSTRAINT ip_logs_2026_04_pkey PRIMARY KEY (id, visit_time);


--
-- Name: ip_logs_2026_05 ip_logs_2026_05_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ip_logs_2026_05
    ADD CONSTRAINT ip_logs_2026_05_pkey PRIMARY KEY (id, visit_time);


--
-- Name: ip_logs_2026_06 ip_logs_2026_06_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ip_logs_2026_06
    ADD CONSTRAINT ip_logs_2026_06_pkey PRIMARY KEY (id, visit_time);


--
-- Name: ip_logs_2026_07 ip_logs_2026_07_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ip_logs_2026_07
    ADD CONSTRAINT ip_logs_2026_07_pkey PRIMARY KEY (id, visit_time);


--
-- Name: ip_logs_2026_08 ip_logs_2026_08_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ip_logs_2026_08
    ADD CONSTRAINT ip_logs_2026_08_pkey PRIMARY KEY (id, visit_time);


--
-- Name: ip_logs_2026_09 ip_logs_2026_09_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ip_logs_2026_09
    ADD CONSTRAINT ip_logs_2026_09_pkey PRIMARY KEY (id, visit_time);


--
-- Name: ip_logs_2026_10 ip_logs_2026_10_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ip_logs_2026_10
    ADD CONSTRAINT ip_logs_2026_10_pkey PRIMARY KEY (id, visit_time);


--
-- Name: ip_logs_2026_11 ip_logs_2026_11_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ip_logs_2026_11
    ADD CONSTRAINT ip_logs_2026_11_pkey PRIMARY KEY (id, visit_time);


--
-- Name: ip_logs_2026_12 ip_logs_2026_12_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ip_logs_2026_12
    ADD CONSTRAINT ip_logs_2026_12_pkey PRIMARY KEY (id, visit_time);


--
-- Name: sites sites_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sites
    ADD CONSTRAINT sites_pkey PRIMARY KEY (id);


--
-- Name: sites sites_tracking_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sites
    ADD CONSTRAINT sites_tracking_code_key UNIQUE (tracking_code);


--
-- Name: stats_daily stats_daily_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stats_daily
    ADD CONSTRAINT stats_daily_pkey PRIMARY KEY (id);


--
-- Name: stats_daily stats_daily_site_id_stat_date_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stats_daily
    ADD CONSTRAINT stats_daily_site_id_stat_date_key UNIQUE (site_id, stat_date);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: users users_username_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_username_key UNIQUE (username);


--
-- Name: idx_ip_logs_ip; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_ip_logs_ip ON ONLY public.ip_logs USING btree (ip_address);


--
-- Name: idx_ip_logs_site_ip; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_ip_logs_site_ip ON ONLY public.ip_logs USING btree (site_id, ip_address);


--
-- Name: idx_ip_logs_site_time; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_ip_logs_site_time ON ONLY public.ip_logs USING btree (site_id, visit_time DESC);


--
-- Name: idx_sites_tracking_code; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_sites_tracking_code ON public.sites USING btree (tracking_code);


--
-- Name: idx_sites_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_sites_user_id ON public.sites USING btree (user_id);


--
-- Name: idx_stats_daily_site_date; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_stats_daily_site_date ON public.stats_daily USING btree (site_id, stat_date DESC);


--
-- Name: idx_users_email; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_users_email ON public.users USING btree (email);


--
-- Name: idx_users_role; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_users_role ON public.users USING btree (role);


--
-- Name: idx_users_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_users_status ON public.users USING btree (status);


--
-- Name: ip_logs_2026_01_ip_address_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ip_logs_2026_01_ip_address_idx ON public.ip_logs_2026_01 USING btree (ip_address);


--
-- Name: ip_logs_2026_01_site_id_ip_address_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ip_logs_2026_01_site_id_ip_address_idx ON public.ip_logs_2026_01 USING btree (site_id, ip_address);


--
-- Name: ip_logs_2026_01_site_id_visit_time_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ip_logs_2026_01_site_id_visit_time_idx ON public.ip_logs_2026_01 USING btree (site_id, visit_time DESC);


--
-- Name: ip_logs_2026_02_ip_address_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ip_logs_2026_02_ip_address_idx ON public.ip_logs_2026_02 USING btree (ip_address);


--
-- Name: ip_logs_2026_02_site_id_ip_address_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ip_logs_2026_02_site_id_ip_address_idx ON public.ip_logs_2026_02 USING btree (site_id, ip_address);


--
-- Name: ip_logs_2026_02_site_id_visit_time_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ip_logs_2026_02_site_id_visit_time_idx ON public.ip_logs_2026_02 USING btree (site_id, visit_time DESC);


--
-- Name: ip_logs_2026_03_ip_address_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ip_logs_2026_03_ip_address_idx ON public.ip_logs_2026_03 USING btree (ip_address);


--
-- Name: ip_logs_2026_03_site_id_ip_address_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ip_logs_2026_03_site_id_ip_address_idx ON public.ip_logs_2026_03 USING btree (site_id, ip_address);


--
-- Name: ip_logs_2026_03_site_id_visit_time_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ip_logs_2026_03_site_id_visit_time_idx ON public.ip_logs_2026_03 USING btree (site_id, visit_time DESC);


--
-- Name: ip_logs_2026_04_ip_address_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ip_logs_2026_04_ip_address_idx ON public.ip_logs_2026_04 USING btree (ip_address);


--
-- Name: ip_logs_2026_04_site_id_ip_address_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ip_logs_2026_04_site_id_ip_address_idx ON public.ip_logs_2026_04 USING btree (site_id, ip_address);


--
-- Name: ip_logs_2026_04_site_id_visit_time_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ip_logs_2026_04_site_id_visit_time_idx ON public.ip_logs_2026_04 USING btree (site_id, visit_time DESC);


--
-- Name: ip_logs_2026_05_ip_address_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ip_logs_2026_05_ip_address_idx ON public.ip_logs_2026_05 USING btree (ip_address);


--
-- Name: ip_logs_2026_05_site_id_ip_address_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ip_logs_2026_05_site_id_ip_address_idx ON public.ip_logs_2026_05 USING btree (site_id, ip_address);


--
-- Name: ip_logs_2026_05_site_id_visit_time_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ip_logs_2026_05_site_id_visit_time_idx ON public.ip_logs_2026_05 USING btree (site_id, visit_time DESC);


--
-- Name: ip_logs_2026_06_ip_address_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ip_logs_2026_06_ip_address_idx ON public.ip_logs_2026_06 USING btree (ip_address);


--
-- Name: ip_logs_2026_06_site_id_ip_address_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ip_logs_2026_06_site_id_ip_address_idx ON public.ip_logs_2026_06 USING btree (site_id, ip_address);


--
-- Name: ip_logs_2026_06_site_id_visit_time_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ip_logs_2026_06_site_id_visit_time_idx ON public.ip_logs_2026_06 USING btree (site_id, visit_time DESC);


--
-- Name: ip_logs_2026_07_ip_address_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ip_logs_2026_07_ip_address_idx ON public.ip_logs_2026_07 USING btree (ip_address);


--
-- Name: ip_logs_2026_07_site_id_ip_address_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ip_logs_2026_07_site_id_ip_address_idx ON public.ip_logs_2026_07 USING btree (site_id, ip_address);


--
-- Name: ip_logs_2026_07_site_id_visit_time_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ip_logs_2026_07_site_id_visit_time_idx ON public.ip_logs_2026_07 USING btree (site_id, visit_time DESC);


--
-- Name: ip_logs_2026_08_ip_address_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ip_logs_2026_08_ip_address_idx ON public.ip_logs_2026_08 USING btree (ip_address);


--
-- Name: ip_logs_2026_08_site_id_ip_address_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ip_logs_2026_08_site_id_ip_address_idx ON public.ip_logs_2026_08 USING btree (site_id, ip_address);


--
-- Name: ip_logs_2026_08_site_id_visit_time_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ip_logs_2026_08_site_id_visit_time_idx ON public.ip_logs_2026_08 USING btree (site_id, visit_time DESC);


--
-- Name: ip_logs_2026_09_ip_address_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ip_logs_2026_09_ip_address_idx ON public.ip_logs_2026_09 USING btree (ip_address);


--
-- Name: ip_logs_2026_09_site_id_ip_address_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ip_logs_2026_09_site_id_ip_address_idx ON public.ip_logs_2026_09 USING btree (site_id, ip_address);


--
-- Name: ip_logs_2026_09_site_id_visit_time_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ip_logs_2026_09_site_id_visit_time_idx ON public.ip_logs_2026_09 USING btree (site_id, visit_time DESC);


--
-- Name: ip_logs_2026_10_ip_address_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ip_logs_2026_10_ip_address_idx ON public.ip_logs_2026_10 USING btree (ip_address);


--
-- Name: ip_logs_2026_10_site_id_ip_address_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ip_logs_2026_10_site_id_ip_address_idx ON public.ip_logs_2026_10 USING btree (site_id, ip_address);


--
-- Name: ip_logs_2026_10_site_id_visit_time_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ip_logs_2026_10_site_id_visit_time_idx ON public.ip_logs_2026_10 USING btree (site_id, visit_time DESC);


--
-- Name: ip_logs_2026_11_ip_address_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ip_logs_2026_11_ip_address_idx ON public.ip_logs_2026_11 USING btree (ip_address);


--
-- Name: ip_logs_2026_11_site_id_ip_address_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ip_logs_2026_11_site_id_ip_address_idx ON public.ip_logs_2026_11 USING btree (site_id, ip_address);


--
-- Name: ip_logs_2026_11_site_id_visit_time_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ip_logs_2026_11_site_id_visit_time_idx ON public.ip_logs_2026_11 USING btree (site_id, visit_time DESC);


--
-- Name: ip_logs_2026_12_ip_address_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ip_logs_2026_12_ip_address_idx ON public.ip_logs_2026_12 USING btree (ip_address);


--
-- Name: ip_logs_2026_12_site_id_ip_address_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ip_logs_2026_12_site_id_ip_address_idx ON public.ip_logs_2026_12 USING btree (site_id, ip_address);


--
-- Name: ip_logs_2026_12_site_id_visit_time_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ip_logs_2026_12_site_id_visit_time_idx ON public.ip_logs_2026_12 USING btree (site_id, visit_time DESC);


--
-- Name: ip_logs_2026_01_ip_address_idx; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.idx_ip_logs_ip ATTACH PARTITION public.ip_logs_2026_01_ip_address_idx;


--
-- Name: ip_logs_2026_01_pkey; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.ip_logs_pkey ATTACH PARTITION public.ip_logs_2026_01_pkey;


--
-- Name: ip_logs_2026_01_site_id_ip_address_idx; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.idx_ip_logs_site_ip ATTACH PARTITION public.ip_logs_2026_01_site_id_ip_address_idx;


--
-- Name: ip_logs_2026_01_site_id_visit_time_idx; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.idx_ip_logs_site_time ATTACH PARTITION public.ip_logs_2026_01_site_id_visit_time_idx;


--
-- Name: ip_logs_2026_02_ip_address_idx; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.idx_ip_logs_ip ATTACH PARTITION public.ip_logs_2026_02_ip_address_idx;


--
-- Name: ip_logs_2026_02_pkey; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.ip_logs_pkey ATTACH PARTITION public.ip_logs_2026_02_pkey;


--
-- Name: ip_logs_2026_02_site_id_ip_address_idx; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.idx_ip_logs_site_ip ATTACH PARTITION public.ip_logs_2026_02_site_id_ip_address_idx;


--
-- Name: ip_logs_2026_02_site_id_visit_time_idx; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.idx_ip_logs_site_time ATTACH PARTITION public.ip_logs_2026_02_site_id_visit_time_idx;


--
-- Name: ip_logs_2026_03_ip_address_idx; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.idx_ip_logs_ip ATTACH PARTITION public.ip_logs_2026_03_ip_address_idx;


--
-- Name: ip_logs_2026_03_pkey; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.ip_logs_pkey ATTACH PARTITION public.ip_logs_2026_03_pkey;


--
-- Name: ip_logs_2026_03_site_id_ip_address_idx; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.idx_ip_logs_site_ip ATTACH PARTITION public.ip_logs_2026_03_site_id_ip_address_idx;


--
-- Name: ip_logs_2026_03_site_id_visit_time_idx; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.idx_ip_logs_site_time ATTACH PARTITION public.ip_logs_2026_03_site_id_visit_time_idx;


--
-- Name: ip_logs_2026_04_ip_address_idx; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.idx_ip_logs_ip ATTACH PARTITION public.ip_logs_2026_04_ip_address_idx;


--
-- Name: ip_logs_2026_04_pkey; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.ip_logs_pkey ATTACH PARTITION public.ip_logs_2026_04_pkey;


--
-- Name: ip_logs_2026_04_site_id_ip_address_idx; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.idx_ip_logs_site_ip ATTACH PARTITION public.ip_logs_2026_04_site_id_ip_address_idx;


--
-- Name: ip_logs_2026_04_site_id_visit_time_idx; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.idx_ip_logs_site_time ATTACH PARTITION public.ip_logs_2026_04_site_id_visit_time_idx;


--
-- Name: ip_logs_2026_05_ip_address_idx; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.idx_ip_logs_ip ATTACH PARTITION public.ip_logs_2026_05_ip_address_idx;


--
-- Name: ip_logs_2026_05_pkey; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.ip_logs_pkey ATTACH PARTITION public.ip_logs_2026_05_pkey;


--
-- Name: ip_logs_2026_05_site_id_ip_address_idx; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.idx_ip_logs_site_ip ATTACH PARTITION public.ip_logs_2026_05_site_id_ip_address_idx;


--
-- Name: ip_logs_2026_05_site_id_visit_time_idx; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.idx_ip_logs_site_time ATTACH PARTITION public.ip_logs_2026_05_site_id_visit_time_idx;


--
-- Name: ip_logs_2026_06_ip_address_idx; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.idx_ip_logs_ip ATTACH PARTITION public.ip_logs_2026_06_ip_address_idx;


--
-- Name: ip_logs_2026_06_pkey; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.ip_logs_pkey ATTACH PARTITION public.ip_logs_2026_06_pkey;


--
-- Name: ip_logs_2026_06_site_id_ip_address_idx; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.idx_ip_logs_site_ip ATTACH PARTITION public.ip_logs_2026_06_site_id_ip_address_idx;


--
-- Name: ip_logs_2026_06_site_id_visit_time_idx; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.idx_ip_logs_site_time ATTACH PARTITION public.ip_logs_2026_06_site_id_visit_time_idx;


--
-- Name: ip_logs_2026_07_ip_address_idx; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.idx_ip_logs_ip ATTACH PARTITION public.ip_logs_2026_07_ip_address_idx;


--
-- Name: ip_logs_2026_07_pkey; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.ip_logs_pkey ATTACH PARTITION public.ip_logs_2026_07_pkey;


--
-- Name: ip_logs_2026_07_site_id_ip_address_idx; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.idx_ip_logs_site_ip ATTACH PARTITION public.ip_logs_2026_07_site_id_ip_address_idx;


--
-- Name: ip_logs_2026_07_site_id_visit_time_idx; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.idx_ip_logs_site_time ATTACH PARTITION public.ip_logs_2026_07_site_id_visit_time_idx;


--
-- Name: ip_logs_2026_08_ip_address_idx; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.idx_ip_logs_ip ATTACH PARTITION public.ip_logs_2026_08_ip_address_idx;


--
-- Name: ip_logs_2026_08_pkey; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.ip_logs_pkey ATTACH PARTITION public.ip_logs_2026_08_pkey;


--
-- Name: ip_logs_2026_08_site_id_ip_address_idx; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.idx_ip_logs_site_ip ATTACH PARTITION public.ip_logs_2026_08_site_id_ip_address_idx;


--
-- Name: ip_logs_2026_08_site_id_visit_time_idx; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.idx_ip_logs_site_time ATTACH PARTITION public.ip_logs_2026_08_site_id_visit_time_idx;


--
-- Name: ip_logs_2026_09_ip_address_idx; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.idx_ip_logs_ip ATTACH PARTITION public.ip_logs_2026_09_ip_address_idx;


--
-- Name: ip_logs_2026_09_pkey; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.ip_logs_pkey ATTACH PARTITION public.ip_logs_2026_09_pkey;


--
-- Name: ip_logs_2026_09_site_id_ip_address_idx; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.idx_ip_logs_site_ip ATTACH PARTITION public.ip_logs_2026_09_site_id_ip_address_idx;


--
-- Name: ip_logs_2026_09_site_id_visit_time_idx; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.idx_ip_logs_site_time ATTACH PARTITION public.ip_logs_2026_09_site_id_visit_time_idx;


--
-- Name: ip_logs_2026_10_ip_address_idx; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.idx_ip_logs_ip ATTACH PARTITION public.ip_logs_2026_10_ip_address_idx;


--
-- Name: ip_logs_2026_10_pkey; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.ip_logs_pkey ATTACH PARTITION public.ip_logs_2026_10_pkey;


--
-- Name: ip_logs_2026_10_site_id_ip_address_idx; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.idx_ip_logs_site_ip ATTACH PARTITION public.ip_logs_2026_10_site_id_ip_address_idx;


--
-- Name: ip_logs_2026_10_site_id_visit_time_idx; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.idx_ip_logs_site_time ATTACH PARTITION public.ip_logs_2026_10_site_id_visit_time_idx;


--
-- Name: ip_logs_2026_11_ip_address_idx; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.idx_ip_logs_ip ATTACH PARTITION public.ip_logs_2026_11_ip_address_idx;


--
-- Name: ip_logs_2026_11_pkey; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.ip_logs_pkey ATTACH PARTITION public.ip_logs_2026_11_pkey;


--
-- Name: ip_logs_2026_11_site_id_ip_address_idx; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.idx_ip_logs_site_ip ATTACH PARTITION public.ip_logs_2026_11_site_id_ip_address_idx;


--
-- Name: ip_logs_2026_11_site_id_visit_time_idx; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.idx_ip_logs_site_time ATTACH PARTITION public.ip_logs_2026_11_site_id_visit_time_idx;


--
-- Name: ip_logs_2026_12_ip_address_idx; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.idx_ip_logs_ip ATTACH PARTITION public.ip_logs_2026_12_ip_address_idx;


--
-- Name: ip_logs_2026_12_pkey; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.ip_logs_pkey ATTACH PARTITION public.ip_logs_2026_12_pkey;


--
-- Name: ip_logs_2026_12_site_id_ip_address_idx; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.idx_ip_logs_site_ip ATTACH PARTITION public.ip_logs_2026_12_site_id_ip_address_idx;


--
-- Name: ip_logs_2026_12_site_id_visit_time_idx; Type: INDEX ATTACH; Schema: public; Owner: -
--

ALTER INDEX public.idx_ip_logs_site_time ATTACH PARTITION public.ip_logs_2026_12_site_id_visit_time_idx;


--
-- Name: sites sites_updated_at_trigger; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER sites_updated_at_trigger BEFORE UPDATE ON public.sites FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: users users_updated_at_trigger; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER users_updated_at_trigger BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: ip_logs ip_logs_site_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE public.ip_logs
    ADD CONSTRAINT ip_logs_site_id_fkey FOREIGN KEY (site_id) REFERENCES public.sites(id) ON DELETE CASCADE;


--
-- Name: sites sites_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sites
    ADD CONSTRAINT sites_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: stats_daily stats_daily_site_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stats_daily
    ADD CONSTRAINT stats_daily_site_id_fkey FOREIGN KEY (site_id) REFERENCES public.sites(id) ON DELETE CASCADE;

--
-- Default admin user
--

INSERT INTO public.users (username, password_hash, email, role, status)
VALUES ('admin', '$2b$10$gnjzJU7ieMvPiBWLAjnvIee9Pt4BLkfVbowYHSdnpuHGKC3Vzk3ha', 'admin@example.com', 'admin', 'active')
ON CONFLICT (username) DO NOTHING;


--
-- PostgreSQL database dump complete
--

\unrestrict Tou7Rn3rteEaxyz8ZoAfbxR5ExAg96H7XTcRpRo1jAMrqiPXgVGPtF7B2pIz9Q5

