--
-- PostgreSQL database dump
--


-- Dumped from database version 16.16 (Homebrew)
-- Dumped by pg_dump version 16.16 (Homebrew)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: admissions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.admissions (
    id integer NOT NULL,
    school_id integer NOT NULL,
    child text NOT NULL,
    gender text,
    dob date,
    class_id integer NOT NULL,
    guardian text NOT NULL,
    mobile text,
    stage text DEFAULT 'Enquiry'::text NOT NULL,
    student_id integer,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    extra jsonb DEFAULT '{}'::jsonb NOT NULL
);


--
-- Name: admissions_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.admissions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: admissions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.admissions_id_seq OWNED BY public.admissions.id;


--
-- Name: attendance; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.attendance (
    student_id integer NOT NULL,
    day date NOT NULL,
    status text NOT NULL,
    school_id integer NOT NULL,
    CONSTRAINT attendance_status_check CHECK ((status = ANY (ARRAY['P'::text, 'A'::text])))
);


--
-- Name: bio_devices; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.bio_devices (
    id integer NOT NULL,
    school_id integer NOT NULL,
    name text NOT NULL,
    api_key text DEFAULT md5((((random())::text || (clock_timestamp())::text) || (random())::text)) NOT NULL,
    last_seen timestamp with time zone
);


--
-- Name: bio_devices_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.bio_devices_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: bio_devices_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.bio_devices_id_seq OWNED BY public.bio_devices.id;


--
-- Name: bio_punches; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.bio_punches (
    id bigint NOT NULL,
    school_id integer NOT NULL,
    device_id integer,
    person text NOT NULL,
    kind text NOT NULL,
    at timestamp with time zone DEFAULT now() NOT NULL,
    result text NOT NULL
);


--
-- Name: bio_punches_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.bio_punches_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: bio_punches_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.bio_punches_id_seq OWNED BY public.bio_punches.id;


--
-- Name: canteen_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.canteen_items (
    id integer NOT NULL,
    school_id integer NOT NULL,
    name text NOT NULL,
    price integer NOT NULL,
    available boolean DEFAULT true NOT NULL,
    CONSTRAINT canteen_items_price_check CHECK ((price >= 0))
);


--
-- Name: canteen_items_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.canteen_items_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: canteen_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.canteen_items_id_seq OWNED BY public.canteen_items.id;


--
-- Name: canteen_ledger; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.canteen_ledger (
    id integer NOT NULL,
    school_id integer NOT NULL,
    student_id integer NOT NULL,
    kind text NOT NULL,
    amount integer NOT NULL,
    balance_after integer NOT NULL,
    note text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT canteen_ledger_kind_check CHECK ((kind = ANY (ARRAY['topup'::text, 'purchase'::text])))
);


--
-- Name: canteen_ledger_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.canteen_ledger_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: canteen_ledger_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.canteen_ledger_id_seq OWNED BY public.canteen_ledger.id;


--
-- Name: canteen_wallets; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.canteen_wallets (
    student_id integer NOT NULL,
    school_id integer NOT NULL,
    balance integer DEFAULT 0 NOT NULL,
    CONSTRAINT canteen_wallets_balance_check CHECK ((balance >= 0))
);


--
-- Name: certificates; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.certificates (
    id integer NOT NULL,
    school_id integer NOT NULL,
    no text NOT NULL,
    student_id integer NOT NULL,
    type text NOT NULL,
    issued_on date DEFAULT CURRENT_DATE NOT NULL
);


--
-- Name: certificates_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.certificates_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: certificates_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.certificates_id_seq OWNED BY public.certificates.id;


--
-- Name: classes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.classes (
    id integer NOT NULL,
    school_id integer NOT NULL,
    name text NOT NULL,
    sort integer DEFAULT 0 NOT NULL,
    teacher_id integer
);


--
-- Name: classes_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.classes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: classes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.classes_id_seq OWNED BY public.classes.id;


--
-- Name: concessions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.concessions (
    id integer NOT NULL,
    school_id integer NOT NULL,
    student_id integer NOT NULL,
    kind text DEFAULT 'other'::text NOT NULL,
    mode text NOT NULL,
    value integer NOT NULL,
    head_id integer,
    reason text DEFAULT ''::text NOT NULL,
    valid_from date,
    valid_to date,
    active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT concessions_kind_check CHECK ((kind = ANY (ARRAY['sibling'::text, 'staff_child'::text, 'merit'::text, 'need'::text, 'other'::text]))),
    CONSTRAINT concessions_mode_check CHECK ((mode = ANY (ARRAY['percent'::text, 'fixed'::text]))),
    CONSTRAINT concessions_value_check CHECK ((value > 0))
);


--
-- Name: concessions_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.concessions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: concessions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.concessions_id_seq OWNED BY public.concessions.id;


--
-- Name: custom_fields; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.custom_fields (
    id integer NOT NULL,
    school_id integer NOT NULL,
    entity text NOT NULL,
    key text NOT NULL,
    label text NOT NULL,
    type text NOT NULL,
    options text DEFAULT ''::text NOT NULL,
    required boolean DEFAULT false NOT NULL,
    sort integer DEFAULT 0 NOT NULL,
    CONSTRAINT custom_fields_entity_check CHECK ((entity = ANY (ARRAY['students'::text, 'staff'::text, 'admissions'::text]))),
    CONSTRAINT custom_fields_type_check CHECK ((type = ANY (ARRAY['text'::text, 'number'::text, 'date'::text, 'choice'::text])))
);


--
-- Name: custom_fields_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.custom_fields_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: custom_fields_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.custom_fields_id_seq OWNED BY public.custom_fields.id;


--
-- Name: diary; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.diary (
    id integer NOT NULL,
    school_id integer NOT NULL,
    class_id integer NOT NULL,
    student_id integer,
    subject_id integer,
    user_id integer,
    author text NOT NULL,
    kind text NOT NULL,
    body text NOT NULL,
    on_date date DEFAULT CURRENT_DATE NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT diary_kind_check CHECK ((kind = ANY (ARRAY['note'::text, 'summary'::text])))
);


--
-- Name: diary_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.diary_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: diary_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.diary_id_seq OWNED BY public.diary.id;


--
-- Name: driver_location; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.driver_location (
    driver_id integer NOT NULL,
    lat double precision NOT NULL,
    lng double precision NOT NULL,
    speed real,
    at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: drivers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.drivers (
    id integer NOT NULL,
    school_id integer NOT NULL,
    name text NOT NULL,
    phone text,
    licence text,
    route_id integer,
    track_key text DEFAULT md5((((random())::text || (clock_timestamp())::text) || (random())::text)) NOT NULL
);


--
-- Name: drivers_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.drivers_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: drivers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.drivers_id_seq OWNED BY public.drivers.id;


--
-- Name: events; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.events (
    id integer NOT NULL,
    school_id integer NOT NULL,
    title text NOT NULL,
    kind text DEFAULT 'event'::text NOT NULL,
    start_day date NOT NULL,
    end_day date NOT NULL,
    note text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT events_check CHECK ((end_day >= start_day)),
    CONSTRAINT events_kind_check CHECK ((kind = ANY (ARRAY['holiday'::text, 'exam'::text, 'event'::text, 'ptm'::text])))
);


--
-- Name: events_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.events_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: events_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.events_id_seq OWNED BY public.events.id;


--
-- Name: exams; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.exams (
    id integer NOT NULL,
    school_id integer NOT NULL,
    name text NOT NULL
);


--
-- Name: exams_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.exams_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: exams_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.exams_id_seq OWNED BY public.exams.id;


--
-- Name: fee_amounts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.fee_amounts (
    head_id integer NOT NULL,
    class_id integer NOT NULL,
    amount integer DEFAULT 0 NOT NULL,
    CONSTRAINT fee_amounts_amount_check CHECK ((amount >= 0))
);


--
-- Name: fee_heads; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.fee_heads (
    id integer NOT NULL,
    school_id integer NOT NULL,
    name text NOT NULL,
    monthly boolean DEFAULT true NOT NULL
);


--
-- Name: fee_heads_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.fee_heads_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: fee_heads_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.fee_heads_id_seq OWNED BY public.fee_heads.id;


--
-- Name: fine_rules; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.fine_rules (
    school_id integer NOT NULL,
    enabled boolean DEFAULT false NOT NULL,
    grace_days integer DEFAULT 0 NOT NULL,
    mode text DEFAULT 'per_day'::text NOT NULL,
    amount integer DEFAULT 0 NOT NULL,
    max_fine integer,
    CONSTRAINT fine_rules_amount_check CHECK ((amount >= 0)),
    CONSTRAINT fine_rules_grace_days_check CHECK ((grace_days >= 0)),
    CONSTRAINT fine_rules_mode_check CHECK ((mode = ANY (ARRAY['per_day'::text, 'flat'::text])))
);


--
-- Name: gate_authorised; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.gate_authorised (
    id integer NOT NULL,
    school_id integer NOT NULL,
    student_id integer NOT NULL,
    name text NOT NULL,
    relation text NOT NULL,
    mobile text,
    pin_hash text NOT NULL,
    active boolean DEFAULT true NOT NULL,
    added_by text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: gate_authorised_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.gate_authorised_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: gate_authorised_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.gate_authorised_id_seq OWNED BY public.gate_authorised.id;


--
-- Name: gate_passes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.gate_passes (
    id integer NOT NULL,
    school_id integer NOT NULL,
    student_id integer NOT NULL,
    reason text NOT NULL,
    leave_time text,
    pass_date date DEFAULT CURRENT_DATE NOT NULL,
    issued_by text,
    used_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: gate_passes_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.gate_passes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: gate_passes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.gate_passes_id_seq OWNED BY public.gate_passes.id;


--
-- Name: gate_pickups; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.gate_pickups (
    id integer NOT NULL,
    school_id integer NOT NULL,
    student_id integer NOT NULL,
    authorised_id integer,
    collected_by text NOT NULL,
    verified boolean DEFAULT false NOT NULL,
    note text,
    at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: gate_pickups_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.gate_pickups_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: gate_pickups_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.gate_pickups_id_seq OWNED BY public.gate_pickups.id;


--
-- Name: gate_visitors; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.gate_visitors (
    id integer NOT NULL,
    school_id integer NOT NULL,
    name text NOT NULL,
    mobile text,
    purpose text NOT NULL,
    whom_to_meet text,
    badge_no text,
    in_time timestamp with time zone DEFAULT now() NOT NULL,
    out_time timestamp with time zone
);


--
-- Name: gate_visitors_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.gate_visitors_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: gate_visitors_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.gate_visitors_id_seq OWNED BY public.gate_visitors.id;


--
-- Name: health_records; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.health_records (
    student_id integer NOT NULL,
    school_id integer NOT NULL,
    blood_group text,
    allergies text,
    conditions text,
    emergency_name text,
    emergency_phone text,
    doctor text,
    doctor_phone text,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: health_vaccines; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.health_vaccines (
    id integer NOT NULL,
    school_id integer NOT NULL,
    student_id integer NOT NULL,
    vaccine text NOT NULL,
    given_on date NOT NULL
);


--
-- Name: health_vaccines_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.health_vaccines_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: health_vaccines_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.health_vaccines_id_seq OWNED BY public.health_vaccines.id;


--
-- Name: health_visits; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.health_visits (
    id integer NOT NULL,
    school_id integer NOT NULL,
    student_id integer NOT NULL,
    visit_on date NOT NULL,
    complaint text NOT NULL,
    action text,
    parent_informed boolean DEFAULT false NOT NULL
);


--
-- Name: health_visits_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.health_visits_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: health_visits_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.health_visits_id_seq OWNED BY public.health_visits.id;


--
-- Name: homework; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.homework (
    id integer NOT NULL,
    school_id integer NOT NULL,
    class_id integer NOT NULL,
    subject text NOT NULL,
    task text NOT NULL,
    due text DEFAULT 'Tomorrow'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: homework_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.homework_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: homework_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.homework_id_seq OWNED BY public.homework.id;


--
-- Name: hostel_alloc; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.hostel_alloc (
    student_id integer NOT NULL,
    room_id integer NOT NULL
);


--
-- Name: hostel_rooms; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.hostel_rooms (
    id integer NOT NULL,
    school_id integer NOT NULL,
    no text NOT NULL,
    cap integer DEFAULT 3 NOT NULL,
    CONSTRAINT hostel_rooms_cap_check CHECK ((cap >= 1))
);


--
-- Name: hostel_rooms_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.hostel_rooms_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: hostel_rooms_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.hostel_rooms_id_seq OWNED BY public.hostel_rooms.id;


--
-- Name: inventory; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.inventory (
    id integer NOT NULL,
    school_id integer NOT NULL,
    name text NOT NULL,
    qty integer DEFAULT 0 NOT NULL,
    unit text DEFAULT 'pcs'::text NOT NULL,
    min_qty integer DEFAULT 0 NOT NULL,
    CONSTRAINT inventory_qty_check CHECK ((qty >= 0))
);


--
-- Name: inventory_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.inventory_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: inventory_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.inventory_id_seq OWNED BY public.inventory.id;


--
-- Name: learn_behaviour; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.learn_behaviour (
    id integer NOT NULL,
    school_id integer NOT NULL,
    student_id integer NOT NULL,
    kind text NOT NULL,
    on_date date NOT NULL,
    title text NOT NULL,
    note text,
    recorded_by text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT learn_behaviour_kind_check CHECK ((kind = ANY (ARRAY['achievement'::text, 'concern'::text])))
);


--
-- Name: learn_behaviour_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.learn_behaviour_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: learn_behaviour_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.learn_behaviour_id_seq OWNED BY public.learn_behaviour.id;


--
-- Name: learn_house_members; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.learn_house_members (
    student_id integer NOT NULL,
    house_id integer NOT NULL,
    school_id integer NOT NULL
);


--
-- Name: learn_house_points; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.learn_house_points (
    id integer NOT NULL,
    school_id integer NOT NULL,
    house_id integer NOT NULL,
    student_id integer,
    points integer NOT NULL,
    reason text NOT NULL,
    awarded_by text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT learn_house_points_points_check CHECK ((((points >= '-100'::integer) AND (points <= 100)) AND (points <> 0)))
);


--
-- Name: learn_house_points_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.learn_house_points_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: learn_house_points_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.learn_house_points_id_seq OWNED BY public.learn_house_points.id;


--
-- Name: learn_houses; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.learn_houses (
    id integer NOT NULL,
    school_id integer NOT NULL,
    name text NOT NULL,
    color text
);


--
-- Name: learn_houses_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.learn_houses_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: learn_houses_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.learn_houses_id_seq OWNED BY public.learn_houses.id;


--
-- Name: learn_material; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.learn_material (
    id integer NOT NULL,
    school_id integer NOT NULL,
    class_id integer NOT NULL,
    subject_id integer,
    title text NOT NULL,
    description text,
    url text,
    content text,
    author text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: learn_material_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.learn_material_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: learn_material_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.learn_material_id_seq OWNED BY public.learn_material.id;


--
-- Name: leave_requests; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.leave_requests (
    id integer NOT NULL,
    school_id integer NOT NULL,
    student_id integer NOT NULL,
    user_id integer,
    from_day date NOT NULL,
    to_day date NOT NULL,
    reason text NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    remark text,
    decided_by integer,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT leave_requests_check CHECK ((to_day >= from_day)),
    CONSTRAINT leave_requests_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'approved'::text, 'rejected'::text])))
);


--
-- Name: leave_requests_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.leave_requests_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: leave_requests_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.leave_requests_id_seq OWNED BY public.leave_requests.id;


--
-- Name: library_books; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.library_books (
    id integer NOT NULL,
    school_id integer NOT NULL,
    title text NOT NULL,
    copies integer DEFAULT 1 NOT NULL,
    CONSTRAINT library_books_copies_check CHECK ((copies >= 1))
);


--
-- Name: library_books_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.library_books_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: library_books_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.library_books_id_seq OWNED BY public.library_books.id;


--
-- Name: library_issues; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.library_issues (
    id integer NOT NULL,
    school_id integer NOT NULL,
    book_id integer NOT NULL,
    student_id integer NOT NULL,
    issued_on date DEFAULT CURRENT_DATE NOT NULL,
    due_on date NOT NULL,
    returned_on date
);


--
-- Name: library_issues_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.library_issues_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: library_issues_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.library_issues_id_seq OWNED BY public.library_issues.id;


--
-- Name: marks; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.marks (
    exam_id integer NOT NULL,
    student_id integer NOT NULL,
    subject_id integer NOT NULL,
    marks integer NOT NULL,
    CONSTRAINT marks_marks_check CHECK (((marks >= 0) AND (marks <= 100)))
);


--
-- Name: msg_messages; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.msg_messages (
    id integer NOT NULL,
    school_id integer NOT NULL,
    thread_id integer NOT NULL,
    sender_role text NOT NULL,
    sender_user_id integer,
    sender_name text NOT NULL,
    body text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: msg_messages_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.msg_messages_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: msg_messages_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.msg_messages_id_seq OWNED BY public.msg_messages.id;


--
-- Name: msg_threads; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.msg_threads (
    id integer NOT NULL,
    school_id integer NOT NULL,
    student_id integer NOT NULL,
    parent_user_id integer NOT NULL,
    staff_id integer,
    to_office boolean DEFAULT false NOT NULL,
    subject text NOT NULL,
    status text DEFAULT 'open'::text NOT NULL,
    parent_unread integer DEFAULT 0 NOT NULL,
    staff_unread integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    last_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT msg_threads_status_check CHECK ((status = ANY (ARRAY['open'::text, 'closed'::text])))
);


--
-- Name: msg_threads_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.msg_threads_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: msg_threads_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.msg_threads_id_seq OWNED BY public.msg_threads.id;


--
-- Name: notices; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.notices (
    id integer NOT NULL,
    school_id integer NOT NULL,
    title text NOT NULL,
    body text NOT NULL,
    audience text DEFAULT 'All classes and staff'::text NOT NULL,
    urgent boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: notices_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.notices_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: notices_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.notices_id_seq OWNED BY public.notices.id;


--
-- Name: notifications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.notifications (
    id integer NOT NULL,
    school_id integer NOT NULL,
    channel text NOT NULL,
    to_addr text NOT NULL,
    subject text DEFAULT ''::text NOT NULL,
    body text NOT NULL,
    status text DEFAULT 'queued'::text NOT NULL,
    error text,
    student_id integer,
    kind text DEFAULT 'general'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT notifications_channel_check CHECK ((channel = ANY (ARRAY['email'::text, 'sms'::text, 'whatsapp'::text])))
);


--
-- Name: notifications_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.notifications_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: notifications_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.notifications_id_seq OWNED BY public.notifications.id;


--
-- Name: parent_students; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.parent_students (
    user_id integer NOT NULL,
    student_id integer NOT NULL
);


--
-- Name: payments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payments (
    id integer NOT NULL,
    school_id integer NOT NULL,
    student_id integer NOT NULL,
    user_id integer,
    amount integer NOT NULL,
    months integer NOT NULL,
    provider text NOT NULL,
    provider_ref text,
    status text DEFAULT 'pending'::text NOT NULL,
    receipt_id integer,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT payments_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'paid'::text, 'failed'::text])))
);


--
-- Name: payments_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.payments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: payments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.payments_id_seq OWNED BY public.payments.id;


--
-- Name: payroll; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payroll (
    staff_id integer NOT NULL,
    month date NOT NULL,
    leave_days integer DEFAULT 0 NOT NULL,
    paid boolean DEFAULT false NOT NULL,
    school_id integer NOT NULL,
    CONSTRAINT payroll_leave_days_check CHECK (((leave_days >= 0) AND (leave_days <= 31)))
);


--
-- Name: photos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.photos (
    school_id integer NOT NULL,
    entity text NOT NULL,
    ref_id integer NOT NULL,
    mime text NOT NULL,
    data bytea NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT photos_entity_check CHECK ((entity = ANY (ARRAY['student'::text, 'staff'::text, 'driver'::text])))
);


--
-- Name: ptm_days; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ptm_days (
    id integer NOT NULL,
    school_id integer NOT NULL,
    day date NOT NULL,
    title text NOT NULL,
    start_time text NOT NULL,
    end_time text NOT NULL,
    slot_minutes integer NOT NULL,
    CONSTRAINT ptm_days_slot_minutes_check CHECK (((slot_minutes >= 5) AND (slot_minutes <= 60)))
);


--
-- Name: ptm_days_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.ptm_days_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: ptm_days_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.ptm_days_id_seq OWNED BY public.ptm_days.id;


--
-- Name: ptm_slots; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ptm_slots (
    id integer NOT NULL,
    school_id integer NOT NULL,
    day_id integer NOT NULL,
    staff_id integer NOT NULL,
    starts text NOT NULL,
    student_id integer,
    parent_user_id integer,
    booked_at timestamp with time zone
);


--
-- Name: ptm_slots_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.ptm_slots_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: ptm_slots_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.ptm_slots_id_seq OWNED BY public.ptm_slots.id;


--
-- Name: rc_remarks; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.rc_remarks (
    school_id integer NOT NULL,
    exam_id integer NOT NULL,
    student_id integer NOT NULL,
    remark text DEFAULT ''::text NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: rc_scale; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.rc_scale (
    id integer NOT NULL,
    school_id integer NOT NULL,
    min_pct numeric(5,2) NOT NULL,
    grade text NOT NULL,
    remark text DEFAULT ''::text NOT NULL,
    CONSTRAINT rc_scale_min_pct_check CHECK (((min_pct >= (0)::numeric) AND (min_pct <= (100)::numeric)))
);


--
-- Name: rc_scale_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.rc_scale_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: rc_scale_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.rc_scale_id_seq OWNED BY public.rc_scale.id;


--
-- Name: rc_settings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.rc_settings (
    school_id integer NOT NULL,
    pass_mark integer DEFAULT 33 NOT NULL,
    CONSTRAINT rc_settings_pass_mark_check CHECK (((pass_mark >= 0) AND (pass_mark <= 100)))
);


--
-- Name: receipt_months; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.receipt_months (
    receipt_id integer NOT NULL,
    student_id integer NOT NULL,
    month date NOT NULL
);


--
-- Name: receipts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.receipts (
    id integer NOT NULL,
    school_id integer NOT NULL,
    no text NOT NULL,
    student_id integer NOT NULL,
    amount integer NOT NULL,
    mode text NOT NULL,
    paid_on date DEFAULT CURRENT_DATE NOT NULL
);


--
-- Name: receipts_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.receipts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: receipts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.receipts_id_seq OWNED BY public.receipts.id;


--
-- Name: schema_migrations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.schema_migrations (
    name text NOT NULL,
    applied_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: schools; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.schools (
    id integer NOT NULL,
    name text NOT NULL,
    session_start date NOT NULL,
    fee_due_day integer DEFAULT 7 NOT NULL,
    next_receipt integer DEFAULT 1001 NOT NULL,
    next_student integer DEFAULT 1001 NOT NULL,
    features jsonb DEFAULT '{}'::jsonb NOT NULL,
    active boolean DEFAULT true NOT NULL,
    city text,
    admission_stages jsonb DEFAULT '["Enquiry", "Applied", "Approved", "Admitted"]'::jsonb NOT NULL,
    timetable_cfg jsonb DEFAULT '{"days": [0, 1, 2, 3, 4, 5], "periods": [{"end": "09:10", "name": "Period 1", "start": "08:30"}, {"end": "09:50", "name": "Period 2", "start": "09:10"}, {"end": "10:30", "name": "Period 3", "start": "09:50"}, {"end": "10:50", "name": "Break", "break": true, "start": "10:30"}, {"end": "11:30", "name": "Period 4", "start": "10:50"}, {"end": "12:10", "name": "Period 5", "start": "11:30"}, {"end": "12:50", "name": "Period 6", "start": "12:10"}]}'::jsonb NOT NULL
);


--
-- Name: schools_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.schools_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: schools_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.schools_id_seq OWNED BY public.schools.id;


--
-- Name: sl_requests; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sl_requests (
    id integer NOT NULL,
    school_id integer NOT NULL,
    staff_id integer NOT NULL,
    type_id integer NOT NULL,
    from_day date NOT NULL,
    to_day date NOT NULL,
    days integer NOT NULL,
    reason text NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    note text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT sl_requests_check CHECK ((to_day >= from_day)),
    CONSTRAINT sl_requests_days_check CHECK ((days >= 1)),
    CONSTRAINT sl_requests_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'approved'::text, 'rejected'::text])))
);


--
-- Name: sl_requests_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.sl_requests_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: sl_requests_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.sl_requests_id_seq OWNED BY public.sl_requests.id;


--
-- Name: sl_subs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sl_subs (
    id integer NOT NULL,
    school_id integer NOT NULL,
    day date NOT NULL,
    period integer NOT NULL,
    class_id integer NOT NULL,
    absent_staff_id integer NOT NULL,
    sub_staff_id integer NOT NULL
);


--
-- Name: sl_subs_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.sl_subs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: sl_subs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.sl_subs_id_seq OWNED BY public.sl_subs.id;


--
-- Name: sl_types; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sl_types (
    id integer NOT NULL,
    school_id integer NOT NULL,
    name text NOT NULL,
    yearly_quota integer DEFAULT 0 NOT NULL,
    CONSTRAINT sl_types_yearly_quota_check CHECK (((yearly_quota >= 0) AND (yearly_quota <= 366)))
);


--
-- Name: sl_types_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.sl_types_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: sl_types_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.sl_types_id_seq OWNED BY public.sl_types.id;


--
-- Name: staff; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.staff (
    id integer NOT NULL,
    school_id integer NOT NULL,
    name text NOT NULL,
    role text NOT NULL,
    subject text,
    mobile text,
    salary integer DEFAULT 0 NOT NULL,
    extra jsonb DEFAULT '{}'::jsonb NOT NULL
);


--
-- Name: staff_attendance; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.staff_attendance (
    staff_id integer NOT NULL,
    day date NOT NULL,
    status text NOT NULL,
    school_id integer NOT NULL,
    CONSTRAINT staff_attendance_status_check CHECK ((status = ANY (ARRAY['P'::text, 'L'::text, 'A'::text])))
);


--
-- Name: staff_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.staff_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: staff_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.staff_id_seq OWNED BY public.staff.id;


--
-- Name: students; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.students (
    id integer NOT NULL,
    school_id integer NOT NULL,
    code text NOT NULL,
    name text NOT NULL,
    class_id integer NOT NULL,
    roll integer NOT NULL,
    gender text,
    dob date,
    guardian text,
    mobile text,
    fee_start date NOT NULL,
    extra jsonb DEFAULT '{}'::jsonb NOT NULL
);


--
-- Name: students_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.students_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: students_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.students_id_seq OWNED BY public.students.id;


--
-- Name: subjects; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.subjects (
    id integer NOT NULL,
    school_id integer NOT NULL,
    name text NOT NULL
);


--
-- Name: subjects_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.subjects_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: subjects_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.subjects_id_seq OWNED BY public.subjects.id;


--
-- Name: teaching; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.teaching (
    school_id integer NOT NULL,
    staff_id integer NOT NULL,
    class_id integer NOT NULL,
    subject_id integer NOT NULL
);


--
-- Name: timetable; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.timetable (
    school_id integer NOT NULL,
    class_id integer NOT NULL,
    day integer NOT NULL,
    period integer NOT NULL,
    subject text NOT NULL,
    CONSTRAINT timetable_day_check CHECK (((day >= 0) AND (day <= 6))),
    CONSTRAINT timetable_period_check CHECK (((period >= 0) AND (period <= 15)))
);


--
-- Name: transport_assign; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.transport_assign (
    student_id integer NOT NULL,
    route_id integer NOT NULL
);


--
-- Name: transport_routes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.transport_routes (
    id integer NOT NULL,
    school_id integer NOT NULL,
    name text NOT NULL,
    bus text,
    driver text,
    stops text
);


--
-- Name: transport_routes_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.transport_routes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: transport_routes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.transport_routes_id_seq OWNED BY public.transport_routes.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id integer NOT NULL,
    school_id integer,
    email text NOT NULL,
    name text NOT NULL,
    password_hash text NOT NULL,
    role text NOT NULL,
    active boolean DEFAULT true NOT NULL,
    staff_id integer,
    CONSTRAINT users_role_check CHECK ((role = ANY (ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'parent'::text])))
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
-- Name: admissions id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.admissions ALTER COLUMN id SET DEFAULT nextval('public.admissions_id_seq'::regclass);


--
-- Name: bio_devices id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bio_devices ALTER COLUMN id SET DEFAULT nextval('public.bio_devices_id_seq'::regclass);


--
-- Name: bio_punches id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bio_punches ALTER COLUMN id SET DEFAULT nextval('public.bio_punches_id_seq'::regclass);


--
-- Name: canteen_items id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.canteen_items ALTER COLUMN id SET DEFAULT nextval('public.canteen_items_id_seq'::regclass);


--
-- Name: canteen_ledger id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.canteen_ledger ALTER COLUMN id SET DEFAULT nextval('public.canteen_ledger_id_seq'::regclass);


--
-- Name: certificates id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.certificates ALTER COLUMN id SET DEFAULT nextval('public.certificates_id_seq'::regclass);


--
-- Name: classes id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.classes ALTER COLUMN id SET DEFAULT nextval('public.classes_id_seq'::regclass);


--
-- Name: concessions id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.concessions ALTER COLUMN id SET DEFAULT nextval('public.concessions_id_seq'::regclass);


--
-- Name: custom_fields id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.custom_fields ALTER COLUMN id SET DEFAULT nextval('public.custom_fields_id_seq'::regclass);


--
-- Name: diary id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.diary ALTER COLUMN id SET DEFAULT nextval('public.diary_id_seq'::regclass);


--
-- Name: drivers id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.drivers ALTER COLUMN id SET DEFAULT nextval('public.drivers_id_seq'::regclass);


--
-- Name: events id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.events ALTER COLUMN id SET DEFAULT nextval('public.events_id_seq'::regclass);


--
-- Name: exams id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exams ALTER COLUMN id SET DEFAULT nextval('public.exams_id_seq'::regclass);


--
-- Name: fee_heads id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.fee_heads ALTER COLUMN id SET DEFAULT nextval('public.fee_heads_id_seq'::regclass);


--
-- Name: gate_authorised id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gate_authorised ALTER COLUMN id SET DEFAULT nextval('public.gate_authorised_id_seq'::regclass);


--
-- Name: gate_passes id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gate_passes ALTER COLUMN id SET DEFAULT nextval('public.gate_passes_id_seq'::regclass);


--
-- Name: gate_pickups id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gate_pickups ALTER COLUMN id SET DEFAULT nextval('public.gate_pickups_id_seq'::regclass);


--
-- Name: gate_visitors id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gate_visitors ALTER COLUMN id SET DEFAULT nextval('public.gate_visitors_id_seq'::regclass);


--
-- Name: health_vaccines id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.health_vaccines ALTER COLUMN id SET DEFAULT nextval('public.health_vaccines_id_seq'::regclass);


--
-- Name: health_visits id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.health_visits ALTER COLUMN id SET DEFAULT nextval('public.health_visits_id_seq'::regclass);


--
-- Name: homework id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.homework ALTER COLUMN id SET DEFAULT nextval('public.homework_id_seq'::regclass);


--
-- Name: hostel_rooms id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.hostel_rooms ALTER COLUMN id SET DEFAULT nextval('public.hostel_rooms_id_seq'::regclass);


--
-- Name: inventory id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventory ALTER COLUMN id SET DEFAULT nextval('public.inventory_id_seq'::regclass);


--
-- Name: learn_behaviour id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.learn_behaviour ALTER COLUMN id SET DEFAULT nextval('public.learn_behaviour_id_seq'::regclass);


--
-- Name: learn_house_points id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.learn_house_points ALTER COLUMN id SET DEFAULT nextval('public.learn_house_points_id_seq'::regclass);


--
-- Name: learn_houses id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.learn_houses ALTER COLUMN id SET DEFAULT nextval('public.learn_houses_id_seq'::regclass);


--
-- Name: learn_material id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.learn_material ALTER COLUMN id SET DEFAULT nextval('public.learn_material_id_seq'::regclass);


--
-- Name: leave_requests id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.leave_requests ALTER COLUMN id SET DEFAULT nextval('public.leave_requests_id_seq'::regclass);


--
-- Name: library_books id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.library_books ALTER COLUMN id SET DEFAULT nextval('public.library_books_id_seq'::regclass);


--
-- Name: library_issues id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.library_issues ALTER COLUMN id SET DEFAULT nextval('public.library_issues_id_seq'::regclass);


--
-- Name: msg_messages id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.msg_messages ALTER COLUMN id SET DEFAULT nextval('public.msg_messages_id_seq'::regclass);


--
-- Name: msg_threads id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.msg_threads ALTER COLUMN id SET DEFAULT nextval('public.msg_threads_id_seq'::regclass);


--
-- Name: notices id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notices ALTER COLUMN id SET DEFAULT nextval('public.notices_id_seq'::regclass);


--
-- Name: notifications id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications ALTER COLUMN id SET DEFAULT nextval('public.notifications_id_seq'::regclass);


--
-- Name: payments id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments ALTER COLUMN id SET DEFAULT nextval('public.payments_id_seq'::regclass);


--
-- Name: ptm_days id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ptm_days ALTER COLUMN id SET DEFAULT nextval('public.ptm_days_id_seq'::regclass);


--
-- Name: ptm_slots id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ptm_slots ALTER COLUMN id SET DEFAULT nextval('public.ptm_slots_id_seq'::regclass);


--
-- Name: rc_scale id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rc_scale ALTER COLUMN id SET DEFAULT nextval('public.rc_scale_id_seq'::regclass);


--
-- Name: receipts id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.receipts ALTER COLUMN id SET DEFAULT nextval('public.receipts_id_seq'::regclass);


--
-- Name: schools id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.schools ALTER COLUMN id SET DEFAULT nextval('public.schools_id_seq'::regclass);


--
-- Name: sl_requests id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sl_requests ALTER COLUMN id SET DEFAULT nextval('public.sl_requests_id_seq'::regclass);


--
-- Name: sl_subs id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sl_subs ALTER COLUMN id SET DEFAULT nextval('public.sl_subs_id_seq'::regclass);


--
-- Name: sl_types id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sl_types ALTER COLUMN id SET DEFAULT nextval('public.sl_types_id_seq'::regclass);


--
-- Name: staff id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.staff ALTER COLUMN id SET DEFAULT nextval('public.staff_id_seq'::regclass);


--
-- Name: students id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.students ALTER COLUMN id SET DEFAULT nextval('public.students_id_seq'::regclass);


--
-- Name: subjects id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.subjects ALTER COLUMN id SET DEFAULT nextval('public.subjects_id_seq'::regclass);


--
-- Name: transport_routes id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.transport_routes ALTER COLUMN id SET DEFAULT nextval('public.transport_routes_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: admissions; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: attendance; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.attendance VALUES
	(1, '2026-12-29', 'P', 1),
	(2, '2026-12-29', 'P', 1),
	(3, '2026-12-29', 'P', 1),
	(4, '2026-12-29', 'P', 1),
	(5, '2026-12-29', 'P', 1),
	(6, '2026-12-29', 'P', 1),
	(7, '2026-12-29', 'P', 1),
	(8, '2026-12-29', 'A', 1),
	(9, '2026-12-29', 'P', 1),
	(10, '2026-12-29', 'P', 1),
	(11, '2026-12-29', 'A', 1),
	(12, '2026-12-29', 'P', 1),
	(13, '2026-12-29', 'P', 1),
	(14, '2026-12-29', 'P', 1),
	(15, '2026-12-29', 'P', 1),
	(16, '2026-12-29', 'P', 1),
	(17, '2026-12-29', 'P', 1),
	(18, '2026-12-29', 'P', 1),
	(19, '2026-12-29', 'A', 1),
	(2, '2026-12-31', 'P', 1),
	(3, '2026-12-31', 'P', 1),
	(4, '2026-12-31', 'P', 1),
	(5, '2026-12-31', 'P', 1),
	(6, '2026-12-31', 'P', 1),
	(7, '2026-12-31', 'P', 1),
	(8, '2026-12-31', 'P', 1),
	(9, '2026-12-31', 'P', 1),
	(1, '2026-12-30', 'P', 1),
	(2, '2026-12-30', 'P', 1),
	(3, '2026-12-30', 'P', 1),
	(4, '2026-12-30', 'P', 1),
	(5, '2026-12-30', 'P', 1),
	(6, '2026-12-30', 'P', 1),
	(7, '2026-12-30', 'P', 1),
	(8, '2026-12-30', 'P', 1),
	(9, '2026-12-30', 'P', 1),
	(20, '2026-12-29', 'P', 1),
	(21, '2026-12-29', 'P', 1),
	(22, '2026-12-29', 'P', 1),
	(23, '2026-12-29', 'P', 1),
	(24, '2026-12-29', 'P', 1),
	(25, '2026-12-29', 'P', 1),
	(26, '2026-12-29', 'P', 1),
	(27, '2026-12-29', 'P', 1),
	(28, '2026-12-29', 'P', 1),
	(29, '2026-12-29', 'P', 1),
	(30, '2026-12-29', 'P', 1),
	(31, '2026-12-29', 'A', 1),
	(32, '2026-12-29', 'P', 1),
	(33, '2026-12-29', 'A', 1);
INSERT INTO public.attendance VALUES
	(34, '2026-12-29', 'P', 1),
	(35, '2026-12-29', 'P', 1),
	(36, '2026-12-29', 'P', 1),
	(37, '2026-12-29', 'P', 1),
	(38, '2026-12-29', 'P', 1),
	(39, '2026-12-29', 'P', 1),
	(40, '2026-12-29', 'P', 1),
	(41, '2026-12-29', 'P', 1),
	(42, '2026-12-29', 'P', 1),
	(43, '2026-12-29', 'P', 1),
	(44, '2026-12-29', 'A', 1),
	(45, '2026-12-29', 'A', 1),
	(46, '2026-12-29', 'P', 1),
	(47, '2026-12-29', 'P', 1),
	(48, '2026-12-29', 'P', 1),
	(1, '2026-12-31', 'P', 1),
	(49, '2026-12-29', 'P', 1),
	(32, '2026-12-31', 'P', 1),
	(33, '2026-12-31', 'P', 1),
	(34, '2026-12-31', 'P', 1),
	(35, '2026-12-31', 'P', 1),
	(36, '2026-12-31', 'P', 1),
	(37, '2026-12-31', 'P', 1),
	(38, '2026-12-31', 'P', 1),
	(39, '2026-12-31', 'P', 1),
	(31, '2026-12-31', 'P', 1),
	(50, '2026-12-29', 'P', 1),
	(51, '2026-12-29', 'A', 1),
	(52, '2026-12-29', 'P', 1),
	(53, '2026-12-29', 'P', 1),
	(54, '2026-12-29', 'P', 1),
	(55, '2026-12-29', 'A', 1),
	(56, '2026-12-29', 'P', 1),
	(57, '2026-12-29', 'P', 1),
	(58, '2026-12-29', 'P', 1),
	(59, '2026-12-29', 'A', 1),
	(60, '2026-12-29', 'P', 1),
	(61, '2026-12-29', 'P', 1),
	(62, '2026-12-29', 'P', 1),
	(63, '2026-12-29', 'P', 1),
	(64, '2026-12-29', 'P', 1),
	(65, '2026-12-29', 'P', 1),
	(66, '2026-12-29', 'A', 1),
	(67, '2026-12-29', 'A', 1),
	(68, '2026-12-29', 'P', 1),
	(69, '2026-12-29', 'P', 1),
	(70, '2026-12-29', 'P', 1),
	(71, '2026-12-29', 'P', 1),
	(72, '2026-12-29', 'P', 1),
	(73, '2026-12-29', 'P', 1);
INSERT INTO public.attendance VALUES
	(74, '2026-12-29', 'P', 1),
	(75, '2026-12-29', 'P', 1),
	(76, '2026-12-29', 'P', 1),
	(77, '2026-12-29', 'A', 1),
	(78, '2026-12-29', 'P', 1),
	(79, '2026-12-29', 'P', 1),
	(80, '2026-12-29', 'P', 1),
	(81, '2026-12-29', 'P', 1),
	(82, '2026-12-29', 'P', 1),
	(83, '2026-12-29', 'P', 1),
	(84, '2026-12-29', 'P', 1),
	(85, '2026-12-29', 'P', 1),
	(86, '2026-12-29', 'P', 1),
	(87, '2026-12-29', 'P', 1),
	(88, '2026-12-29', 'A', 1),
	(89, '2026-12-29', 'P', 1),
	(90, '2026-12-29', 'A', 1),
	(1, '2026-12-28', 'P', 1),
	(2, '2026-12-28', 'P', 1),
	(3, '2026-12-28', 'P', 1),
	(4, '2026-12-28', 'A', 1),
	(5, '2026-12-28', 'P', 1),
	(6, '2026-12-28', 'A', 1),
	(7, '2026-12-28', 'P', 1),
	(8, '2026-12-28', 'P', 1),
	(9, '2026-12-28', 'P', 1),
	(10, '2026-12-28', 'P', 1),
	(11, '2026-12-28', 'P', 1),
	(12, '2026-12-28', 'A', 1),
	(13, '2026-12-28', 'P', 1),
	(14, '2026-12-28', 'P', 1),
	(15, '2026-12-28', 'P', 1),
	(16, '2026-12-28', 'P', 1),
	(17, '2026-12-28', 'P', 1),
	(18, '2026-12-28', 'P', 1),
	(19, '2026-12-28', 'P', 1),
	(20, '2026-12-28', 'P', 1),
	(21, '2026-12-28', 'P', 1),
	(22, '2026-12-28', 'A', 1),
	(23, '2026-12-28', 'P', 1),
	(24, '2026-12-28', 'P', 1),
	(25, '2026-12-28', 'A', 1),
	(26, '2026-12-28', 'P', 1),
	(27, '2026-12-28', 'P', 1),
	(28, '2026-12-28', 'P', 1),
	(29, '2026-12-28', 'P', 1),
	(30, '2026-12-28', 'P', 1),
	(31, '2026-12-28', 'P', 1),
	(32, '2026-12-28', 'P', 1),
	(33, '2026-12-28', 'P', 1);
INSERT INTO public.attendance VALUES
	(34, '2026-12-28', 'P', 1),
	(35, '2026-12-28', 'P', 1),
	(36, '2026-12-28', 'P', 1),
	(37, '2026-12-28', 'P', 1),
	(38, '2026-12-28', 'P', 1),
	(39, '2026-12-28', 'P', 1),
	(40, '2026-12-28', 'P', 1),
	(41, '2026-12-28', 'P', 1),
	(42, '2026-12-28', 'P', 1),
	(43, '2026-12-28', 'P', 1),
	(44, '2026-12-28', 'P', 1),
	(45, '2026-12-28', 'P', 1),
	(46, '2026-12-28', 'P', 1),
	(47, '2026-12-28', 'P', 1),
	(48, '2026-12-28', 'P', 1),
	(49, '2026-12-28', 'P', 1),
	(50, '2026-12-28', 'P', 1),
	(51, '2026-12-28', 'P', 1),
	(52, '2026-12-28', 'P', 1),
	(53, '2026-12-28', 'P', 1),
	(54, '2026-12-28', 'P', 1),
	(55, '2026-12-28', 'A', 1),
	(56, '2026-12-28', 'P', 1),
	(57, '2026-12-28', 'P', 1),
	(58, '2026-12-28', 'P', 1),
	(59, '2026-12-28', 'P', 1),
	(60, '2026-12-28', 'P', 1),
	(61, '2026-12-28', 'P', 1),
	(62, '2026-12-28', 'P', 1),
	(63, '2026-12-28', 'P', 1),
	(64, '2026-12-28', 'P', 1),
	(65, '2026-12-28', 'P', 1),
	(66, '2026-12-28', 'A', 1),
	(67, '2026-12-28', 'P', 1),
	(68, '2026-12-28', 'A', 1),
	(69, '2026-12-28', 'P', 1),
	(70, '2026-12-28', 'P', 1),
	(71, '2026-12-28', 'P', 1),
	(72, '2026-12-28', 'P', 1),
	(73, '2026-12-28', 'P', 1),
	(74, '2026-12-28', 'A', 1),
	(75, '2026-12-28', 'P', 1),
	(76, '2026-12-28', 'P', 1),
	(77, '2026-12-28', 'P', 1),
	(78, '2026-12-28', 'P', 1),
	(79, '2026-12-28', 'A', 1),
	(80, '2026-12-28', 'P', 1),
	(81, '2026-12-28', 'P', 1),
	(82, '2026-12-28', 'P', 1),
	(83, '2026-12-28', 'P', 1);
INSERT INTO public.attendance VALUES
	(84, '2026-12-28', 'P', 1),
	(85, '2026-12-28', 'P', 1),
	(86, '2026-12-28', 'P', 1),
	(87, '2026-12-28', 'P', 1),
	(88, '2026-12-28', 'P', 1),
	(89, '2026-12-28', 'P', 1),
	(90, '2026-12-28', 'P', 1),
	(1, '2026-12-26', 'P', 1),
	(2, '2026-12-26', 'P', 1),
	(3, '2026-12-26', 'P', 1),
	(4, '2026-12-26', 'P', 1),
	(5, '2026-12-26', 'A', 1),
	(6, '2026-12-26', 'P', 1),
	(7, '2026-12-26', 'P', 1),
	(8, '2026-12-26', 'P', 1),
	(9, '2026-12-26', 'A', 1),
	(10, '2026-12-26', 'P', 1),
	(11, '2026-12-26', 'P', 1),
	(12, '2026-12-26', 'P', 1),
	(13, '2026-12-26', 'A', 1),
	(14, '2026-12-26', 'A', 1),
	(15, '2026-12-26', 'P', 1),
	(16, '2026-12-26', 'P', 1),
	(17, '2026-12-26', 'P', 1),
	(18, '2026-12-26', 'P', 1),
	(19, '2026-12-26', 'P', 1),
	(20, '2026-12-26', 'P', 1),
	(21, '2026-12-26', 'P', 1),
	(22, '2026-12-26', 'P', 1),
	(23, '2026-12-26', 'A', 1),
	(24, '2026-12-26', 'P', 1),
	(25, '2026-12-26', 'P', 1),
	(26, '2026-12-26', 'P', 1),
	(27, '2026-12-26', 'P', 1),
	(28, '2026-12-26', 'P', 1),
	(29, '2026-12-26', 'P', 1),
	(30, '2026-12-26', 'P', 1),
	(31, '2026-12-26', 'P', 1),
	(32, '2026-12-26', 'P', 1),
	(33, '2026-12-26', 'A', 1),
	(34, '2026-12-26', 'P', 1),
	(35, '2026-12-26', 'P', 1),
	(36, '2026-12-26', 'P', 1),
	(37, '2026-12-26', 'P', 1),
	(38, '2026-12-26', 'P', 1),
	(39, '2026-12-26', 'P', 1),
	(40, '2026-12-26', 'P', 1),
	(41, '2026-12-26', 'P', 1),
	(42, '2026-12-26', 'P', 1),
	(43, '2026-12-26', 'P', 1);
INSERT INTO public.attendance VALUES
	(44, '2026-12-26', 'P', 1),
	(45, '2026-12-26', 'P', 1),
	(46, '2026-12-26', 'P', 1),
	(47, '2026-12-26', 'P', 1),
	(48, '2026-12-26', 'P', 1),
	(49, '2026-12-26', 'P', 1),
	(50, '2026-12-26', 'P', 1),
	(51, '2026-12-26', 'P', 1),
	(52, '2026-12-26', 'P', 1),
	(53, '2026-12-26', 'P', 1),
	(54, '2026-12-26', 'P', 1),
	(55, '2026-12-26', 'P', 1),
	(56, '2026-12-26', 'P', 1),
	(57, '2026-12-26', 'A', 1),
	(58, '2026-12-26', 'P', 1),
	(59, '2026-12-26', 'P', 1),
	(60, '2026-12-26', 'A', 1),
	(61, '2026-12-26', 'P', 1),
	(62, '2026-12-26', 'A', 1),
	(63, '2026-12-26', 'P', 1),
	(64, '2026-12-26', 'P', 1),
	(65, '2026-12-26', 'P', 1),
	(66, '2026-12-26', 'P', 1),
	(67, '2026-12-26', 'P', 1),
	(68, '2026-12-26', 'P', 1),
	(69, '2026-12-26', 'A', 1),
	(70, '2026-12-26', 'A', 1),
	(71, '2026-12-26', 'P', 1),
	(72, '2026-12-26', 'P', 1),
	(73, '2026-12-26', 'P', 1),
	(74, '2026-12-26', 'A', 1),
	(75, '2026-12-26', 'A', 1),
	(76, '2026-12-26', 'P', 1),
	(77, '2026-12-26', 'A', 1),
	(78, '2026-12-26', 'P', 1),
	(79, '2026-12-26', 'P', 1),
	(80, '2026-12-26', 'P', 1),
	(81, '2026-12-26', 'P', 1),
	(82, '2026-12-26', 'P', 1),
	(83, '2026-12-26', 'P', 1),
	(84, '2026-12-26', 'A', 1),
	(85, '2026-12-26', 'P', 1),
	(86, '2026-12-26', 'P', 1),
	(87, '2026-12-26', 'P', 1),
	(88, '2026-12-26', 'A', 1),
	(89, '2026-12-26', 'P', 1),
	(90, '2026-12-26', 'P', 1),
	(1, '2026-12-25', 'P', 1),
	(2, '2026-12-25', 'P', 1),
	(3, '2026-12-25', 'P', 1);
INSERT INTO public.attendance VALUES
	(4, '2026-12-25', 'P', 1),
	(5, '2026-12-25', 'P', 1),
	(6, '2026-12-25', 'P', 1),
	(7, '2026-12-25', 'P', 1),
	(8, '2026-12-25', 'P', 1),
	(9, '2026-12-25', 'P', 1),
	(10, '2026-12-25', 'P', 1),
	(11, '2026-12-25', 'P', 1),
	(12, '2026-12-25', 'P', 1),
	(13, '2026-12-25', 'P', 1),
	(14, '2026-12-25', 'P', 1),
	(15, '2026-12-25', 'P', 1),
	(16, '2026-12-25', 'P', 1),
	(17, '2026-12-25', 'P', 1),
	(18, '2026-12-25', 'P', 1),
	(19, '2026-12-25', 'P', 1),
	(20, '2026-12-25', 'P', 1),
	(21, '2026-12-25', 'P', 1),
	(22, '2026-12-25', 'P', 1),
	(23, '2026-12-25', 'P', 1),
	(24, '2026-12-25', 'P', 1),
	(25, '2026-12-25', 'P', 1),
	(26, '2026-12-25', 'P', 1),
	(27, '2026-12-25', 'P', 1),
	(28, '2026-12-25', 'A', 1),
	(29, '2026-12-25', 'P', 1),
	(30, '2026-12-25', 'P', 1),
	(31, '2026-12-25', 'P', 1),
	(32, '2026-12-25', 'P', 1),
	(33, '2026-12-25', 'P', 1),
	(34, '2026-12-25', 'P', 1),
	(35, '2026-12-25', 'P', 1),
	(36, '2026-12-25', 'P', 1),
	(37, '2026-12-25', 'A', 1),
	(38, '2026-12-25', 'P', 1),
	(39, '2026-12-25', 'P', 1),
	(40, '2026-12-25', 'P', 1),
	(41, '2026-12-25', 'P', 1),
	(42, '2026-12-25', 'P', 1),
	(43, '2026-12-25', 'P', 1),
	(44, '2026-12-25', 'P', 1),
	(45, '2026-12-25', 'P', 1),
	(46, '2026-12-25', 'A', 1),
	(47, '2026-12-25', 'P', 1),
	(48, '2026-12-25', 'P', 1),
	(49, '2026-12-25', 'P', 1),
	(50, '2026-12-25', 'A', 1),
	(51, '2026-12-25', 'P', 1),
	(52, '2026-12-25', 'P', 1),
	(53, '2026-12-25', 'P', 1);
INSERT INTO public.attendance VALUES
	(54, '2026-12-25', 'P', 1),
	(55, '2026-12-25', 'A', 1),
	(56, '2026-12-25', 'P', 1),
	(57, '2026-12-25', 'P', 1),
	(58, '2026-12-25', 'P', 1),
	(59, '2026-12-25', 'P', 1),
	(60, '2026-12-25', 'P', 1),
	(61, '2026-12-25', 'P', 1),
	(62, '2026-12-25', 'A', 1),
	(63, '2026-12-25', 'P', 1),
	(64, '2026-12-25', 'P', 1),
	(65, '2026-12-25', 'P', 1),
	(66, '2026-12-25', 'A', 1),
	(67, '2026-12-25', 'P', 1),
	(68, '2026-12-25', 'P', 1),
	(69, '2026-12-25', 'P', 1),
	(70, '2026-12-25', 'P', 1),
	(71, '2026-12-25', 'P', 1),
	(72, '2026-12-25', 'P', 1),
	(73, '2026-12-25', 'P', 1),
	(74, '2026-12-25', 'P', 1),
	(75, '2026-12-25', 'P', 1),
	(76, '2026-12-25', 'P', 1),
	(77, '2026-12-25', 'A', 1),
	(78, '2026-12-25', 'P', 1),
	(79, '2026-12-25', 'P', 1),
	(80, '2026-12-25', 'P', 1),
	(81, '2026-12-25', 'P', 1),
	(82, '2026-12-25', 'P', 1),
	(83, '2026-12-25', 'P', 1),
	(84, '2026-12-25', 'P', 1),
	(85, '2026-12-25', 'P', 1),
	(86, '2026-12-25', 'P', 1),
	(87, '2026-12-25', 'P', 1),
	(88, '2026-12-25', 'P', 1),
	(89, '2026-12-25', 'A', 1),
	(90, '2026-12-25', 'P', 1),
	(1, '2026-12-24', 'P', 1),
	(2, '2026-12-24', 'P', 1),
	(3, '2026-12-24', 'P', 1),
	(4, '2026-12-24', 'P', 1),
	(5, '2026-12-24', 'P', 1),
	(6, '2026-12-24', 'P', 1),
	(7, '2026-12-24', 'A', 1),
	(8, '2026-12-24', 'P', 1),
	(9, '2026-12-24', 'P', 1),
	(10, '2026-12-24', 'P', 1),
	(11, '2026-12-24', 'A', 1),
	(12, '2026-12-24', 'P', 1),
	(13, '2026-12-24', 'P', 1);
INSERT INTO public.attendance VALUES
	(14, '2026-12-24', 'P', 1),
	(15, '2026-12-24', 'P', 1),
	(16, '2026-12-24', 'A', 1),
	(17, '2026-12-24', 'P', 1),
	(18, '2026-12-24', 'P', 1),
	(19, '2026-12-24', 'P', 1),
	(20, '2026-12-24', 'P', 1),
	(21, '2026-12-24', 'P', 1),
	(22, '2026-12-24', 'P', 1),
	(23, '2026-12-24', 'P', 1),
	(24, '2026-12-24', 'P', 1),
	(25, '2026-12-24', 'P', 1),
	(26, '2026-12-24', 'P', 1),
	(27, '2026-12-24', 'P', 1),
	(28, '2026-12-24', 'P', 1),
	(29, '2026-12-24', 'P', 1),
	(30, '2026-12-24', 'P', 1),
	(31, '2026-12-24', 'P', 1),
	(32, '2026-12-24', 'P', 1),
	(33, '2026-12-24', 'A', 1),
	(34, '2026-12-24', 'P', 1),
	(35, '2026-12-24', 'P', 1),
	(36, '2026-12-24', 'P', 1),
	(37, '2026-12-24', 'P', 1),
	(38, '2026-12-24', 'P', 1),
	(39, '2026-12-24', 'P', 1),
	(40, '2026-12-24', 'P', 1),
	(41, '2026-12-24', 'P', 1),
	(42, '2026-12-24', 'P', 1),
	(43, '2026-12-24', 'P', 1),
	(44, '2026-12-24', 'A', 1),
	(45, '2026-12-24', 'P', 1),
	(46, '2026-12-24', 'P', 1),
	(47, '2026-12-24', 'P', 1),
	(48, '2026-12-24', 'A', 1),
	(49, '2026-12-24', 'P', 1),
	(50, '2026-12-24', 'P', 1),
	(51, '2026-12-24', 'P', 1),
	(52, '2026-12-24', 'P', 1),
	(53, '2026-12-24', 'P', 1),
	(54, '2026-12-24', 'A', 1),
	(55, '2026-12-24', 'A', 1),
	(56, '2026-12-24', 'P', 1),
	(57, '2026-12-24', 'P', 1),
	(58, '2026-12-24', 'P', 1),
	(59, '2026-12-24', 'P', 1),
	(60, '2026-12-24', 'P', 1),
	(61, '2026-12-24', 'A', 1),
	(62, '2026-12-24', 'A', 1),
	(63, '2026-12-24', 'P', 1);
INSERT INTO public.attendance VALUES
	(64, '2026-12-24', 'P', 1),
	(65, '2026-12-24', 'P', 1),
	(66, '2026-12-24', 'P', 1),
	(67, '2026-12-24', 'P', 1),
	(68, '2026-12-24', 'P', 1),
	(69, '2026-12-24', 'P', 1),
	(70, '2026-12-24', 'P', 1),
	(71, '2026-12-24', 'P', 1),
	(72, '2026-12-24', 'P', 1),
	(73, '2026-12-24', 'P', 1),
	(74, '2026-12-24', 'P', 1),
	(75, '2026-12-24', 'P', 1),
	(76, '2026-12-24', 'P', 1),
	(77, '2026-12-24', 'A', 1),
	(78, '2026-12-24', 'P', 1),
	(79, '2026-12-24', 'P', 1),
	(80, '2026-12-24', 'P', 1),
	(81, '2026-12-24', 'P', 1),
	(82, '2026-12-24', 'P', 1),
	(83, '2026-12-24', 'P', 1),
	(84, '2026-12-24', 'P', 1),
	(85, '2026-12-24', 'P', 1),
	(86, '2026-12-24', 'P', 1),
	(87, '2026-12-24', 'P', 1),
	(88, '2026-12-24', 'A', 1),
	(89, '2026-12-24', 'P', 1),
	(90, '2026-12-24', 'P', 1),
	(1, '2026-12-23', 'P', 1),
	(2, '2026-12-23', 'P', 1),
	(3, '2026-12-23', 'P', 1),
	(4, '2026-12-23', 'P', 1),
	(5, '2026-12-23', 'P', 1),
	(6, '2026-12-23', 'P', 1),
	(7, '2026-12-23', 'P', 1),
	(8, '2026-12-23', 'P', 1),
	(9, '2026-12-23', 'P', 1),
	(10, '2026-12-23', 'P', 1),
	(11, '2026-12-23', 'P', 1),
	(12, '2026-12-23', 'P', 1),
	(13, '2026-12-23', 'P', 1),
	(14, '2026-12-23', 'P', 1),
	(15, '2026-12-23', 'P', 1),
	(16, '2026-12-23', 'P', 1),
	(17, '2026-12-23', 'A', 1),
	(18, '2026-12-23', 'P', 1),
	(19, '2026-12-23', 'P', 1),
	(20, '2026-12-23', 'P', 1),
	(21, '2026-12-23', 'P', 1),
	(22, '2026-12-23', 'A', 1),
	(23, '2026-12-23', 'P', 1);
INSERT INTO public.attendance VALUES
	(24, '2026-12-23', 'P', 1),
	(25, '2026-12-23', 'P', 1),
	(26, '2026-12-23', 'P', 1),
	(27, '2026-12-23', 'P', 1),
	(28, '2026-12-23', 'P', 1),
	(29, '2026-12-23', 'P', 1),
	(30, '2026-12-23', 'P', 1),
	(31, '2026-12-23', 'P', 1),
	(32, '2026-12-23', 'P', 1),
	(33, '2026-12-23', 'A', 1),
	(34, '2026-12-23', 'P', 1),
	(35, '2026-12-23', 'A', 1),
	(36, '2026-12-23', 'P', 1),
	(37, '2026-12-23', 'A', 1),
	(38, '2026-12-23', 'P', 1),
	(39, '2026-12-23', 'P', 1),
	(40, '2026-12-23', 'P', 1),
	(41, '2026-12-23', 'P', 1),
	(42, '2026-12-23', 'P', 1),
	(43, '2026-12-23', 'P', 1),
	(44, '2026-12-23', 'P', 1),
	(45, '2026-12-23', 'P', 1),
	(46, '2026-12-23', 'P', 1),
	(47, '2026-12-23', 'P', 1),
	(48, '2026-12-23', 'P', 1),
	(49, '2026-12-23', 'P', 1),
	(50, '2026-12-23', 'P', 1),
	(51, '2026-12-23', 'A', 1),
	(52, '2026-12-23', 'P', 1),
	(53, '2026-12-23', 'P', 1),
	(54, '2026-12-23', 'P', 1),
	(55, '2026-12-23', 'P', 1),
	(56, '2026-12-23', 'P', 1),
	(57, '2026-12-23', 'P', 1),
	(58, '2026-12-23', 'P', 1),
	(59, '2026-12-23', 'P', 1),
	(60, '2026-12-23', 'P', 1),
	(61, '2026-12-23', 'P', 1),
	(62, '2026-12-23', 'A', 1),
	(63, '2026-12-23', 'P', 1),
	(64, '2026-12-23', 'P', 1),
	(65, '2026-12-23', 'P', 1),
	(66, '2026-12-23', 'P', 1),
	(67, '2026-12-23', 'P', 1),
	(68, '2026-12-23', 'P', 1),
	(69, '2026-12-23', 'A', 1),
	(70, '2026-12-23', 'P', 1),
	(71, '2026-12-23', 'P', 1),
	(72, '2026-12-23', 'P', 1),
	(73, '2026-12-23', 'P', 1);
INSERT INTO public.attendance VALUES
	(74, '2026-12-23', 'P', 1),
	(75, '2026-12-23', 'P', 1),
	(76, '2026-12-23', 'P', 1),
	(77, '2026-12-23', 'A', 1),
	(78, '2026-12-23', 'P', 1),
	(79, '2026-12-23', 'P', 1),
	(80, '2026-12-23', 'P', 1),
	(81, '2026-12-23', 'P', 1),
	(82, '2026-12-23', 'P', 1),
	(83, '2026-12-23', 'P', 1),
	(84, '2026-12-23', 'P', 1),
	(85, '2026-12-23', 'A', 1),
	(86, '2026-12-23', 'P', 1),
	(87, '2026-12-23', 'P', 1),
	(88, '2026-12-23', 'P', 1),
	(89, '2026-12-23', 'P', 1),
	(90, '2026-12-23', 'A', 1),
	(1, '2026-12-22', 'P', 1),
	(2, '2026-12-22', 'P', 1),
	(3, '2026-12-22', 'P', 1),
	(4, '2026-12-22', 'P', 1),
	(5, '2026-12-22', 'P', 1),
	(6, '2026-12-22', 'P', 1),
	(7, '2026-12-22', 'P', 1),
	(8, '2026-12-22', 'P', 1),
	(9, '2026-12-22', 'P', 1),
	(10, '2026-12-22', 'P', 1),
	(11, '2026-12-22', 'P', 1),
	(12, '2026-12-22', 'P', 1),
	(13, '2026-12-22', 'P', 1),
	(14, '2026-12-22', 'P', 1),
	(15, '2026-12-22', 'P', 1),
	(16, '2026-12-22', 'P', 1),
	(17, '2026-12-22', 'P', 1),
	(18, '2026-12-22', 'P', 1),
	(19, '2026-12-22', 'P', 1),
	(20, '2026-12-22', 'P', 1),
	(21, '2026-12-22', 'P', 1),
	(22, '2026-12-22', 'P', 1),
	(23, '2026-12-22', 'P', 1),
	(24, '2026-12-22', 'P', 1),
	(25, '2026-12-22', 'P', 1),
	(26, '2026-12-22', 'P', 1),
	(27, '2026-12-22', 'P', 1),
	(28, '2026-12-22', 'P', 1),
	(29, '2026-12-22', 'P', 1),
	(30, '2026-12-22', 'A', 1),
	(31, '2026-12-22', 'P', 1),
	(32, '2026-12-22', 'P', 1),
	(33, '2026-12-22', 'A', 1);
INSERT INTO public.attendance VALUES
	(34, '2026-12-22', 'P', 1),
	(35, '2026-12-22', 'P', 1),
	(36, '2026-12-22', 'P', 1),
	(37, '2026-12-22', 'P', 1),
	(38, '2026-12-22', 'P', 1),
	(39, '2026-12-22', 'A', 1),
	(40, '2026-12-22', 'P', 1),
	(41, '2026-12-22', 'A', 1),
	(42, '2026-12-22', 'P', 1),
	(43, '2026-12-22', 'P', 1),
	(44, '2026-12-22', 'P', 1),
	(45, '2026-12-22', 'P', 1),
	(46, '2026-12-22', 'P', 1),
	(47, '2026-12-22', 'P', 1),
	(48, '2026-12-22', 'P', 1),
	(49, '2026-12-22', 'P', 1),
	(50, '2026-12-22', 'P', 1),
	(51, '2026-12-22', 'P', 1),
	(52, '2026-12-22', 'P', 1),
	(53, '2026-12-22', 'P', 1),
	(54, '2026-12-22', 'P', 1),
	(55, '2026-12-22', 'P', 1),
	(56, '2026-12-22', 'P', 1),
	(57, '2026-12-22', 'P', 1),
	(58, '2026-12-22', 'P', 1),
	(59, '2026-12-22', 'P', 1),
	(60, '2026-12-22', 'P', 1),
	(61, '2026-12-22', 'P', 1),
	(62, '2026-12-22', 'P', 1),
	(63, '2026-12-22', 'P', 1),
	(64, '2026-12-22', 'P', 1),
	(65, '2026-12-22', 'P', 1),
	(66, '2026-12-22', 'A', 1),
	(67, '2026-12-22', 'P', 1),
	(68, '2026-12-22', 'P', 1),
	(69, '2026-12-22', 'P', 1),
	(70, '2026-12-22', 'P', 1),
	(71, '2026-12-22', 'P', 1),
	(72, '2026-12-22', 'P', 1),
	(73, '2026-12-22', 'P', 1),
	(74, '2026-12-22', 'P', 1),
	(75, '2026-12-22', 'P', 1),
	(76, '2026-12-22', 'P', 1),
	(77, '2026-12-22', 'P', 1),
	(78, '2026-12-22', 'P', 1),
	(79, '2026-12-22', 'P', 1),
	(80, '2026-12-22', 'P', 1),
	(81, '2026-12-22', 'P', 1),
	(82, '2026-12-22', 'P', 1),
	(83, '2026-12-22', 'P', 1);
INSERT INTO public.attendance VALUES
	(84, '2026-12-22', 'P', 1),
	(85, '2026-12-22', 'P', 1),
	(86, '2026-12-22', 'P', 1),
	(87, '2026-12-22', 'P', 1),
	(88, '2026-12-22', 'A', 1),
	(89, '2026-12-22', 'P', 1),
	(90, '2026-12-22', 'P', 1),
	(1, '2026-12-21', 'P', 1),
	(2, '2026-12-21', 'P', 1),
	(3, '2026-12-21', 'P', 1),
	(4, '2026-12-21', 'P', 1),
	(5, '2026-12-21', 'P', 1),
	(6, '2026-12-21', 'P', 1),
	(7, '2026-12-21', 'P', 1),
	(8, '2026-12-21', 'P', 1),
	(9, '2026-12-21', 'P', 1),
	(10, '2026-12-21', 'P', 1),
	(11, '2026-12-21', 'P', 1),
	(12, '2026-12-21', 'A', 1),
	(13, '2026-12-21', 'P', 1),
	(14, '2026-12-21', 'P', 1),
	(15, '2026-12-21', 'P', 1),
	(16, '2026-12-21', 'P', 1),
	(17, '2026-12-21', 'P', 1),
	(18, '2026-12-21', 'P', 1),
	(19, '2026-12-21', 'P', 1),
	(20, '2026-12-21', 'P', 1),
	(21, '2026-12-21', 'P', 1),
	(22, '2026-12-21', 'P', 1),
	(23, '2026-12-21', 'P', 1),
	(24, '2026-12-21', 'A', 1),
	(25, '2026-12-21', 'P', 1),
	(26, '2026-12-21', 'P', 1),
	(27, '2026-12-21', 'P', 1),
	(28, '2026-12-21', 'P', 1),
	(29, '2026-12-21', 'P', 1),
	(30, '2026-12-21', 'P', 1),
	(31, '2026-12-21', 'P', 1),
	(32, '2026-12-21', 'P', 1),
	(33, '2026-12-21', 'A', 1),
	(34, '2026-12-21', 'A', 1),
	(35, '2026-12-21', 'P', 1),
	(36, '2026-12-21', 'P', 1),
	(37, '2026-12-21', 'P', 1),
	(38, '2026-12-21', 'P', 1),
	(39, '2026-12-21', 'P', 1),
	(40, '2026-12-21', 'P', 1),
	(41, '2026-12-21', 'P', 1),
	(42, '2026-12-21', 'P', 1),
	(43, '2026-12-21', 'P', 1);
INSERT INTO public.attendance VALUES
	(44, '2026-12-21', 'A', 1),
	(45, '2026-12-21', 'P', 1),
	(46, '2026-12-21', 'P', 1),
	(47, '2026-12-21', 'P', 1),
	(48, '2026-12-21', 'P', 1),
	(49, '2026-12-21', 'P', 1),
	(50, '2026-12-21', 'P', 1),
	(51, '2026-12-21', 'P', 1),
	(52, '2026-12-21', 'P', 1),
	(53, '2026-12-21', 'P', 1),
	(54, '2026-12-21', 'P', 1),
	(55, '2026-12-21', 'A', 1),
	(56, '2026-12-21', 'P', 1),
	(57, '2026-12-21', 'P', 1),
	(58, '2026-12-21', 'P', 1),
	(59, '2026-12-21', 'P', 1),
	(60, '2026-12-21', 'P', 1),
	(61, '2026-12-21', 'P', 1),
	(62, '2026-12-21', 'P', 1),
	(63, '2026-12-21', 'A', 1),
	(64, '2026-12-21', 'P', 1),
	(65, '2026-12-21', 'P', 1),
	(66, '2026-12-21', 'A', 1),
	(67, '2026-12-21', 'P', 1),
	(68, '2026-12-21', 'P', 1),
	(69, '2026-12-21', 'P', 1),
	(70, '2026-12-21', 'P', 1),
	(71, '2026-12-21', 'P', 1),
	(72, '2026-12-21', 'P', 1),
	(73, '2026-12-21', 'P', 1),
	(74, '2026-12-21', 'A', 1),
	(75, '2026-12-21', 'P', 1),
	(76, '2026-12-21', 'P', 1),
	(77, '2026-12-21', 'A', 1),
	(78, '2026-12-21', 'P', 1),
	(79, '2026-12-21', 'P', 1),
	(80, '2026-12-21', 'P', 1),
	(81, '2026-12-21', 'P', 1),
	(82, '2026-12-21', 'A', 1),
	(83, '2026-12-21', 'P', 1),
	(84, '2026-12-21', 'P', 1),
	(85, '2026-12-21', 'P', 1),
	(86, '2026-12-21', 'P', 1),
	(87, '2026-12-21', 'P', 1),
	(88, '2026-12-21', 'P', 1),
	(89, '2026-12-21', 'P', 1),
	(90, '2026-12-21', 'P', 1),
	(1, '2026-12-19', 'P', 1),
	(2, '2026-12-19', 'P', 1),
	(3, '2026-12-19', 'P', 1);
INSERT INTO public.attendance VALUES
	(4, '2026-12-19', 'P', 1),
	(5, '2026-12-19', 'P', 1),
	(6, '2026-12-19', 'P', 1),
	(7, '2026-12-19', 'P', 1),
	(8, '2026-12-19', 'P', 1),
	(9, '2026-12-19', 'P', 1),
	(10, '2026-12-19', 'P', 1),
	(11, '2026-12-19', 'P', 1),
	(12, '2026-12-19', 'P', 1),
	(13, '2026-12-19', 'P', 1),
	(14, '2026-12-19', 'P', 1),
	(15, '2026-12-19', 'P', 1),
	(16, '2026-12-19', 'P', 1),
	(17, '2026-12-19', 'P', 1),
	(18, '2026-12-19', 'P', 1),
	(19, '2026-12-19', 'P', 1),
	(20, '2026-12-19', 'P', 1),
	(21, '2026-12-19', 'P', 1),
	(22, '2026-12-19', 'A', 1),
	(23, '2026-12-19', 'P', 1),
	(24, '2026-12-19', 'P', 1),
	(25, '2026-12-19', 'P', 1),
	(26, '2026-12-19', 'P', 1),
	(27, '2026-12-19', 'P', 1),
	(28, '2026-12-19', 'P', 1),
	(29, '2026-12-19', 'P', 1),
	(30, '2026-12-19', 'P', 1),
	(31, '2026-12-19', 'P', 1),
	(32, '2026-12-19', 'P', 1),
	(33, '2026-12-19', 'A', 1),
	(34, '2026-12-19', 'P', 1),
	(35, '2026-12-19', 'P', 1),
	(36, '2026-12-19', 'P', 1),
	(37, '2026-12-19', 'P', 1),
	(38, '2026-12-19', 'P', 1),
	(39, '2026-12-19', 'P', 1),
	(40, '2026-12-19', 'P', 1),
	(41, '2026-12-19', 'P', 1),
	(42, '2026-12-19', 'P', 1),
	(43, '2026-12-19', 'P', 1),
	(44, '2026-12-19', 'A', 1),
	(45, '2026-12-19', 'P', 1),
	(46, '2026-12-19', 'P', 1),
	(47, '2026-12-19', 'P', 1),
	(48, '2026-12-19', 'P', 1),
	(49, '2026-12-19', 'P', 1),
	(50, '2026-12-19', 'A', 1),
	(51, '2026-12-19', 'P', 1),
	(52, '2026-12-19', 'P', 1),
	(53, '2026-12-19', 'P', 1);
INSERT INTO public.attendance VALUES
	(54, '2026-12-19', 'P', 1),
	(55, '2026-12-19', 'A', 1),
	(56, '2026-12-19', 'P', 1),
	(57, '2026-12-19', 'P', 1),
	(58, '2026-12-19', 'P', 1),
	(59, '2026-12-19', 'P', 1),
	(60, '2026-12-19', 'P', 1),
	(61, '2026-12-19', 'P', 1),
	(62, '2026-12-19', 'P', 1),
	(63, '2026-12-19', 'P', 1),
	(64, '2026-12-19', 'P', 1),
	(65, '2026-12-19', 'P', 1),
	(66, '2026-12-19', 'A', 1),
	(67, '2026-12-19', 'P', 1),
	(68, '2026-12-19', 'P', 1),
	(69, '2026-12-19', 'P', 1),
	(70, '2026-12-19', 'P', 1),
	(71, '2026-12-19', 'P', 1),
	(72, '2026-12-19', 'P', 1),
	(73, '2026-12-19', 'P', 1),
	(74, '2026-12-19', 'P', 1),
	(75, '2026-12-19', 'A', 1),
	(76, '2026-12-19', 'P', 1),
	(77, '2026-12-19', 'A', 1),
	(78, '2026-12-19', 'P', 1),
	(79, '2026-12-19', 'A', 1),
	(80, '2026-12-19', 'P', 1),
	(81, '2026-12-19', 'P', 1),
	(82, '2026-12-19', 'P', 1),
	(83, '2026-12-19', 'P', 1),
	(84, '2026-12-19', 'P', 1),
	(85, '2026-12-19', 'P', 1),
	(86, '2026-12-19', 'P', 1),
	(87, '2026-12-19', 'P', 1),
	(88, '2026-12-19', 'A', 1),
	(89, '2026-12-19', 'P', 1),
	(90, '2026-12-19', 'P', 1),
	(1, '2026-12-18', 'P', 1),
	(2, '2026-12-18', 'P', 1),
	(3, '2026-12-18', 'P', 1),
	(4, '2026-12-18', 'P', 1),
	(5, '2026-12-18', 'P', 1),
	(6, '2026-12-18', 'P', 1),
	(7, '2026-12-18', 'P', 1),
	(8, '2026-12-18', 'A', 1),
	(9, '2026-12-18', 'P', 1),
	(10, '2026-12-18', 'P', 1),
	(11, '2026-12-18', 'P', 1),
	(12, '2026-12-18', 'P', 1),
	(13, '2026-12-18', 'P', 1);
INSERT INTO public.attendance VALUES
	(14, '2026-12-18', 'P', 1),
	(15, '2026-12-18', 'P', 1),
	(16, '2026-12-18', 'P', 1),
	(17, '2026-12-18', 'P', 1),
	(18, '2026-12-18', 'P', 1),
	(19, '2026-12-18', 'P', 1),
	(20, '2026-12-18', 'P', 1),
	(21, '2026-12-18', 'P', 1),
	(22, '2026-12-18', 'P', 1),
	(23, '2026-12-18', 'P', 1),
	(24, '2026-12-18', 'P', 1),
	(25, '2026-12-18', 'P', 1),
	(26, '2026-12-18', 'P', 1),
	(27, '2026-12-18', 'P', 1),
	(28, '2026-12-18', 'P', 1),
	(29, '2026-12-18', 'P', 1),
	(30, '2026-12-18', 'P', 1),
	(31, '2026-12-18', 'P', 1),
	(32, '2026-12-18', 'P', 1),
	(33, '2026-12-18', 'P', 1),
	(34, '2026-12-18', 'P', 1),
	(35, '2026-12-18', 'P', 1),
	(36, '2026-12-18', 'P', 1),
	(37, '2026-12-18', 'P', 1),
	(38, '2026-12-18', 'P', 1),
	(39, '2026-12-18', 'A', 1),
	(40, '2026-12-18', 'P', 1),
	(41, '2026-12-18', 'P', 1),
	(42, '2026-12-18', 'P', 1),
	(43, '2026-12-18', 'P', 1),
	(44, '2026-12-18', 'P', 1),
	(45, '2026-12-18', 'P', 1),
	(46, '2026-12-18', 'P', 1),
	(47, '2026-12-18', 'P', 1),
	(48, '2026-12-18', 'P', 1),
	(49, '2026-12-18', 'P', 1),
	(50, '2026-12-18', 'P', 1),
	(51, '2026-12-18', 'P', 1),
	(52, '2026-12-18', 'P', 1),
	(53, '2026-12-18', 'P', 1),
	(54, '2026-12-18', 'P', 1),
	(55, '2026-12-18', 'P', 1),
	(56, '2026-12-18', 'P', 1),
	(57, '2026-12-18', 'P', 1),
	(58, '2026-12-18', 'P', 1),
	(59, '2026-12-18', 'P', 1),
	(60, '2026-12-18', 'P', 1),
	(61, '2026-12-18', 'P', 1),
	(62, '2026-12-18', 'P', 1),
	(63, '2026-12-18', 'A', 1);
INSERT INTO public.attendance VALUES
	(64, '2026-12-18', 'P', 1),
	(65, '2026-12-18', 'P', 1),
	(66, '2026-12-18', 'A', 1),
	(67, '2026-12-18', 'A', 1),
	(68, '2026-12-18', 'P', 1),
	(69, '2026-12-18', 'P', 1),
	(70, '2026-12-18', 'P', 1),
	(71, '2026-12-18', 'P', 1),
	(72, '2026-12-18', 'A', 1),
	(73, '2026-12-18', 'A', 1),
	(74, '2026-12-18', 'P', 1),
	(75, '2026-12-18', 'P', 1),
	(76, '2026-12-18', 'P', 1),
	(77, '2026-12-18', 'A', 1),
	(78, '2026-12-18', 'P', 1),
	(79, '2026-12-18', 'P', 1),
	(80, '2026-12-18', 'P', 1),
	(81, '2026-12-18', 'P', 1),
	(82, '2026-12-18', 'P', 1),
	(83, '2026-12-18', 'P', 1),
	(84, '2026-12-18', 'P', 1),
	(85, '2026-12-18', 'P', 1),
	(86, '2026-12-18', 'P', 1),
	(87, '2026-12-18', 'P', 1),
	(88, '2026-12-18', 'P', 1),
	(89, '2026-12-18', 'P', 1),
	(90, '2026-12-18', 'A', 1),
	(1, '2026-12-17', 'P', 1),
	(2, '2026-12-17', 'P', 1),
	(3, '2026-12-17', 'P', 1),
	(4, '2026-12-17', 'P', 1),
	(5, '2026-12-17', 'P', 1),
	(6, '2026-12-17', 'P', 1),
	(7, '2026-12-17', 'P', 1),
	(8, '2026-12-17', 'P', 1),
	(9, '2026-12-17', 'P', 1),
	(10, '2026-12-17', 'P', 1),
	(11, '2026-12-17', 'A', 1),
	(12, '2026-12-17', 'P', 1),
	(13, '2026-12-17', 'P', 1),
	(14, '2026-12-17', 'P', 1),
	(15, '2026-12-17', 'P', 1),
	(16, '2026-12-17', 'P', 1),
	(17, '2026-12-17', 'P', 1),
	(18, '2026-12-17', 'A', 1),
	(19, '2026-12-17', 'P', 1),
	(20, '2026-12-17', 'P', 1),
	(21, '2026-12-17', 'P', 1),
	(22, '2026-12-17', 'P', 1),
	(23, '2026-12-17', 'P', 1);
INSERT INTO public.attendance VALUES
	(24, '2026-12-17', 'P', 1),
	(25, '2026-12-17', 'P', 1),
	(26, '2026-12-17', 'P', 1),
	(27, '2026-12-17', 'P', 1),
	(28, '2026-12-17', 'P', 1),
	(29, '2026-12-17', 'P', 1),
	(30, '2026-12-17', 'P', 1),
	(31, '2026-12-17', 'P', 1),
	(32, '2026-12-17', 'P', 1),
	(33, '2026-12-17', 'A', 1),
	(34, '2026-12-17', 'P', 1),
	(35, '2026-12-17', 'P', 1),
	(36, '2026-12-17', 'P', 1),
	(37, '2026-12-17', 'P', 1),
	(38, '2026-12-17', 'A', 1),
	(39, '2026-12-17', 'P', 1),
	(40, '2026-12-17', 'P', 1),
	(41, '2026-12-17', 'P', 1),
	(42, '2026-12-17', 'P', 1),
	(43, '2026-12-17', 'P', 1),
	(44, '2026-12-17', 'A', 1),
	(45, '2026-12-17', 'P', 1),
	(46, '2026-12-17', 'P', 1),
	(47, '2026-12-17', 'P', 1),
	(48, '2026-12-17', 'P', 1),
	(49, '2026-12-17', 'P', 1),
	(50, '2026-12-17', 'P', 1),
	(51, '2026-12-17', 'P', 1),
	(52, '2026-12-17', 'P', 1),
	(53, '2026-12-17', 'P', 1),
	(54, '2026-12-17', 'P', 1),
	(55, '2026-12-17', 'P', 1),
	(56, '2026-12-17', 'A', 1),
	(57, '2026-12-17', 'P', 1),
	(58, '2026-12-17', 'P', 1),
	(59, '2026-12-17', 'P', 1),
	(60, '2026-12-17', 'P', 1),
	(61, '2026-12-17', 'P', 1),
	(62, '2026-12-17', 'P', 1),
	(63, '2026-12-17', 'P', 1),
	(64, '2026-12-17', 'P', 1),
	(65, '2026-12-17', 'P', 1),
	(66, '2026-12-17', 'P', 1),
	(67, '2026-12-17', 'P', 1),
	(68, '2026-12-17', 'P', 1),
	(69, '2026-12-17', 'P', 1),
	(70, '2026-12-17', 'P', 1),
	(71, '2026-12-17', 'P', 1),
	(72, '2026-12-17', 'P', 1),
	(73, '2026-12-17', 'P', 1);
INSERT INTO public.attendance VALUES
	(74, '2026-12-17', 'P', 1),
	(75, '2026-12-17', 'P', 1),
	(76, '2026-12-17', 'P', 1),
	(77, '2026-12-17', 'A', 1),
	(78, '2026-12-17', 'P', 1),
	(79, '2026-12-17', 'P', 1),
	(80, '2026-12-17', 'P', 1),
	(81, '2026-12-17', 'P', 1),
	(82, '2026-12-17', 'P', 1),
	(83, '2026-12-17', 'P', 1),
	(84, '2026-12-17', 'P', 1),
	(85, '2026-12-17', 'P', 1),
	(86, '2026-12-17', 'A', 1),
	(87, '2026-12-17', 'P', 1),
	(88, '2026-12-17', 'P', 1),
	(89, '2026-12-17', 'P', 1),
	(90, '2026-12-17', 'P', 1),
	(1, '2026-12-16', 'P', 1),
	(2, '2026-12-16', 'P', 1),
	(3, '2026-12-16', 'P', 1),
	(4, '2026-12-16', 'P', 1),
	(5, '2026-12-16', 'P', 1),
	(6, '2026-12-16', 'P', 1),
	(7, '2026-12-16', 'P', 1),
	(8, '2026-12-16', 'P', 1),
	(9, '2026-12-16', 'P', 1),
	(10, '2026-12-16', 'A', 1),
	(11, '2026-12-16', 'A', 1),
	(12, '2026-12-16', 'P', 1),
	(13, '2026-12-16', 'P', 1),
	(14, '2026-12-16', 'P', 1),
	(15, '2026-12-16', 'P', 1),
	(16, '2026-12-16', 'A', 1),
	(17, '2026-12-16', 'P', 1),
	(18, '2026-12-16', 'P', 1),
	(19, '2026-12-16', 'P', 1),
	(20, '2026-12-16', 'P', 1),
	(21, '2026-12-16', 'P', 1),
	(22, '2026-12-16', 'P', 1),
	(23, '2026-12-16', 'P', 1),
	(24, '2026-12-16', 'P', 1),
	(25, '2026-12-16', 'A', 1),
	(26, '2026-12-16', 'P', 1),
	(27, '2026-12-16', 'P', 1),
	(28, '2026-12-16', 'A', 1),
	(29, '2026-12-16', 'P', 1),
	(30, '2026-12-16', 'P', 1),
	(31, '2026-12-16', 'P', 1),
	(32, '2026-12-16', 'P', 1),
	(33, '2026-12-16', 'A', 1);
INSERT INTO public.attendance VALUES
	(34, '2026-12-16', 'P', 1),
	(35, '2026-12-16', 'P', 1),
	(36, '2026-12-16', 'P', 1),
	(37, '2026-12-16', 'P', 1),
	(38, '2026-12-16', 'P', 1),
	(39, '2026-12-16', 'P', 1),
	(40, '2026-12-16', 'P', 1),
	(41, '2026-12-16', 'P', 1),
	(42, '2026-12-16', 'P', 1),
	(43, '2026-12-16', 'P', 1),
	(44, '2026-12-16', 'A', 1),
	(45, '2026-12-16', 'P', 1),
	(46, '2026-12-16', 'P', 1),
	(47, '2026-12-16', 'P', 1),
	(48, '2026-12-16', 'P', 1),
	(49, '2026-12-16', 'P', 1),
	(50, '2026-12-16', 'P', 1),
	(51, '2026-12-16', 'P', 1),
	(52, '2026-12-16', 'P', 1),
	(53, '2026-12-16', 'P', 1),
	(54, '2026-12-16', 'P', 1),
	(55, '2026-12-16', 'P', 1),
	(56, '2026-12-16', 'A', 1),
	(57, '2026-12-16', 'P', 1),
	(58, '2026-12-16', 'P', 1),
	(59, '2026-12-16', 'P', 1),
	(60, '2026-12-16', 'P', 1),
	(61, '2026-12-16', 'P', 1),
	(62, '2026-12-16', 'P', 1),
	(63, '2026-12-16', 'P', 1),
	(64, '2026-12-16', 'A', 1),
	(65, '2026-12-16', 'A', 1),
	(66, '2026-12-16', 'P', 1),
	(67, '2026-12-16', 'P', 1),
	(68, '2026-12-16', 'P', 1),
	(69, '2026-12-16', 'P', 1),
	(70, '2026-12-16', 'P', 1),
	(71, '2026-12-16', 'P', 1),
	(72, '2026-12-16', 'P', 1),
	(73, '2026-12-16', 'P', 1),
	(74, '2026-12-16', 'P', 1),
	(75, '2026-12-16', 'P', 1),
	(76, '2026-12-16', 'P', 1),
	(77, '2026-12-16', 'A', 1),
	(78, '2026-12-16', 'P', 1),
	(79, '2026-12-16', 'P', 1),
	(80, '2026-12-16', 'P', 1),
	(81, '2026-12-16', 'P', 1),
	(82, '2026-12-16', 'P', 1),
	(83, '2026-12-16', 'P', 1);
INSERT INTO public.attendance VALUES
	(84, '2026-12-16', 'P', 1),
	(85, '2026-12-16', 'P', 1),
	(86, '2026-12-16', 'P', 1),
	(87, '2026-12-16', 'P', 1),
	(88, '2026-12-16', 'P', 1),
	(89, '2026-12-16', 'P', 1),
	(90, '2026-12-16', 'P', 1),
	(1, '2026-12-15', 'P', 1),
	(2, '2026-12-15', 'P', 1),
	(3, '2026-12-15', 'P', 1),
	(4, '2026-12-15', 'P', 1),
	(5, '2026-12-15', 'P', 1),
	(6, '2026-12-15', 'P', 1),
	(7, '2026-12-15', 'P', 1),
	(8, '2026-12-15', 'P', 1),
	(9, '2026-12-15', 'P', 1),
	(10, '2026-12-15', 'P', 1),
	(11, '2026-12-15', 'P', 1),
	(12, '2026-12-15', 'P', 1),
	(13, '2026-12-15', 'P', 1),
	(14, '2026-12-15', 'P', 1),
	(15, '2026-12-15', 'P', 1),
	(16, '2026-12-15', 'P', 1),
	(17, '2026-12-15', 'P', 1),
	(18, '2026-12-15', 'P', 1),
	(19, '2026-12-15', 'P', 1),
	(20, '2026-12-15', 'P', 1),
	(21, '2026-12-15', 'P', 1),
	(22, '2026-12-15', 'P', 1),
	(23, '2026-12-15', 'P', 1),
	(24, '2026-12-15', 'P', 1),
	(25, '2026-12-15', 'P', 1),
	(26, '2026-12-15', 'P', 1),
	(27, '2026-12-15', 'P', 1),
	(28, '2026-12-15', 'P', 1),
	(29, '2026-12-15', 'P', 1),
	(30, '2026-12-15', 'P', 1),
	(31, '2026-12-15', 'P', 1),
	(32, '2026-12-15', 'P', 1),
	(33, '2026-12-15', 'A', 1),
	(34, '2026-12-15', 'P', 1),
	(35, '2026-12-15', 'P', 1),
	(36, '2026-12-15', 'P', 1),
	(37, '2026-12-15', 'P', 1),
	(38, '2026-12-15', 'P', 1),
	(39, '2026-12-15', 'P', 1),
	(40, '2026-12-15', 'P', 1),
	(41, '2026-12-15', 'P', 1),
	(42, '2026-12-15', 'P', 1),
	(43, '2026-12-15', 'P', 1);
INSERT INTO public.attendance VALUES
	(44, '2026-12-15', 'P', 1),
	(45, '2026-12-15', 'A', 1),
	(46, '2026-12-15', 'P', 1),
	(47, '2026-12-15', 'P', 1),
	(48, '2026-12-15', 'P', 1),
	(49, '2026-12-15', 'P', 1),
	(50, '2026-12-15', 'P', 1),
	(51, '2026-12-15', 'P', 1),
	(52, '2026-12-15', 'P', 1),
	(53, '2026-12-15', 'P', 1),
	(54, '2026-12-15', 'P', 1),
	(55, '2026-12-15', 'A', 1),
	(56, '2026-12-15', 'P', 1),
	(57, '2026-12-15', 'P', 1),
	(58, '2026-12-15', 'P', 1),
	(59, '2026-12-15', 'P', 1),
	(60, '2026-12-15', 'P', 1),
	(61, '2026-12-15', 'P', 1),
	(62, '2026-12-15', 'P', 1),
	(63, '2026-12-15', 'P', 1),
	(64, '2026-12-15', 'P', 1),
	(65, '2026-12-15', 'P', 1),
	(66, '2026-12-15', 'A', 1),
	(67, '2026-12-15', 'A', 1),
	(68, '2026-12-15', 'A', 1),
	(69, '2026-12-15', 'P', 1),
	(70, '2026-12-15', 'P', 1),
	(71, '2026-12-15', 'P', 1),
	(72, '2026-12-15', 'P', 1),
	(73, '2026-12-15', 'P', 1),
	(74, '2026-12-15', 'P', 1),
	(75, '2026-12-15', 'P', 1),
	(76, '2026-12-15', 'P', 1),
	(77, '2026-12-15', 'A', 1),
	(78, '2026-12-15', 'P', 1),
	(79, '2026-12-15', 'P', 1),
	(80, '2026-12-15', 'P', 1),
	(81, '2026-12-15', 'P', 1),
	(82, '2026-12-15', 'P', 1),
	(83, '2026-12-15', 'P', 1),
	(84, '2026-12-15', 'P', 1),
	(85, '2026-12-15', 'P', 1),
	(86, '2026-12-15', 'P', 1),
	(87, '2026-12-15', 'P', 1),
	(88, '2026-12-15', 'A', 1),
	(89, '2026-12-15', 'P', 1),
	(90, '2026-12-15', 'P', 1),
	(1, '2026-12-14', 'P', 1),
	(2, '2026-12-14', 'P', 1),
	(3, '2026-12-14', 'P', 1);
INSERT INTO public.attendance VALUES
	(4, '2026-12-14', 'P', 1),
	(5, '2026-12-14', 'P', 1),
	(6, '2026-12-14', 'P', 1),
	(7, '2026-12-14', 'P', 1),
	(8, '2026-12-14', 'P', 1),
	(9, '2026-12-14', 'P', 1),
	(10, '2026-12-14', 'P', 1),
	(11, '2026-12-14', 'A', 1),
	(12, '2026-12-14', 'P', 1),
	(13, '2026-12-14', 'P', 1),
	(14, '2026-12-14', 'P', 1),
	(15, '2026-12-14', 'P', 1),
	(16, '2026-12-14', 'P', 1),
	(17, '2026-12-14', 'P', 1),
	(18, '2026-12-14', 'P', 1),
	(19, '2026-12-14', 'P', 1),
	(20, '2026-12-14', 'P', 1),
	(21, '2026-12-14', 'A', 1),
	(22, '2026-12-14', 'P', 1),
	(23, '2026-12-14', 'P', 1),
	(24, '2026-12-14', 'P', 1),
	(25, '2026-12-14', 'P', 1),
	(26, '2026-12-14', 'P', 1),
	(27, '2026-12-14', 'P', 1),
	(28, '2026-12-14', 'P', 1),
	(29, '2026-12-14', 'P', 1),
	(30, '2026-12-14', 'P', 1),
	(31, '2026-12-14', 'P', 1),
	(32, '2026-12-14', 'P', 1),
	(33, '2026-12-14', 'P', 1),
	(34, '2026-12-14', 'P', 1),
	(35, '2026-12-14', 'P', 1),
	(36, '2026-12-14', 'P', 1),
	(37, '2026-12-14', 'P', 1),
	(38, '2026-12-14', 'P', 1),
	(39, '2026-12-14', 'P', 1),
	(40, '2026-12-14', 'P', 1),
	(41, '2026-12-14', 'P', 1),
	(42, '2026-12-14', 'P', 1),
	(43, '2026-12-14', 'P', 1),
	(44, '2026-12-14', 'A', 1),
	(45, '2026-12-14', 'P', 1),
	(46, '2026-12-14', 'P', 1),
	(47, '2026-12-14', 'P', 1),
	(48, '2026-12-14', 'P', 1),
	(49, '2026-12-14', 'P', 1),
	(50, '2026-12-14', 'P', 1),
	(51, '2026-12-14', 'P', 1),
	(52, '2026-12-14', 'P', 1),
	(53, '2026-12-14', 'P', 1);
INSERT INTO public.attendance VALUES
	(54, '2026-12-14', 'P', 1),
	(55, '2026-12-14', 'P', 1),
	(56, '2026-12-14', 'P', 1),
	(57, '2026-12-14', 'P', 1),
	(58, '2026-12-14', 'A', 1),
	(59, '2026-12-14', 'P', 1),
	(60, '2026-12-14', 'A', 1),
	(61, '2026-12-14', 'P', 1),
	(62, '2026-12-14', 'P', 1),
	(63, '2026-12-14', 'P', 1),
	(64, '2026-12-14', 'P', 1),
	(65, '2026-12-14', 'P', 1),
	(66, '2026-12-14', 'A', 1),
	(67, '2026-12-14', 'P', 1),
	(68, '2026-12-14', 'P', 1),
	(69, '2026-12-14', 'P', 1),
	(70, '2026-12-14', 'P', 1),
	(71, '2026-12-14', 'P', 1),
	(72, '2026-12-14', 'P', 1),
	(73, '2026-12-14', 'P', 1),
	(74, '2026-12-14', 'P', 1),
	(75, '2026-12-14', 'P', 1),
	(76, '2026-12-14', 'P', 1),
	(77, '2026-12-14', 'A', 1),
	(78, '2026-12-14', 'P', 1),
	(79, '2026-12-14', 'P', 1),
	(80, '2026-12-14', 'P', 1),
	(81, '2026-12-14', 'P', 1),
	(82, '2026-12-14', 'P', 1),
	(83, '2026-12-14', 'P', 1),
	(84, '2026-12-14', 'P', 1),
	(85, '2026-12-14', 'P', 1),
	(86, '2026-12-14', 'A', 1),
	(87, '2026-12-14', 'P', 1),
	(88, '2026-12-14', 'A', 1),
	(89, '2026-12-14', 'P', 1),
	(90, '2026-12-14', 'P', 1),
	(1, '2026-12-12', 'P', 1),
	(2, '2026-12-12', 'A', 1),
	(3, '2026-12-12', 'P', 1),
	(4, '2026-12-12', 'P', 1),
	(5, '2026-12-12', 'P', 1),
	(6, '2026-12-12', 'P', 1),
	(7, '2026-12-12', 'P', 1),
	(8, '2026-12-12', 'P', 1),
	(9, '2026-12-12', 'P', 1),
	(10, '2026-12-12', 'P', 1),
	(11, '2026-12-12', 'A', 1),
	(12, '2026-12-12', 'P', 1),
	(13, '2026-12-12', 'P', 1);
INSERT INTO public.attendance VALUES
	(14, '2026-12-12', 'P', 1),
	(15, '2026-12-12', 'P', 1),
	(16, '2026-12-12', 'P', 1),
	(17, '2026-12-12', 'A', 1),
	(18, '2026-12-12', 'P', 1),
	(19, '2026-12-12', 'P', 1),
	(20, '2026-12-12', 'P', 1),
	(21, '2026-12-12', 'P', 1),
	(22, '2026-12-12', 'A', 1),
	(23, '2026-12-12', 'P', 1),
	(24, '2026-12-12', 'P', 1),
	(25, '2026-12-12', 'P', 1),
	(26, '2026-12-12', 'P', 1),
	(27, '2026-12-12', 'P', 1),
	(28, '2026-12-12', 'P', 1),
	(29, '2026-12-12', 'P', 1),
	(30, '2026-12-12', 'P', 1),
	(31, '2026-12-12', 'P', 1),
	(32, '2026-12-12', 'P', 1),
	(33, '2026-12-12', 'P', 1),
	(34, '2026-12-12', 'P', 1),
	(35, '2026-12-12', 'P', 1),
	(36, '2026-12-12', 'P', 1),
	(37, '2026-12-12', 'P', 1),
	(38, '2026-12-12', 'A', 1),
	(39, '2026-12-12', 'P', 1),
	(40, '2026-12-12', 'P', 1),
	(41, '2026-12-12', 'P', 1),
	(42, '2026-12-12', 'P', 1),
	(43, '2026-12-12', 'P', 1),
	(44, '2026-12-12', 'A', 1),
	(45, '2026-12-12', 'P', 1),
	(46, '2026-12-12', 'P', 1),
	(47, '2026-12-12', 'P', 1),
	(48, '2026-12-12', 'A', 1),
	(49, '2026-12-12', 'P', 1),
	(50, '2026-12-12', 'P', 1),
	(51, '2026-12-12', 'P', 1),
	(52, '2026-12-12', 'A', 1),
	(53, '2026-12-12', 'P', 1),
	(54, '2026-12-12', 'P', 1),
	(55, '2026-12-12', 'P', 1),
	(56, '2026-12-12', 'P', 1),
	(57, '2026-12-12', 'P', 1),
	(58, '2026-12-12', 'P', 1),
	(59, '2026-12-12', 'P', 1),
	(60, '2026-12-12', 'P', 1),
	(61, '2026-12-12', 'P', 1),
	(62, '2026-12-12', 'P', 1),
	(63, '2026-12-12', 'P', 1);
INSERT INTO public.attendance VALUES
	(64, '2026-12-12', 'P', 1),
	(65, '2026-12-12', 'P', 1),
	(66, '2026-12-12', 'A', 1),
	(67, '2026-12-12', 'P', 1),
	(68, '2026-12-12', 'P', 1),
	(69, '2026-12-12', 'P', 1),
	(70, '2026-12-12', 'P', 1),
	(71, '2026-12-12', 'P', 1),
	(72, '2026-12-12', 'P', 1),
	(73, '2026-12-12', 'P', 1),
	(74, '2026-12-12', 'P', 1),
	(75, '2026-12-12', 'P', 1),
	(76, '2026-12-12', 'P', 1),
	(77, '2026-12-12', 'A', 1),
	(78, '2026-12-12', 'P', 1),
	(79, '2026-12-12', 'A', 1),
	(80, '2026-12-12', 'P', 1),
	(81, '2026-12-12', 'P', 1),
	(82, '2026-12-12', 'P', 1),
	(83, '2026-12-12', 'A', 1),
	(84, '2026-12-12', 'P', 1),
	(85, '2026-12-12', 'P', 1),
	(86, '2026-12-12', 'P', 1),
	(87, '2026-12-12', 'P', 1),
	(88, '2026-12-12', 'A', 1),
	(89, '2026-12-12', 'A', 1),
	(90, '2026-12-12', 'P', 1),
	(1, '2026-12-11', 'P', 1),
	(2, '2026-12-11', 'P', 1),
	(3, '2026-12-11', 'P', 1),
	(4, '2026-12-11', 'A', 1),
	(5, '2026-12-11', 'P', 1),
	(6, '2026-12-11', 'P', 1),
	(7, '2026-12-11', 'P', 1),
	(8, '2026-12-11', 'P', 1),
	(9, '2026-12-11', 'P', 1),
	(10, '2026-12-11', 'P', 1),
	(11, '2026-12-11', 'A', 1),
	(12, '2026-12-11', 'P', 1),
	(13, '2026-12-11', 'P', 1),
	(14, '2026-12-11', 'P', 1),
	(15, '2026-12-11', 'P', 1),
	(16, '2026-12-11', 'P', 1),
	(17, '2026-12-11', 'P', 1),
	(18, '2026-12-11', 'P', 1),
	(19, '2026-12-11', 'P', 1),
	(20, '2026-12-11', 'P', 1),
	(21, '2026-12-11', 'P', 1),
	(22, '2026-12-11', 'A', 1),
	(23, '2026-12-11', 'P', 1);
INSERT INTO public.attendance VALUES
	(24, '2026-12-11', 'P', 1),
	(25, '2026-12-11', 'P', 1),
	(26, '2026-12-11', 'P', 1),
	(27, '2026-12-11', 'A', 1),
	(28, '2026-12-11', 'A', 1),
	(29, '2026-12-11', 'P', 1),
	(30, '2026-12-11', 'P', 1),
	(31, '2026-12-11', 'P', 1),
	(32, '2026-12-11', 'A', 1),
	(33, '2026-12-11', 'A', 1),
	(34, '2026-12-11', 'P', 1),
	(35, '2026-12-11', 'P', 1),
	(36, '2026-12-11', 'P', 1),
	(37, '2026-12-11', 'P', 1),
	(38, '2026-12-11', 'P', 1),
	(39, '2026-12-11', 'A', 1),
	(40, '2026-12-11', 'P', 1),
	(41, '2026-12-11', 'P', 1),
	(42, '2026-12-11', 'P', 1),
	(43, '2026-12-11', 'P', 1),
	(44, '2026-12-11', 'P', 1),
	(45, '2026-12-11', 'P', 1),
	(46, '2026-12-11', 'P', 1),
	(47, '2026-12-11', 'P', 1),
	(48, '2026-12-11', 'P', 1),
	(49, '2026-12-11', 'P', 1),
	(50, '2026-12-11', 'P', 1),
	(51, '2026-12-11', 'P', 1),
	(52, '2026-12-11', 'P', 1),
	(53, '2026-12-11', 'P', 1),
	(54, '2026-12-11', 'P', 1),
	(55, '2026-12-11', 'A', 1),
	(56, '2026-12-11', 'P', 1),
	(57, '2026-12-11', 'P', 1),
	(58, '2026-12-11', 'P', 1),
	(59, '2026-12-11', 'P', 1),
	(60, '2026-12-11', 'P', 1),
	(61, '2026-12-11', 'P', 1),
	(62, '2026-12-11', 'P', 1),
	(63, '2026-12-11', 'P', 1),
	(64, '2026-12-11', 'P', 1),
	(65, '2026-12-11', 'P', 1),
	(66, '2026-12-11', 'P', 1),
	(67, '2026-12-11', 'P', 1),
	(68, '2026-12-11', 'P', 1),
	(69, '2026-12-11', 'P', 1),
	(70, '2026-12-11', 'P', 1),
	(71, '2026-12-11', 'P', 1),
	(72, '2026-12-11', 'P', 1),
	(73, '2026-12-11', 'P', 1);
INSERT INTO public.attendance VALUES
	(74, '2026-12-11', 'P', 1),
	(75, '2026-12-11', 'P', 1),
	(76, '2026-12-11', 'A', 1),
	(77, '2026-12-11', 'P', 1),
	(78, '2026-12-11', 'P', 1),
	(79, '2026-12-11', 'P', 1),
	(80, '2026-12-11', 'P', 1),
	(81, '2026-12-11', 'P', 1),
	(82, '2026-12-11', 'P', 1),
	(83, '2026-12-11', 'P', 1),
	(84, '2026-12-11', 'P', 1),
	(85, '2026-12-11', 'P', 1),
	(86, '2026-12-11', 'P', 1),
	(87, '2026-12-11', 'P', 1),
	(88, '2026-12-11', 'P', 1),
	(89, '2026-12-11', 'P', 1),
	(90, '2026-12-11', 'P', 1),
	(1, '2026-12-10', 'P', 1),
	(2, '2026-12-10', 'P', 1),
	(3, '2026-12-10', 'A', 1),
	(4, '2026-12-10', 'P', 1),
	(5, '2026-12-10', 'P', 1),
	(6, '2026-12-10', 'P', 1),
	(7, '2026-12-10', 'P', 1),
	(8, '2026-12-10', 'P', 1),
	(9, '2026-12-10', 'P', 1),
	(10, '2026-12-10', 'P', 1),
	(11, '2026-12-10', 'A', 1),
	(12, '2026-12-10', 'P', 1),
	(13, '2026-12-10', 'P', 1),
	(14, '2026-12-10', 'P', 1),
	(15, '2026-12-10', 'P', 1),
	(16, '2026-12-10', 'P', 1),
	(17, '2026-12-10', 'P', 1),
	(18, '2026-12-10', 'P', 1),
	(19, '2026-12-10', 'A', 1),
	(20, '2026-12-10', 'P', 1),
	(21, '2026-12-10', 'P', 1),
	(22, '2026-12-10', 'P', 1),
	(23, '2026-12-10', 'P', 1),
	(24, '2026-12-10', 'P', 1),
	(25, '2026-12-10', 'P', 1),
	(26, '2026-12-10', 'P', 1),
	(27, '2026-12-10', 'P', 1),
	(28, '2026-12-10', 'P', 1),
	(29, '2026-12-10', 'P', 1),
	(30, '2026-12-10', 'P', 1),
	(31, '2026-12-10', 'A', 1),
	(32, '2026-12-10', 'P', 1),
	(33, '2026-12-10', 'A', 1);
INSERT INTO public.attendance VALUES
	(34, '2026-12-10', 'P', 1),
	(35, '2026-12-10', 'P', 1),
	(36, '2026-12-10', 'P', 1),
	(37, '2026-12-10', 'P', 1),
	(38, '2026-12-10', 'P', 1),
	(39, '2026-12-10', 'P', 1),
	(40, '2026-12-10', 'P', 1),
	(41, '2026-12-10', 'P', 1),
	(42, '2026-12-10', 'P', 1),
	(43, '2026-12-10', 'P', 1),
	(44, '2026-12-10', 'A', 1),
	(45, '2026-12-10', 'P', 1),
	(46, '2026-12-10', 'A', 1),
	(47, '2026-12-10', 'P', 1),
	(48, '2026-12-10', 'P', 1),
	(49, '2026-12-10', 'P', 1),
	(50, '2026-12-10', 'P', 1),
	(51, '2026-12-10', 'P', 1),
	(52, '2026-12-10', 'P', 1),
	(53, '2026-12-10', 'A', 1),
	(54, '2026-12-10', 'P', 1),
	(55, '2026-12-10', 'A', 1),
	(56, '2026-12-10', 'P', 1),
	(57, '2026-12-10', 'P', 1),
	(58, '2026-12-10', 'P', 1),
	(59, '2026-12-10', 'P', 1),
	(60, '2026-12-10', 'P', 1),
	(61, '2026-12-10', 'P', 1),
	(62, '2026-12-10', 'P', 1),
	(63, '2026-12-10', 'P', 1),
	(64, '2026-12-10', 'P', 1),
	(65, '2026-12-10', 'P', 1),
	(66, '2026-12-10', 'A', 1),
	(67, '2026-12-10', 'P', 1),
	(68, '2026-12-10', 'P', 1),
	(69, '2026-12-10', 'P', 1),
	(70, '2026-12-10', 'P', 1),
	(71, '2026-12-10', 'P', 1),
	(72, '2026-12-10', 'P', 1),
	(73, '2026-12-10', 'P', 1),
	(74, '2026-12-10', 'P', 1),
	(75, '2026-12-10', 'P', 1),
	(76, '2026-12-10', 'P', 1),
	(77, '2026-12-10', 'P', 1),
	(78, '2026-12-10', 'P', 1),
	(79, '2026-12-10', 'P', 1),
	(80, '2026-12-10', 'P', 1),
	(81, '2026-12-10', 'P', 1),
	(82, '2026-12-10', 'P', 1),
	(83, '2026-12-10', 'P', 1);
INSERT INTO public.attendance VALUES
	(84, '2026-12-10', 'P', 1),
	(85, '2026-12-10', 'P', 1),
	(86, '2026-12-10', 'P', 1),
	(87, '2026-12-10', 'P', 1),
	(88, '2026-12-10', 'P', 1),
	(89, '2026-12-10', 'A', 1),
	(90, '2026-12-10', 'P', 1),
	(1, '2026-12-09', 'P', 1),
	(2, '2026-12-09', 'P', 1),
	(3, '2026-12-09', 'P', 1),
	(4, '2026-12-09', 'P', 1),
	(5, '2026-12-09', 'P', 1),
	(6, '2026-12-09', 'P', 1),
	(7, '2026-12-09', 'P', 1),
	(8, '2026-12-09', 'P', 1),
	(9, '2026-12-09', 'P', 1),
	(10, '2026-12-09', 'A', 1),
	(11, '2026-12-09', 'A', 1),
	(12, '2026-12-09', 'P', 1),
	(13, '2026-12-09', 'P', 1),
	(14, '2026-12-09', 'P', 1),
	(15, '2026-12-09', 'P', 1),
	(16, '2026-12-09', 'P', 1),
	(17, '2026-12-09', 'P', 1),
	(18, '2026-12-09', 'P', 1),
	(19, '2026-12-09', 'P', 1),
	(20, '2026-12-09', 'P', 1),
	(21, '2026-12-09', 'P', 1),
	(22, '2026-12-09', 'A', 1),
	(23, '2026-12-09', 'P', 1),
	(24, '2026-12-09', 'P', 1),
	(25, '2026-12-09', 'P', 1),
	(26, '2026-12-09', 'A', 1),
	(27, '2026-12-09', 'P', 1),
	(28, '2026-12-09', 'P', 1),
	(29, '2026-12-09', 'P', 1),
	(30, '2026-12-09', 'P', 1),
	(31, '2026-12-09', 'P', 1),
	(32, '2026-12-09', 'P', 1),
	(33, '2026-12-09', 'A', 1),
	(34, '2026-12-09', 'P', 1),
	(35, '2026-12-09', 'P', 1),
	(36, '2026-12-09', 'P', 1),
	(37, '2026-12-09', 'P', 1),
	(38, '2026-12-09', 'A', 1),
	(39, '2026-12-09', 'P', 1),
	(40, '2026-12-09', 'P', 1),
	(41, '2026-12-09', 'P', 1),
	(42, '2026-12-09', 'P', 1),
	(43, '2026-12-09', 'P', 1);
INSERT INTO public.attendance VALUES
	(44, '2026-12-09', 'A', 1),
	(45, '2026-12-09', 'P', 1),
	(46, '2026-12-09', 'P', 1),
	(47, '2026-12-09', 'P', 1),
	(48, '2026-12-09', 'A', 1),
	(49, '2026-12-09', 'P', 1),
	(50, '2026-12-09', 'A', 1),
	(51, '2026-12-09', 'P', 1),
	(52, '2026-12-09', 'P', 1),
	(53, '2026-12-09', 'P', 1),
	(54, '2026-12-09', 'P', 1),
	(55, '2026-12-09', 'A', 1),
	(56, '2026-12-09', 'P', 1),
	(57, '2026-12-09', 'P', 1),
	(58, '2026-12-09', 'P', 1),
	(59, '2026-12-09', 'P', 1),
	(60, '2026-12-09', 'P', 1),
	(61, '2026-12-09', 'P', 1),
	(62, '2026-12-09', 'P', 1),
	(63, '2026-12-09', 'P', 1),
	(64, '2026-12-09', 'P', 1),
	(65, '2026-12-09', 'P', 1),
	(66, '2026-12-09', 'P', 1),
	(67, '2026-12-09', 'P', 1),
	(68, '2026-12-09', 'P', 1),
	(69, '2026-12-09', 'P', 1),
	(70, '2026-12-09', 'P', 1),
	(71, '2026-12-09', 'P', 1),
	(72, '2026-12-09', 'P', 1),
	(73, '2026-12-09', 'P', 1),
	(74, '2026-12-09', 'P', 1),
	(75, '2026-12-09', 'P', 1),
	(76, '2026-12-09', 'A', 1),
	(77, '2026-12-09', 'A', 1),
	(78, '2026-12-09', 'P', 1),
	(79, '2026-12-09', 'P', 1),
	(80, '2026-12-09', 'P', 1),
	(81, '2026-12-09', 'A', 1),
	(82, '2026-12-09', 'P', 1),
	(83, '2026-12-09', 'P', 1),
	(84, '2026-12-09', 'P', 1),
	(85, '2026-12-09', 'P', 1),
	(86, '2026-12-09', 'P', 1),
	(87, '2026-12-09', 'P', 1),
	(88, '2026-12-09', 'A', 1),
	(89, '2026-12-09', 'P', 1),
	(90, '2026-12-09', 'P', 1),
	(1, '2026-12-08', 'P', 1),
	(2, '2026-12-08', 'P', 1),
	(3, '2026-12-08', 'P', 1);
INSERT INTO public.attendance VALUES
	(4, '2026-12-08', 'P', 1),
	(5, '2026-12-08', 'P', 1),
	(6, '2026-12-08', 'P', 1),
	(7, '2026-12-08', 'P', 1),
	(8, '2026-12-08', 'P', 1),
	(9, '2026-12-08', 'A', 1),
	(10, '2026-12-08', 'P', 1),
	(11, '2026-12-08', 'P', 1),
	(12, '2026-12-08', 'P', 1),
	(13, '2026-12-08', 'P', 1),
	(14, '2026-12-08', 'P', 1),
	(15, '2026-12-08', 'P', 1),
	(16, '2026-12-08', 'P', 1),
	(17, '2026-12-08', 'P', 1),
	(18, '2026-12-08', 'P', 1),
	(19, '2026-12-08', 'P', 1),
	(20, '2026-12-08', 'P', 1),
	(21, '2026-12-08', 'P', 1),
	(22, '2026-12-08', 'P', 1),
	(23, '2026-12-08', 'P', 1),
	(24, '2026-12-08', 'P', 1),
	(25, '2026-12-08', 'P', 1),
	(26, '2026-12-08', 'P', 1),
	(27, '2026-12-08', 'P', 1),
	(28, '2026-12-08', 'P', 1),
	(29, '2026-12-08', 'P', 1),
	(30, '2026-12-08', 'P', 1),
	(31, '2026-12-08', 'P', 1),
	(32, '2026-12-08', 'P', 1),
	(33, '2026-12-08', 'P', 1),
	(34, '2026-12-08', 'P', 1),
	(35, '2026-12-08', 'P', 1),
	(36, '2026-12-08', 'P', 1),
	(37, '2026-12-08', 'P', 1),
	(38, '2026-12-08', 'P', 1),
	(39, '2026-12-08', 'P', 1),
	(40, '2026-12-08', 'P', 1),
	(41, '2026-12-08', 'P', 1),
	(42, '2026-12-08', 'P', 1),
	(43, '2026-12-08', 'P', 1),
	(44, '2026-12-08', 'P', 1),
	(45, '2026-12-08', 'P', 1),
	(46, '2026-12-08', 'P', 1),
	(47, '2026-12-08', 'P', 1),
	(48, '2026-12-08', 'P', 1),
	(49, '2026-12-08', 'P', 1),
	(50, '2026-12-08', 'P', 1),
	(51, '2026-12-08', 'P', 1),
	(52, '2026-12-08', 'P', 1),
	(53, '2026-12-08', 'P', 1);
INSERT INTO public.attendance VALUES
	(54, '2026-12-08', 'P', 1),
	(55, '2026-12-08', 'P', 1),
	(56, '2026-12-08', 'P', 1),
	(57, '2026-12-08', 'P', 1),
	(58, '2026-12-08', 'P', 1),
	(59, '2026-12-08', 'P', 1),
	(60, '2026-12-08', 'P', 1),
	(61, '2026-12-08', 'P', 1),
	(62, '2026-12-08', 'P', 1),
	(63, '2026-12-08', 'P', 1),
	(64, '2026-12-08', 'P', 1),
	(65, '2026-12-08', 'P', 1),
	(66, '2026-12-08', 'P', 1),
	(67, '2026-12-08', 'P', 1),
	(68, '2026-12-08', 'P', 1),
	(69, '2026-12-08', 'P', 1),
	(70, '2026-12-08', 'P', 1),
	(71, '2026-12-08', 'A', 1),
	(72, '2026-12-08', 'P', 1),
	(73, '2026-12-08', 'P', 1),
	(74, '2026-12-08', 'P', 1),
	(75, '2026-12-08', 'P', 1),
	(76, '2026-12-08', 'P', 1),
	(77, '2026-12-08', 'A', 1),
	(78, '2026-12-08', 'P', 1),
	(79, '2026-12-08', 'P', 1),
	(80, '2026-12-08', 'P', 1),
	(81, '2026-12-08', 'P', 1),
	(82, '2026-12-08', 'P', 1),
	(83, '2026-12-08', 'P', 1),
	(84, '2026-12-08', 'P', 1),
	(85, '2026-12-08', 'P', 1),
	(86, '2026-12-08', 'P', 1),
	(87, '2026-12-08', 'P', 1),
	(88, '2026-12-08', 'P', 1),
	(89, '2026-12-08', 'P', 1),
	(90, '2026-12-08', 'P', 1),
	(1, '2026-12-07', 'P', 1),
	(2, '2026-12-07', 'P', 1),
	(3, '2026-12-07', 'P', 1),
	(4, '2026-12-07', 'P', 1),
	(5, '2026-12-07', 'P', 1),
	(6, '2026-12-07', 'P', 1),
	(7, '2026-12-07', 'P', 1),
	(8, '2026-12-07', 'P', 1),
	(9, '2026-12-07', 'P', 1),
	(10, '2026-12-07', 'P', 1),
	(11, '2026-12-07', 'P', 1),
	(12, '2026-12-07', 'P', 1),
	(13, '2026-12-07', 'P', 1);
INSERT INTO public.attendance VALUES
	(14, '2026-12-07', 'P', 1),
	(15, '2026-12-07', 'P', 1),
	(16, '2026-12-07', 'A', 1),
	(17, '2026-12-07', 'P', 1),
	(18, '2026-12-07', 'P', 1),
	(19, '2026-12-07', 'P', 1),
	(20, '2026-12-07', 'P', 1),
	(21, '2026-12-07', 'P', 1),
	(22, '2026-12-07', 'A', 1),
	(23, '2026-12-07', 'P', 1),
	(24, '2026-12-07', 'P', 1),
	(25, '2026-12-07', 'P', 1),
	(26, '2026-12-07', 'P', 1),
	(27, '2026-12-07', 'P', 1),
	(28, '2026-12-07', 'P', 1),
	(29, '2026-12-07', 'P', 1),
	(30, '2026-12-07', 'P', 1),
	(31, '2026-12-07', 'P', 1),
	(32, '2026-12-07', 'P', 1),
	(33, '2026-12-07', 'P', 1),
	(34, '2026-12-07', 'P', 1),
	(35, '2026-12-07', 'A', 1),
	(36, '2026-12-07', 'P', 1),
	(37, '2026-12-07', 'P', 1),
	(38, '2026-12-07', 'P', 1),
	(39, '2026-12-07', 'P', 1),
	(40, '2026-12-07', 'P', 1),
	(41, '2026-12-07', 'P', 1),
	(42, '2026-12-07', 'P', 1),
	(43, '2026-12-07', 'P', 1),
	(44, '2026-12-07', 'A', 1),
	(45, '2026-12-07', 'P', 1),
	(46, '2026-12-07', 'P', 1),
	(47, '2026-12-07', 'P', 1),
	(48, '2026-12-07', 'P', 1),
	(49, '2026-12-07', 'P', 1),
	(50, '2026-12-07', 'P', 1),
	(51, '2026-12-07', 'P', 1),
	(52, '2026-12-07', 'P', 1),
	(53, '2026-12-07', 'P', 1),
	(54, '2026-12-07', 'P', 1),
	(55, '2026-12-07', 'A', 1),
	(56, '2026-12-07', 'P', 1),
	(57, '2026-12-07', 'P', 1),
	(58, '2026-12-07', 'P', 1),
	(59, '2026-12-07', 'P', 1),
	(60, '2026-12-07', 'P', 1),
	(61, '2026-12-07', 'P', 1),
	(62, '2026-12-07', 'P', 1),
	(63, '2026-12-07', 'P', 1);
INSERT INTO public.attendance VALUES
	(64, '2026-12-07', 'P', 1),
	(65, '2026-12-07', 'P', 1),
	(66, '2026-12-07', 'A', 1),
	(67, '2026-12-07', 'P', 1),
	(68, '2026-12-07', 'P', 1),
	(69, '2026-12-07', 'P', 1),
	(70, '2026-12-07', 'P', 1),
	(71, '2026-12-07', 'P', 1),
	(72, '2026-12-07', 'P', 1),
	(73, '2026-12-07', 'P', 1),
	(74, '2026-12-07', 'P', 1),
	(75, '2026-12-07', 'P', 1),
	(76, '2026-12-07', 'P', 1),
	(77, '2026-12-07', 'A', 1),
	(78, '2026-12-07', 'P', 1),
	(79, '2026-12-07', 'P', 1),
	(80, '2026-12-07', 'P', 1),
	(81, '2026-12-07', 'A', 1),
	(82, '2026-12-07', 'P', 1),
	(83, '2026-12-07', 'P', 1),
	(84, '2026-12-07', 'P', 1),
	(85, '2026-12-07', 'P', 1),
	(86, '2026-12-07', 'P', 1),
	(87, '2026-12-07', 'P', 1),
	(88, '2026-12-07', 'P', 1),
	(89, '2026-12-07', 'P', 1),
	(90, '2026-12-07', 'P', 1),
	(1, '2026-12-05', 'P', 1),
	(2, '2026-12-05', 'P', 1),
	(3, '2026-12-05', 'P', 1),
	(4, '2026-12-05', 'P', 1),
	(5, '2026-12-05', 'P', 1),
	(6, '2026-12-05', 'P', 1),
	(7, '2026-12-05', 'P', 1),
	(8, '2026-12-05', 'P', 1),
	(9, '2026-12-05', 'P', 1),
	(10, '2026-12-05', 'P', 1),
	(11, '2026-12-05', 'A', 1),
	(12, '2026-12-05', 'A', 1),
	(13, '2026-12-05', 'P', 1),
	(14, '2026-12-05', 'P', 1),
	(15, '2026-12-05', 'P', 1),
	(16, '2026-12-05', 'P', 1),
	(17, '2026-12-05', 'P', 1),
	(18, '2026-12-05', 'A', 1),
	(19, '2026-12-05', 'P', 1),
	(20, '2026-12-05', 'P', 1),
	(21, '2026-12-05', 'P', 1),
	(22, '2026-12-05', 'P', 1),
	(23, '2026-12-05', 'P', 1);
INSERT INTO public.attendance VALUES
	(24, '2026-12-05', 'P', 1),
	(25, '2026-12-05', 'P', 1),
	(26, '2026-12-05', 'P', 1),
	(27, '2026-12-05', 'P', 1),
	(28, '2026-12-05', 'P', 1),
	(29, '2026-12-05', 'P', 1),
	(30, '2026-12-05', 'P', 1),
	(31, '2026-12-05', 'P', 1),
	(32, '2026-12-05', 'P', 1),
	(33, '2026-12-05', 'A', 1),
	(34, '2026-12-05', 'P', 1),
	(35, '2026-12-05', 'P', 1),
	(36, '2026-12-05', 'P', 1),
	(37, '2026-12-05', 'P', 1),
	(38, '2026-12-05', 'P', 1),
	(39, '2026-12-05', 'P', 1),
	(40, '2026-12-05', 'P', 1),
	(41, '2026-12-05', 'P', 1),
	(42, '2026-12-05', 'P', 1),
	(43, '2026-12-05', 'P', 1),
	(44, '2026-12-05', 'A', 1),
	(45, '2026-12-05', 'P', 1),
	(46, '2026-12-05', 'P', 1),
	(47, '2026-12-05', 'P', 1),
	(48, '2026-12-05', 'P', 1),
	(49, '2026-12-05', 'P', 1),
	(50, '2026-12-05', 'P', 1),
	(51, '2026-12-05', 'P', 1),
	(52, '2026-12-05', 'P', 1),
	(53, '2026-12-05', 'P', 1),
	(54, '2026-12-05', 'P', 1),
	(55, '2026-12-05', 'A', 1),
	(56, '2026-12-05', 'P', 1),
	(57, '2026-12-05', 'P', 1),
	(58, '2026-12-05', 'P', 1),
	(59, '2026-12-05', 'P', 1),
	(60, '2026-12-05', 'P', 1),
	(61, '2026-12-05', 'A', 1),
	(62, '2026-12-05', 'P', 1),
	(63, '2026-12-05', 'P', 1),
	(64, '2026-12-05', 'P', 1),
	(65, '2026-12-05', 'P', 1),
	(66, '2026-12-05', 'A', 1),
	(67, '2026-12-05', 'P', 1),
	(68, '2026-12-05', 'P', 1),
	(69, '2026-12-05', 'P', 1),
	(70, '2026-12-05', 'P', 1),
	(71, '2026-12-05', 'P', 1),
	(72, '2026-12-05', 'A', 1),
	(73, '2026-12-05', 'P', 1);
INSERT INTO public.attendance VALUES
	(74, '2026-12-05', 'P', 1),
	(75, '2026-12-05', 'P', 1),
	(76, '2026-12-05', 'P', 1),
	(77, '2026-12-05', 'P', 1),
	(78, '2026-12-05', 'P', 1),
	(79, '2026-12-05', 'P', 1),
	(80, '2026-12-05', 'A', 1),
	(81, '2026-12-05', 'P', 1),
	(82, '2026-12-05', 'P', 1),
	(83, '2026-12-05', 'P', 1),
	(84, '2026-12-05', 'P', 1),
	(85, '2026-12-05', 'A', 1),
	(86, '2026-12-05', 'P', 1),
	(87, '2026-12-05', 'P', 1),
	(88, '2026-12-05', 'P', 1),
	(89, '2026-12-05', 'P', 1),
	(90, '2026-12-05', 'P', 1),
	(1, '2026-12-04', 'P', 1),
	(2, '2026-12-04', 'P', 1),
	(3, '2026-12-04', 'P', 1),
	(4, '2026-12-04', 'A', 1),
	(5, '2026-12-04', 'P', 1),
	(6, '2026-12-04', 'P', 1),
	(7, '2026-12-04', 'P', 1),
	(8, '2026-12-04', 'A', 1),
	(9, '2026-12-04', 'P', 1),
	(10, '2026-12-04', 'P', 1),
	(11, '2026-12-04', 'P', 1),
	(12, '2026-12-04', 'P', 1),
	(13, '2026-12-04', 'P', 1),
	(14, '2026-12-04', 'P', 1),
	(15, '2026-12-04', 'P', 1),
	(16, '2026-12-04', 'P', 1),
	(17, '2026-12-04', 'P', 1),
	(18, '2026-12-04', 'P', 1),
	(19, '2026-12-04', 'P', 1),
	(20, '2026-12-04', 'P', 1),
	(21, '2026-12-04', 'P', 1),
	(22, '2026-12-04', 'A', 1),
	(23, '2026-12-04', 'P', 1),
	(24, '2026-12-04', 'P', 1),
	(25, '2026-12-04', 'P', 1),
	(26, '2026-12-04', 'P', 1),
	(27, '2026-12-04', 'P', 1),
	(28, '2026-12-04', 'P', 1),
	(29, '2026-12-04', 'P', 1),
	(30, '2026-12-04', 'P', 1),
	(31, '2026-12-04', 'P', 1),
	(32, '2026-12-04', 'P', 1),
	(33, '2026-12-04', 'P', 1);
INSERT INTO public.attendance VALUES
	(34, '2026-12-04', 'P', 1),
	(35, '2026-12-04', 'P', 1),
	(36, '2026-12-04', 'P', 1),
	(37, '2026-12-04', 'P', 1),
	(38, '2026-12-04', 'P', 1),
	(39, '2026-12-04', 'P', 1),
	(40, '2026-12-04', 'A', 1),
	(41, '2026-12-04', 'P', 1),
	(42, '2026-12-04', 'P', 1),
	(43, '2026-12-04', 'P', 1),
	(44, '2026-12-04', 'P', 1),
	(45, '2026-12-04', 'P', 1),
	(46, '2026-12-04', 'P', 1),
	(47, '2026-12-04', 'P', 1),
	(48, '2026-12-04', 'P', 1),
	(49, '2026-12-04', 'P', 1),
	(50, '2026-12-04', 'P', 1),
	(51, '2026-12-04', 'P', 1),
	(52, '2026-12-04', 'P', 1),
	(53, '2026-12-04', 'P', 1),
	(54, '2026-12-04', 'P', 1),
	(55, '2026-12-04', 'A', 1),
	(56, '2026-12-04', 'P', 1),
	(57, '2026-12-04', 'P', 1),
	(58, '2026-12-04', 'P', 1),
	(59, '2026-12-04', 'P', 1),
	(60, '2026-12-04', 'P', 1),
	(61, '2026-12-04', 'P', 1),
	(62, '2026-12-04', 'P', 1),
	(63, '2026-12-04', 'P', 1),
	(64, '2026-12-04', 'P', 1),
	(65, '2026-12-04', 'P', 1),
	(66, '2026-12-04', 'A', 1),
	(67, '2026-12-04', 'P', 1),
	(68, '2026-12-04', 'P', 1),
	(69, '2026-12-04', 'P', 1),
	(70, '2026-12-04', 'P', 1),
	(71, '2026-12-04', 'P', 1),
	(72, '2026-12-04', 'P', 1),
	(73, '2026-12-04', 'P', 1),
	(74, '2026-12-04', 'P', 1),
	(75, '2026-12-04', 'P', 1),
	(76, '2026-12-04', 'P', 1),
	(77, '2026-12-04', 'P', 1),
	(78, '2026-12-04', 'P', 1),
	(79, '2026-12-04', 'P', 1),
	(80, '2026-12-04', 'P', 1),
	(81, '2026-12-04', 'P', 1),
	(82, '2026-12-04', 'P', 1),
	(83, '2026-12-04', 'P', 1);
INSERT INTO public.attendance VALUES
	(84, '2026-12-04', 'P', 1),
	(85, '2026-12-04', 'P', 1),
	(86, '2026-12-04', 'A', 1),
	(87, '2026-12-04', 'A', 1),
	(88, '2026-12-04', 'P', 1),
	(89, '2026-12-04', 'P', 1),
	(90, '2026-12-04', 'P', 1),
	(1, '2026-12-03', 'P', 1),
	(2, '2026-12-03', 'P', 1),
	(3, '2026-12-03', 'P', 1),
	(4, '2026-12-03', 'A', 1),
	(5, '2026-12-03', 'A', 1),
	(6, '2026-12-03', 'P', 1),
	(7, '2026-12-03', 'P', 1),
	(8, '2026-12-03', 'P', 1),
	(9, '2026-12-03', 'P', 1),
	(10, '2026-12-03', 'P', 1),
	(11, '2026-12-03', 'A', 1),
	(12, '2026-12-03', 'P', 1),
	(13, '2026-12-03', 'P', 1),
	(14, '2026-12-03', 'P', 1),
	(15, '2026-12-03', 'A', 1),
	(16, '2026-12-03', 'P', 1),
	(17, '2026-12-03', 'A', 1),
	(18, '2026-12-03', 'P', 1),
	(19, '2026-12-03', 'P', 1),
	(20, '2026-12-03', 'P', 1),
	(21, '2026-12-03', 'P', 1),
	(22, '2026-12-03', 'A', 1),
	(23, '2026-12-03', 'P', 1),
	(24, '2026-12-03', 'P', 1),
	(25, '2026-12-03', 'P', 1),
	(26, '2026-12-03', 'P', 1),
	(27, '2026-12-03', 'P', 1),
	(28, '2026-12-03', 'P', 1),
	(29, '2026-12-03', 'P', 1),
	(30, '2026-12-03', 'P', 1),
	(31, '2026-12-03', 'P', 1),
	(32, '2026-12-03', 'P', 1),
	(33, '2026-12-03', 'A', 1),
	(34, '2026-12-03', 'P', 1),
	(35, '2026-12-03', 'P', 1),
	(36, '2026-12-03', 'P', 1),
	(37, '2026-12-03', 'A', 1),
	(38, '2026-12-03', 'P', 1),
	(39, '2026-12-03', 'P', 1),
	(40, '2026-12-03', 'P', 1),
	(41, '2026-12-03', 'P', 1),
	(42, '2026-12-03', 'P', 1),
	(43, '2026-12-03', 'P', 1);
INSERT INTO public.attendance VALUES
	(44, '2026-12-03', 'A', 1),
	(45, '2026-12-03', 'A', 1),
	(46, '2026-12-03', 'A', 1),
	(47, '2026-12-03', 'P', 1),
	(48, '2026-12-03', 'P', 1),
	(49, '2026-12-03', 'P', 1),
	(50, '2026-12-03', 'P', 1),
	(51, '2026-12-03', 'P', 1),
	(52, '2026-12-03', 'P', 1),
	(53, '2026-12-03', 'P', 1),
	(54, '2026-12-03', 'P', 1),
	(55, '2026-12-03', 'P', 1),
	(56, '2026-12-03', 'P', 1),
	(57, '2026-12-03', 'P', 1),
	(58, '2026-12-03', 'P', 1),
	(59, '2026-12-03', 'P', 1),
	(60, '2026-12-03', 'P', 1),
	(61, '2026-12-03', 'P', 1),
	(62, '2026-12-03', 'P', 1),
	(63, '2026-12-03', 'A', 1),
	(64, '2026-12-03', 'P', 1),
	(65, '2026-12-03', 'P', 1),
	(66, '2026-12-03', 'P', 1),
	(67, '2026-12-03', 'P', 1),
	(68, '2026-12-03', 'P', 1),
	(69, '2026-12-03', 'P', 1),
	(70, '2026-12-03', 'P', 1),
	(71, '2026-12-03', 'P', 1),
	(72, '2026-12-03', 'P', 1),
	(73, '2026-12-03', 'P', 1),
	(74, '2026-12-03', 'P', 1),
	(75, '2026-12-03', 'P', 1),
	(76, '2026-12-03', 'P', 1),
	(77, '2026-12-03', 'P', 1),
	(78, '2026-12-03', 'P', 1),
	(79, '2026-12-03', 'P', 1),
	(80, '2026-12-03', 'P', 1),
	(81, '2026-12-03', 'P', 1),
	(82, '2026-12-03', 'P', 1),
	(83, '2026-12-03', 'P', 1),
	(84, '2026-12-03', 'A', 1),
	(85, '2026-12-03', 'P', 1),
	(86, '2026-12-03', 'P', 1),
	(87, '2026-12-03', 'P', 1),
	(88, '2026-12-03', 'P', 1),
	(89, '2026-12-03', 'P', 1),
	(90, '2026-12-03', 'P', 1),
	(1, '2026-12-02', 'P', 1),
	(2, '2026-12-02', 'P', 1),
	(3, '2026-12-02', 'P', 1);
INSERT INTO public.attendance VALUES
	(4, '2026-12-02', 'P', 1),
	(5, '2026-12-02', 'P', 1),
	(6, '2026-12-02', 'P', 1),
	(7, '2026-12-02', 'A', 1),
	(8, '2026-12-02', 'P', 1),
	(9, '2026-12-02', 'P', 1),
	(10, '2026-12-02', 'P', 1),
	(11, '2026-12-02', 'A', 1),
	(12, '2026-12-02', 'P', 1),
	(13, '2026-12-02', 'P', 1),
	(14, '2026-12-02', 'P', 1),
	(15, '2026-12-02', 'P', 1),
	(16, '2026-12-02', 'P', 1),
	(17, '2026-12-02', 'P', 1),
	(18, '2026-12-02', 'P', 1),
	(19, '2026-12-02', 'P', 1),
	(20, '2026-12-02', 'P', 1),
	(21, '2026-12-02', 'P', 1),
	(22, '2026-12-02', 'P', 1),
	(23, '2026-12-02', 'A', 1),
	(24, '2026-12-02', 'P', 1),
	(25, '2026-12-02', 'P', 1),
	(26, '2026-12-02', 'P', 1),
	(27, '2026-12-02', 'P', 1),
	(28, '2026-12-02', 'P', 1),
	(29, '2026-12-02', 'A', 1),
	(30, '2026-12-02', 'P', 1),
	(31, '2026-12-02', 'P', 1),
	(32, '2026-12-02', 'P', 1),
	(33, '2026-12-02', 'P', 1),
	(34, '2026-12-02', 'P', 1),
	(35, '2026-12-02', 'P', 1),
	(36, '2026-12-02', 'P', 1),
	(37, '2026-12-02', 'P', 1),
	(38, '2026-12-02', 'P', 1),
	(39, '2026-12-02', 'P', 1),
	(40, '2026-12-02', 'P', 1),
	(41, '2026-12-02', 'P', 1),
	(42, '2026-12-02', 'P', 1),
	(43, '2026-12-02', 'P', 1),
	(44, '2026-12-02', 'A', 1),
	(45, '2026-12-02', 'A', 1),
	(46, '2026-12-02', 'P', 1),
	(47, '2026-12-02', 'P', 1),
	(48, '2026-12-02', 'P', 1),
	(49, '2026-12-02', 'P', 1),
	(50, '2026-12-02', 'P', 1),
	(51, '2026-12-02', 'P', 1),
	(52, '2026-12-02', 'P', 1),
	(53, '2026-12-02', 'P', 1);
INSERT INTO public.attendance VALUES
	(54, '2026-12-02', 'P', 1),
	(55, '2026-12-02', 'A', 1),
	(56, '2026-12-02', 'P', 1),
	(57, '2026-12-02', 'P', 1),
	(58, '2026-12-02', 'P', 1),
	(59, '2026-12-02', 'P', 1),
	(60, '2026-12-02', 'P', 1),
	(61, '2026-12-02', 'P', 1),
	(62, '2026-12-02', 'P', 1),
	(63, '2026-12-02', 'P', 1),
	(64, '2026-12-02', 'P', 1),
	(65, '2026-12-02', 'P', 1),
	(66, '2026-12-02', 'P', 1),
	(67, '2026-12-02', 'P', 1),
	(68, '2026-12-02', 'P', 1),
	(69, '2026-12-02', 'P', 1),
	(70, '2026-12-02', 'P', 1),
	(71, '2026-12-02', 'P', 1),
	(72, '2026-12-02', 'P', 1),
	(73, '2026-12-02', 'P', 1),
	(74, '2026-12-02', 'P', 1),
	(75, '2026-12-02', 'P', 1),
	(76, '2026-12-02', 'P', 1),
	(77, '2026-12-02', 'A', 1),
	(78, '2026-12-02', 'P', 1),
	(79, '2026-12-02', 'P', 1),
	(80, '2026-12-02', 'P', 1),
	(81, '2026-12-02', 'P', 1),
	(82, '2026-12-02', 'P', 1),
	(83, '2026-12-02', 'P', 1),
	(84, '2026-12-02', 'P', 1),
	(85, '2026-12-02', 'P', 1),
	(86, '2026-12-02', 'A', 1),
	(87, '2026-12-02', 'P', 1),
	(88, '2026-12-02', 'A', 1),
	(89, '2026-12-02', 'P', 1),
	(90, '2026-12-02', 'P', 1),
	(1, '2026-12-01', 'P', 1),
	(2, '2026-12-01', 'P', 1),
	(3, '2026-12-01', 'P', 1),
	(4, '2026-12-01', 'P', 1),
	(5, '2026-12-01', 'P', 1),
	(6, '2026-12-01', 'P', 1),
	(7, '2026-12-01', 'P', 1),
	(8, '2026-12-01', 'P', 1),
	(9, '2026-12-01', 'P', 1),
	(10, '2026-12-01', 'P', 1),
	(11, '2026-12-01', 'A', 1),
	(12, '2026-12-01', 'P', 1),
	(13, '2026-12-01', 'P', 1);
INSERT INTO public.attendance VALUES
	(14, '2026-12-01', 'A', 1),
	(15, '2026-12-01', 'P', 1),
	(16, '2026-12-01', 'P', 1),
	(17, '2026-12-01', 'P', 1),
	(18, '2026-12-01', 'P', 1),
	(19, '2026-12-01', 'P', 1),
	(20, '2026-12-01', 'P', 1),
	(21, '2026-12-01', 'P', 1),
	(22, '2026-12-01', 'P', 1),
	(23, '2026-12-01', 'P', 1),
	(24, '2026-12-01', 'P', 1),
	(25, '2026-12-01', 'A', 1),
	(26, '2026-12-01', 'P', 1),
	(27, '2026-12-01', 'P', 1),
	(28, '2026-12-01', 'P', 1),
	(29, '2026-12-01', 'A', 1),
	(30, '2026-12-01', 'P', 1),
	(31, '2026-12-01', 'P', 1),
	(32, '2026-12-01', 'P', 1),
	(33, '2026-12-01', 'P', 1),
	(34, '2026-12-01', 'P', 1),
	(35, '2026-12-01', 'P', 1),
	(36, '2026-12-01', 'A', 1),
	(37, '2026-12-01', 'P', 1),
	(38, '2026-12-01', 'P', 1),
	(39, '2026-12-01', 'P', 1),
	(40, '2026-12-01', 'P', 1),
	(41, '2026-12-01', 'P', 1),
	(42, '2026-12-01', 'P', 1),
	(43, '2026-12-01', 'P', 1),
	(44, '2026-12-01', 'P', 1),
	(45, '2026-12-01', 'P', 1),
	(46, '2026-12-01', 'P', 1),
	(47, '2026-12-01', 'P', 1),
	(48, '2026-12-01', 'P', 1),
	(49, '2026-12-01', 'P', 1),
	(50, '2026-12-01', 'P', 1),
	(51, '2026-12-01', 'A', 1),
	(52, '2026-12-01', 'P', 1),
	(53, '2026-12-01', 'P', 1),
	(54, '2026-12-01', 'P', 1),
	(55, '2026-12-01', 'A', 1),
	(56, '2026-12-01', 'P', 1),
	(57, '2026-12-01', 'P', 1),
	(58, '2026-12-01', 'P', 1),
	(59, '2026-12-01', 'P', 1),
	(60, '2026-12-01', 'P', 1),
	(61, '2026-12-01', 'P', 1),
	(62, '2026-12-01', 'P', 1),
	(63, '2026-12-01', 'P', 1);
INSERT INTO public.attendance VALUES
	(64, '2026-12-01', 'P', 1),
	(65, '2026-12-01', 'P', 1),
	(66, '2026-12-01', 'P', 1),
	(67, '2026-12-01', 'P', 1),
	(68, '2026-12-01', 'P', 1),
	(69, '2026-12-01', 'P', 1),
	(70, '2026-12-01', 'P', 1),
	(71, '2026-12-01', 'P', 1),
	(72, '2026-12-01', 'P', 1),
	(73, '2026-12-01', 'P', 1),
	(74, '2026-12-01', 'P', 1),
	(75, '2026-12-01', 'P', 1),
	(76, '2026-12-01', 'P', 1),
	(77, '2026-12-01', 'P', 1),
	(78, '2026-12-01', 'A', 1),
	(79, '2026-12-01', 'P', 1),
	(80, '2026-12-01', 'P', 1),
	(81, '2026-12-01', 'P', 1),
	(82, '2026-12-01', 'P', 1),
	(83, '2026-12-01', 'A', 1),
	(84, '2026-12-01', 'P', 1),
	(85, '2026-12-01', 'P', 1),
	(86, '2026-12-01', 'P', 1),
	(87, '2026-12-01', 'P', 1),
	(88, '2026-12-01', 'A', 1),
	(89, '2026-12-01', 'P', 1),
	(90, '2026-12-01', 'P', 1),
	(105, '2026-12-30', 'P', 3),
	(106, '2026-12-30', 'P', 3),
	(107, '2026-12-30', 'P', 3),
	(108, '2026-12-30', 'P', 3),
	(109, '2026-12-30', 'P', 3),
	(110, '2026-12-30', 'P', 3),
	(111, '2026-12-30', 'P', 3),
	(112, '2026-12-30', 'A', 3),
	(113, '2026-12-30', 'A', 3),
	(114, '2026-12-30', 'P', 3),
	(115, '2026-12-30', 'P', 3),
	(116, '2026-12-30', 'P', 3),
	(117, '2026-12-30', 'P', 3),
	(118, '2026-12-30', 'P', 3),
	(119, '2026-12-30', 'P', 3),
	(120, '2026-12-30', 'A', 3),
	(121, '2026-12-30', 'A', 3),
	(122, '2026-12-30', 'P', 3),
	(123, '2026-12-30', 'P', 3),
	(124, '2026-12-30', 'P', 3),
	(125, '2026-12-30', 'P', 3),
	(126, '2026-12-30', 'P', 3),
	(127, '2026-12-30', 'P', 3);
INSERT INTO public.attendance VALUES
	(128, '2026-12-30', 'P', 3),
	(129, '2026-12-30', 'P', 3),
	(130, '2026-12-30', 'A', 3),
	(131, '2026-12-30', 'P', 3),
	(132, '2026-12-30', 'P', 3),
	(133, '2026-12-30', 'P', 3),
	(134, '2026-12-30', 'P', 3),
	(135, '2026-12-30', 'P', 3),
	(136, '2026-12-30', 'P', 3),
	(137, '2026-12-30', 'P', 3),
	(138, '2026-12-30', 'P', 3),
	(139, '2026-12-30', 'P', 3),
	(140, '2026-12-30', 'P', 3),
	(105, '2026-12-29', 'P', 3),
	(106, '2026-12-29', 'P', 3),
	(107, '2026-12-29', 'A', 3),
	(108, '2026-12-29', 'P', 3),
	(109, '2026-12-29', 'P', 3),
	(110, '2026-12-29', 'A', 3),
	(111, '2026-12-29', 'P', 3),
	(112, '2026-12-29', 'P', 3),
	(113, '2026-12-29', 'A', 3),
	(114, '2026-12-29', 'P', 3),
	(115, '2026-12-29', 'P', 3),
	(116, '2026-12-29', 'P', 3),
	(117, '2026-12-29', 'P', 3),
	(118, '2026-12-29', 'P', 3),
	(119, '2026-12-29', 'P', 3),
	(120, '2026-12-29', 'P', 3),
	(121, '2026-12-29', 'A', 3),
	(122, '2026-12-29', 'A', 3),
	(123, '2026-12-29', 'P', 3),
	(124, '2026-12-29', 'P', 3),
	(125, '2026-12-29', 'P', 3),
	(126, '2026-12-29', 'A', 3),
	(127, '2026-12-29', 'P', 3),
	(128, '2026-12-29', 'P', 3),
	(129, '2026-12-29', 'P', 3),
	(130, '2026-12-29', 'P', 3),
	(131, '2026-12-29', 'P', 3),
	(132, '2026-12-29', 'A', 3),
	(133, '2026-12-29', 'A', 3),
	(134, '2026-12-29', 'P', 3),
	(135, '2026-12-29', 'P', 3),
	(136, '2026-12-29', 'P', 3),
	(137, '2026-12-29', 'P', 3),
	(138, '2026-12-29', 'P', 3),
	(139, '2026-12-29', 'P', 3),
	(140, '2026-12-29', 'P', 3),
	(105, '2026-12-28', 'P', 3);
INSERT INTO public.attendance VALUES
	(106, '2026-12-28', 'P', 3),
	(107, '2026-12-28', 'P', 3),
	(108, '2026-12-28', 'P', 3),
	(109, '2026-12-28', 'P', 3),
	(110, '2026-12-28', 'P', 3),
	(111, '2026-12-28', 'P', 3),
	(112, '2026-12-28', 'P', 3),
	(113, '2026-12-28', 'P', 3),
	(114, '2026-12-28', 'P', 3),
	(115, '2026-12-28', 'P', 3),
	(116, '2026-12-28', 'A', 3),
	(117, '2026-12-28', 'A', 3),
	(118, '2026-12-28', 'P', 3),
	(119, '2026-12-28', 'P', 3),
	(120, '2026-12-28', 'P', 3),
	(121, '2026-12-28', 'A', 3),
	(122, '2026-12-28', 'P', 3),
	(123, '2026-12-28', 'P', 3),
	(124, '2026-12-28', 'P', 3),
	(125, '2026-12-28', 'P', 3),
	(126, '2026-12-28', 'A', 3),
	(127, '2026-12-28', 'P', 3),
	(128, '2026-12-28', 'P', 3),
	(129, '2026-12-28', 'P', 3),
	(130, '2026-12-28', 'P', 3),
	(131, '2026-12-28', 'P', 3),
	(132, '2026-12-28', 'P', 3),
	(133, '2026-12-28', 'A', 3),
	(134, '2026-12-28', 'P', 3),
	(135, '2026-12-28', 'P', 3),
	(136, '2026-12-28', 'P', 3),
	(137, '2026-12-28', 'P', 3),
	(138, '2026-12-28', 'P', 3),
	(139, '2026-12-28', 'P', 3),
	(140, '2026-12-28', 'P', 3),
	(105, '2026-12-26', 'P', 3),
	(106, '2026-12-26', 'P', 3),
	(107, '2026-12-26', 'P', 3),
	(108, '2026-12-26', 'P', 3),
	(109, '2026-12-26', 'P', 3),
	(110, '2026-12-26', 'P', 3),
	(111, '2026-12-26', 'P', 3),
	(112, '2026-12-26', 'P', 3),
	(113, '2026-12-26', 'P', 3),
	(114, '2026-12-26', 'P', 3),
	(115, '2026-12-26', 'P', 3),
	(116, '2026-12-26', 'P', 3),
	(117, '2026-12-26', 'P', 3),
	(118, '2026-12-26', 'P', 3),
	(119, '2026-12-26', 'P', 3);
INSERT INTO public.attendance VALUES
	(120, '2026-12-26', 'P', 3),
	(121, '2026-12-26', 'P', 3),
	(122, '2026-12-26', 'P', 3),
	(123, '2026-12-26', 'P', 3),
	(124, '2026-12-26', 'P', 3),
	(125, '2026-12-26', 'P', 3),
	(126, '2026-12-26', 'A', 3),
	(127, '2026-12-26', 'P', 3),
	(128, '2026-12-26', 'A', 3),
	(129, '2026-12-26', 'P', 3),
	(130, '2026-12-26', 'P', 3),
	(131, '2026-12-26', 'P', 3),
	(132, '2026-12-26', 'P', 3),
	(133, '2026-12-26', 'P', 3),
	(134, '2026-12-26', 'P', 3),
	(135, '2026-12-26', 'P', 3),
	(136, '2026-12-26', 'P', 3),
	(137, '2026-12-26', 'P', 3),
	(138, '2026-12-26', 'P', 3),
	(139, '2026-12-26', 'P', 3),
	(140, '2026-12-26', 'P', 3),
	(105, '2026-12-25', 'P', 3),
	(106, '2026-12-25', 'P', 3),
	(107, '2026-12-25', 'P', 3),
	(108, '2026-12-25', 'A', 3),
	(109, '2026-12-25', 'P', 3),
	(110, '2026-12-25', 'P', 3),
	(111, '2026-12-25', 'P', 3),
	(112, '2026-12-25', 'P', 3),
	(113, '2026-12-25', 'P', 3),
	(114, '2026-12-25', 'P', 3),
	(115, '2026-12-25', 'P', 3),
	(116, '2026-12-25', 'P', 3),
	(117, '2026-12-25', 'P', 3),
	(118, '2026-12-25', 'P', 3),
	(119, '2026-12-25', 'P', 3),
	(120, '2026-12-25', 'P', 3),
	(121, '2026-12-25', 'P', 3),
	(122, '2026-12-25', 'P', 3),
	(123, '2026-12-25', 'P', 3),
	(124, '2026-12-25', 'P', 3),
	(125, '2026-12-25', 'P', 3),
	(126, '2026-12-25', 'P', 3),
	(127, '2026-12-25', 'P', 3),
	(128, '2026-12-25', 'P', 3),
	(129, '2026-12-25', 'P', 3),
	(130, '2026-12-25', 'P', 3),
	(131, '2026-12-25', 'A', 3),
	(132, '2026-12-25', 'A', 3),
	(133, '2026-12-25', 'P', 3);
INSERT INTO public.attendance VALUES
	(134, '2026-12-25', 'P', 3),
	(135, '2026-12-25', 'A', 3),
	(136, '2026-12-25', 'P', 3),
	(137, '2026-12-25', 'P', 3),
	(138, '2026-12-25', 'P', 3),
	(139, '2026-12-25', 'P', 3),
	(140, '2026-12-25', 'P', 3),
	(105, '2026-12-24', 'P', 3),
	(106, '2026-12-24', 'P', 3),
	(107, '2026-12-24', 'P', 3),
	(108, '2026-12-24', 'P', 3),
	(109, '2026-12-24', 'P', 3),
	(110, '2026-12-24', 'P', 3),
	(111, '2026-12-24', 'P', 3),
	(112, '2026-12-24', 'P', 3),
	(113, '2026-12-24', 'P', 3),
	(114, '2026-12-24', 'P', 3),
	(115, '2026-12-24', 'A', 3),
	(116, '2026-12-24', 'P', 3),
	(117, '2026-12-24', 'P', 3),
	(118, '2026-12-24', 'P', 3),
	(119, '2026-12-24', 'P', 3),
	(120, '2026-12-24', 'P', 3),
	(121, '2026-12-24', 'P', 3),
	(122, '2026-12-24', 'P', 3),
	(123, '2026-12-24', 'P', 3),
	(124, '2026-12-24', 'P', 3),
	(125, '2026-12-24', 'P', 3),
	(126, '2026-12-24', 'P', 3),
	(127, '2026-12-24', 'P', 3),
	(128, '2026-12-24', 'P', 3),
	(129, '2026-12-24', 'P', 3),
	(130, '2026-12-24', 'P', 3),
	(131, '2026-12-24', 'A', 3),
	(132, '2026-12-24', 'P', 3),
	(133, '2026-12-24', 'P', 3),
	(134, '2026-12-24', 'P', 3),
	(135, '2026-12-24', 'P', 3),
	(136, '2026-12-24', 'P', 3),
	(137, '2026-12-24', 'P', 3),
	(138, '2026-12-24', 'P', 3),
	(139, '2026-12-24', 'P', 3),
	(140, '2026-12-24', 'P', 3),
	(105, '2026-12-23', 'P', 3),
	(106, '2026-12-23', 'P', 3),
	(107, '2026-12-23', 'P', 3),
	(108, '2026-12-23', 'P', 3),
	(109, '2026-12-23', 'P', 3),
	(110, '2026-12-23', 'A', 3),
	(111, '2026-12-23', 'P', 3);
INSERT INTO public.attendance VALUES
	(112, '2026-12-23', 'P', 3),
	(113, '2026-12-23', 'P', 3),
	(114, '2026-12-23', 'P', 3),
	(115, '2026-12-23', 'P', 3),
	(116, '2026-12-23', 'P', 3),
	(117, '2026-12-23', 'P', 3),
	(118, '2026-12-23', 'P', 3),
	(119, '2026-12-23', 'P', 3),
	(120, '2026-12-23', 'P', 3),
	(121, '2026-12-23', 'P', 3),
	(122, '2026-12-23', 'P', 3),
	(123, '2026-12-23', 'A', 3),
	(124, '2026-12-23', 'P', 3),
	(125, '2026-12-23', 'P', 3),
	(126, '2026-12-23', 'P', 3),
	(127, '2026-12-23', 'P', 3),
	(128, '2026-12-23', 'P', 3),
	(129, '2026-12-23', 'P', 3),
	(130, '2026-12-23', 'P', 3),
	(131, '2026-12-23', 'P', 3),
	(132, '2026-12-23', 'P', 3),
	(133, '2026-12-23', 'P', 3),
	(134, '2026-12-23', 'A', 3),
	(135, '2026-12-23', 'P', 3),
	(136, '2026-12-23', 'P', 3),
	(137, '2026-12-23', 'P', 3),
	(138, '2026-12-23', 'P', 3),
	(139, '2026-12-23', 'P', 3),
	(140, '2026-12-23', 'P', 3),
	(105, '2026-12-22', 'P', 3),
	(106, '2026-12-22', 'P', 3),
	(107, '2026-12-22', 'P', 3),
	(108, '2026-12-22', 'P', 3),
	(109, '2026-12-22', 'A', 3),
	(110, '2026-12-22', 'A', 3),
	(111, '2026-12-22', 'P', 3),
	(112, '2026-12-22', 'P', 3),
	(113, '2026-12-22', 'P', 3),
	(114, '2026-12-22', 'P', 3),
	(115, '2026-12-22', 'P', 3),
	(116, '2026-12-22', 'A', 3),
	(117, '2026-12-22', 'P', 3),
	(118, '2026-12-22', 'P', 3),
	(119, '2026-12-22', 'P', 3),
	(120, '2026-12-22', 'P', 3),
	(121, '2026-12-22', 'A', 3),
	(122, '2026-12-22', 'P', 3),
	(123, '2026-12-22', 'P', 3),
	(124, '2026-12-22', 'P', 3),
	(125, '2026-12-22', 'A', 3);
INSERT INTO public.attendance VALUES
	(126, '2026-12-22', 'P', 3),
	(127, '2026-12-22', 'P', 3),
	(128, '2026-12-22', 'P', 3),
	(129, '2026-12-22', 'P', 3),
	(130, '2026-12-22', 'P', 3),
	(131, '2026-12-22', 'P', 3),
	(132, '2026-12-22', 'A', 3),
	(133, '2026-12-22', 'P', 3),
	(134, '2026-12-22', 'P', 3),
	(135, '2026-12-22', 'P', 3),
	(136, '2026-12-22', 'P', 3),
	(137, '2026-12-22', 'P', 3),
	(138, '2026-12-22', 'P', 3),
	(139, '2026-12-22', 'P', 3),
	(140, '2026-12-22', 'A', 3),
	(105, '2026-12-21', 'P', 3),
	(106, '2026-12-21', 'P', 3),
	(107, '2026-12-21', 'A', 3),
	(108, '2026-12-21', 'P', 3),
	(109, '2026-12-21', 'P', 3),
	(110, '2026-12-21', 'A', 3),
	(111, '2026-12-21', 'P', 3),
	(112, '2026-12-21', 'P', 3),
	(113, '2026-12-21', 'P', 3),
	(114, '2026-12-21', 'P', 3),
	(115, '2026-12-21', 'P', 3),
	(116, '2026-12-21', 'P', 3),
	(117, '2026-12-21', 'P', 3),
	(118, '2026-12-21', 'P', 3),
	(119, '2026-12-21', 'P', 3),
	(120, '2026-12-21', 'P', 3),
	(121, '2026-12-21', 'A', 3),
	(122, '2026-12-21', 'P', 3),
	(123, '2026-12-21', 'P', 3),
	(124, '2026-12-21', 'P', 3),
	(125, '2026-12-21', 'P', 3),
	(126, '2026-12-21', 'P', 3),
	(127, '2026-12-21', 'P', 3),
	(128, '2026-12-21', 'P', 3),
	(129, '2026-12-21', 'P', 3),
	(130, '2026-12-21', 'P', 3),
	(131, '2026-12-21', 'P', 3),
	(132, '2026-12-21', 'P', 3),
	(133, '2026-12-21', 'A', 3),
	(134, '2026-12-21', 'P', 3),
	(135, '2026-12-21', 'P', 3),
	(136, '2026-12-21', 'P', 3),
	(137, '2026-12-21', 'P', 3),
	(138, '2026-12-21', 'A', 3),
	(139, '2026-12-21', 'P', 3);
INSERT INTO public.attendance VALUES
	(140, '2026-12-21', 'P', 3),
	(105, '2026-12-19', 'P', 3),
	(106, '2026-12-19', 'P', 3),
	(107, '2026-12-19', 'P', 3),
	(108, '2026-12-19', 'P', 3),
	(109, '2026-12-19', 'P', 3),
	(110, '2026-12-19', 'A', 3),
	(111, '2026-12-19', 'P', 3),
	(112, '2026-12-19', 'P', 3),
	(113, '2026-12-19', 'A', 3),
	(114, '2026-12-19', 'P', 3),
	(115, '2026-12-19', 'P', 3),
	(116, '2026-12-19', 'P', 3),
	(117, '2026-12-19', 'P', 3),
	(118, '2026-12-19', 'P', 3),
	(119, '2026-12-19', 'P', 3),
	(120, '2026-12-19', 'P', 3),
	(121, '2026-12-19', 'P', 3),
	(122, '2026-12-19', 'P', 3),
	(123, '2026-12-19', 'P', 3),
	(124, '2026-12-19', 'P', 3),
	(125, '2026-12-19', 'A', 3),
	(126, '2026-12-19', 'P', 3),
	(127, '2026-12-19', 'P', 3),
	(128, '2026-12-19', 'P', 3),
	(129, '2026-12-19', 'P', 3),
	(130, '2026-12-19', 'A', 3),
	(131, '2026-12-19', 'P', 3),
	(132, '2026-12-19', 'A', 3),
	(133, '2026-12-19', 'P', 3),
	(134, '2026-12-19', 'P', 3),
	(135, '2026-12-19', 'P', 3),
	(136, '2026-12-19', 'P', 3),
	(137, '2026-12-19', 'P', 3),
	(138, '2026-12-19', 'P', 3),
	(139, '2026-12-19', 'P', 3),
	(140, '2026-12-19', 'A', 3),
	(105, '2026-12-18', 'P', 3),
	(106, '2026-12-18', 'P', 3),
	(107, '2026-12-18', 'P', 3),
	(108, '2026-12-18', 'P', 3),
	(109, '2026-12-18', 'P', 3),
	(110, '2026-12-18', 'P', 3),
	(111, '2026-12-18', 'P', 3),
	(112, '2026-12-18', 'P', 3),
	(113, '2026-12-18', 'P', 3),
	(114, '2026-12-18', 'P', 3),
	(115, '2026-12-18', 'P', 3),
	(116, '2026-12-18', 'P', 3),
	(117, '2026-12-18', 'P', 3);
INSERT INTO public.attendance VALUES
	(118, '2026-12-18', 'P', 3),
	(119, '2026-12-18', 'P', 3),
	(120, '2026-12-18', 'P', 3),
	(121, '2026-12-18', 'P', 3),
	(122, '2026-12-18', 'P', 3),
	(123, '2026-12-18', 'P', 3),
	(124, '2026-12-18', 'P', 3),
	(125, '2026-12-18', 'P', 3),
	(126, '2026-12-18', 'P', 3),
	(127, '2026-12-18', 'P', 3),
	(128, '2026-12-18', 'P', 3),
	(129, '2026-12-18', 'P', 3),
	(130, '2026-12-18', 'P', 3),
	(131, '2026-12-18', 'P', 3),
	(132, '2026-12-18', 'A', 3),
	(133, '2026-12-18', 'P', 3),
	(134, '2026-12-18', 'P', 3),
	(135, '2026-12-18', 'P', 3),
	(136, '2026-12-18', 'P', 3),
	(137, '2026-12-18', 'P', 3),
	(138, '2026-12-18', 'A', 3),
	(139, '2026-12-18', 'P', 3),
	(140, '2026-12-18', 'P', 3),
	(105, '2026-12-17', 'P', 3),
	(106, '2026-12-17', 'P', 3),
	(107, '2026-12-17', 'P', 3),
	(108, '2026-12-17', 'P', 3),
	(109, '2026-12-17', 'P', 3),
	(110, '2026-12-17', 'P', 3),
	(111, '2026-12-17', 'P', 3),
	(112, '2026-12-17', 'A', 3),
	(113, '2026-12-17', 'P', 3),
	(114, '2026-12-17', 'P', 3),
	(115, '2026-12-17', 'P', 3),
	(116, '2026-12-17', 'P', 3),
	(117, '2026-12-17', 'P', 3),
	(118, '2026-12-17', 'P', 3),
	(119, '2026-12-17', 'P', 3),
	(120, '2026-12-17', 'P', 3),
	(121, '2026-12-17', 'P', 3),
	(122, '2026-12-17', 'P', 3),
	(123, '2026-12-17', 'P', 3),
	(124, '2026-12-17', 'P', 3),
	(125, '2026-12-17', 'P', 3),
	(126, '2026-12-17', 'P', 3),
	(127, '2026-12-17', 'P', 3),
	(128, '2026-12-17', 'P', 3),
	(129, '2026-12-17', 'A', 3),
	(130, '2026-12-17', 'P', 3),
	(131, '2026-12-17', 'P', 3);
INSERT INTO public.attendance VALUES
	(132, '2026-12-17', 'P', 3),
	(133, '2026-12-17', 'P', 3),
	(134, '2026-12-17', 'P', 3),
	(135, '2026-12-17', 'P', 3),
	(136, '2026-12-17', 'P', 3),
	(137, '2026-12-17', 'P', 3),
	(138, '2026-12-17', 'P', 3),
	(139, '2026-12-17', 'P', 3),
	(140, '2026-12-17', 'P', 3),
	(105, '2026-12-16', 'P', 3),
	(106, '2026-12-16', 'P', 3),
	(107, '2026-12-16', 'P', 3),
	(108, '2026-12-16', 'P', 3),
	(109, '2026-12-16', 'A', 3),
	(110, '2026-12-16', 'P', 3),
	(111, '2026-12-16', 'P', 3),
	(112, '2026-12-16', 'A', 3),
	(113, '2026-12-16', 'P', 3),
	(114, '2026-12-16', 'P', 3),
	(115, '2026-12-16', 'P', 3),
	(116, '2026-12-16', 'P', 3),
	(117, '2026-12-16', 'A', 3),
	(118, '2026-12-16', 'P', 3),
	(119, '2026-12-16', 'P', 3),
	(120, '2026-12-16', 'P', 3),
	(121, '2026-12-16', 'P', 3),
	(122, '2026-12-16', 'P', 3),
	(123, '2026-12-16', 'P', 3),
	(124, '2026-12-16', 'P', 3),
	(125, '2026-12-16', 'P', 3),
	(126, '2026-12-16', 'A', 3),
	(127, '2026-12-16', 'P', 3),
	(128, '2026-12-16', 'P', 3),
	(129, '2026-12-16', 'P', 3),
	(130, '2026-12-16', 'A', 3),
	(131, '2026-12-16', 'P', 3),
	(132, '2026-12-16', 'A', 3),
	(133, '2026-12-16', 'P', 3),
	(134, '2026-12-16', 'P', 3),
	(135, '2026-12-16', 'P', 3),
	(136, '2026-12-16', 'P', 3),
	(137, '2026-12-16', 'P', 3),
	(138, '2026-12-16', 'P', 3),
	(139, '2026-12-16', 'P', 3),
	(140, '2026-12-16', 'P', 3),
	(105, '2026-12-15', 'P', 3),
	(106, '2026-12-15', 'P', 3),
	(107, '2026-12-15', 'P', 3),
	(108, '2026-12-15', 'P', 3),
	(109, '2026-12-15', 'P', 3);
INSERT INTO public.attendance VALUES
	(110, '2026-12-15', 'P', 3),
	(111, '2026-12-15', 'P', 3),
	(112, '2026-12-15', 'P', 3),
	(113, '2026-12-15', 'P', 3),
	(114, '2026-12-15', 'P', 3),
	(115, '2026-12-15', 'P', 3),
	(116, '2026-12-15', 'P', 3),
	(117, '2026-12-15', 'P', 3),
	(118, '2026-12-15', 'P', 3),
	(119, '2026-12-15', 'P', 3),
	(120, '2026-12-15', 'P', 3),
	(121, '2026-12-15', 'A', 3),
	(122, '2026-12-15', 'A', 3),
	(123, '2026-12-15', 'P', 3),
	(124, '2026-12-15', 'P', 3),
	(125, '2026-12-15', 'P', 3),
	(126, '2026-12-15', 'P', 3),
	(127, '2026-12-15', 'P', 3),
	(128, '2026-12-15', 'A', 3),
	(129, '2026-12-15', 'P', 3),
	(130, '2026-12-15', 'P', 3),
	(131, '2026-12-15', 'A', 3),
	(132, '2026-12-15', 'A', 3),
	(133, '2026-12-15', 'P', 3),
	(134, '2026-12-15', 'P', 3),
	(135, '2026-12-15', 'P', 3),
	(136, '2026-12-15', 'P', 3),
	(137, '2026-12-15', 'P', 3),
	(138, '2026-12-15', 'P', 3),
	(139, '2026-12-15', 'P', 3),
	(140, '2026-12-15', 'P', 3),
	(105, '2026-12-14', 'P', 3),
	(106, '2026-12-14', 'P', 3),
	(107, '2026-12-14', 'P', 3),
	(108, '2026-12-14', 'P', 3),
	(109, '2026-12-14', 'P', 3),
	(110, '2026-12-14', 'A', 3),
	(111, '2026-12-14', 'P', 3),
	(112, '2026-12-14', 'P', 3),
	(113, '2026-12-14', 'P', 3),
	(114, '2026-12-14', 'P', 3),
	(115, '2026-12-14', 'P', 3),
	(116, '2026-12-14', 'P', 3),
	(117, '2026-12-14', 'P', 3),
	(118, '2026-12-14', 'P', 3),
	(119, '2026-12-14', 'P', 3),
	(120, '2026-12-14', 'P', 3),
	(121, '2026-12-14', 'P', 3),
	(122, '2026-12-14', 'P', 3),
	(123, '2026-12-14', 'P', 3);
INSERT INTO public.attendance VALUES
	(124, '2026-12-14', 'P', 3),
	(125, '2026-12-14', 'P', 3),
	(126, '2026-12-14', 'P', 3),
	(127, '2026-12-14', 'P', 3),
	(128, '2026-12-14', 'P', 3),
	(129, '2026-12-14', 'P', 3),
	(130, '2026-12-14', 'P', 3),
	(131, '2026-12-14', 'P', 3),
	(132, '2026-12-14', 'P', 3),
	(133, '2026-12-14', 'P', 3),
	(134, '2026-12-14', 'A', 3),
	(135, '2026-12-14', 'P', 3),
	(136, '2026-12-14', 'P', 3),
	(137, '2026-12-14', 'P', 3),
	(138, '2026-12-14', 'P', 3),
	(139, '2026-12-14', 'P', 3),
	(140, '2026-12-14', 'P', 3),
	(105, '2026-12-12', 'A', 3),
	(106, '2026-12-12', 'P', 3),
	(107, '2026-12-12', 'P', 3),
	(108, '2026-12-12', 'P', 3),
	(109, '2026-12-12', 'P', 3),
	(110, '2026-12-12', 'A', 3),
	(111, '2026-12-12', 'P', 3),
	(112, '2026-12-12', 'P', 3),
	(113, '2026-12-12', 'P', 3),
	(114, '2026-12-12', 'P', 3),
	(115, '2026-12-12', 'A', 3),
	(116, '2026-12-12', 'P', 3),
	(117, '2026-12-12', 'P', 3),
	(118, '2026-12-12', 'P', 3),
	(119, '2026-12-12', 'P', 3),
	(120, '2026-12-12', 'P', 3),
	(121, '2026-12-12', 'A', 3),
	(122, '2026-12-12', 'P', 3),
	(123, '2026-12-12', 'P', 3),
	(124, '2026-12-12', 'P', 3),
	(125, '2026-12-12', 'P', 3),
	(126, '2026-12-12', 'P', 3),
	(127, '2026-12-12', 'P', 3),
	(128, '2026-12-12', 'P', 3),
	(129, '2026-12-12', 'P', 3),
	(130, '2026-12-12', 'P', 3),
	(131, '2026-12-12', 'P', 3),
	(132, '2026-12-12', 'P', 3),
	(133, '2026-12-12', 'P', 3),
	(134, '2026-12-12', 'P', 3),
	(135, '2026-12-12', 'P', 3),
	(136, '2026-12-12', 'P', 3),
	(137, '2026-12-12', 'P', 3);
INSERT INTO public.attendance VALUES
	(138, '2026-12-12', 'P', 3),
	(139, '2026-12-12', 'P', 3),
	(140, '2026-12-12', 'P', 3),
	(105, '2026-12-11', 'P', 3),
	(106, '2026-12-11', 'P', 3),
	(107, '2026-12-11', 'P', 3),
	(108, '2026-12-11', 'P', 3),
	(109, '2026-12-11', 'P', 3),
	(110, '2026-12-11', 'A', 3),
	(111, '2026-12-11', 'P', 3),
	(112, '2026-12-11', 'P', 3),
	(113, '2026-12-11', 'P', 3),
	(114, '2026-12-11', 'A', 3),
	(115, '2026-12-11', 'P', 3),
	(116, '2026-12-11', 'P', 3),
	(117, '2026-12-11', 'P', 3),
	(118, '2026-12-11', 'P', 3),
	(119, '2026-12-11', 'P', 3),
	(120, '2026-12-11', 'P', 3),
	(121, '2026-12-11', 'A', 3),
	(122, '2026-12-11', 'P', 3),
	(123, '2026-12-11', 'P', 3),
	(124, '2026-12-11', 'P', 3),
	(125, '2026-12-11', 'P', 3),
	(126, '2026-12-11', 'P', 3),
	(127, '2026-12-11', 'A', 3),
	(128, '2026-12-11', 'P', 3),
	(129, '2026-12-11', 'P', 3),
	(130, '2026-12-11', 'P', 3),
	(131, '2026-12-11', 'P', 3),
	(132, '2026-12-11', 'A', 3),
	(133, '2026-12-11', 'P', 3),
	(134, '2026-12-11', 'P', 3),
	(135, '2026-12-11', 'P', 3),
	(136, '2026-12-11', 'P', 3),
	(137, '2026-12-11', 'P', 3),
	(138, '2026-12-11', 'P', 3),
	(139, '2026-12-11', 'P', 3),
	(140, '2026-12-11', 'P', 3),
	(105, '2026-12-10', 'P', 3),
	(106, '2026-12-10', 'P', 3),
	(107, '2026-12-10', 'P', 3),
	(108, '2026-12-10', 'P', 3),
	(109, '2026-12-10', 'P', 3),
	(110, '2026-12-10', 'A', 3),
	(111, '2026-12-10', 'P', 3),
	(112, '2026-12-10', 'P', 3),
	(113, '2026-12-10', 'P', 3),
	(114, '2026-12-10', 'P', 3),
	(115, '2026-12-10', 'P', 3);
INSERT INTO public.attendance VALUES
	(116, '2026-12-10', 'P', 3),
	(117, '2026-12-10', 'P', 3),
	(118, '2026-12-10', 'P', 3),
	(119, '2026-12-10', 'P', 3),
	(120, '2026-12-10', 'P', 3),
	(121, '2026-12-10', 'A', 3),
	(122, '2026-12-10', 'P', 3),
	(123, '2026-12-10', 'P', 3),
	(124, '2026-12-10', 'P', 3),
	(125, '2026-12-10', 'P', 3),
	(126, '2026-12-10', 'A', 3),
	(127, '2026-12-10', 'P', 3),
	(128, '2026-12-10', 'P', 3),
	(129, '2026-12-10', 'P', 3),
	(130, '2026-12-10', 'A', 3),
	(131, '2026-12-10', 'P', 3),
	(132, '2026-12-10', 'A', 3),
	(133, '2026-12-10', 'P', 3),
	(134, '2026-12-10', 'P', 3),
	(135, '2026-12-10', 'P', 3),
	(136, '2026-12-10', 'P', 3),
	(137, '2026-12-10', 'P', 3),
	(138, '2026-12-10', 'P', 3),
	(139, '2026-12-10', 'P', 3),
	(140, '2026-12-10', 'P', 3),
	(105, '2026-12-09', 'P', 3),
	(106, '2026-12-09', 'P', 3),
	(107, '2026-12-09', 'P', 3),
	(108, '2026-12-09', 'P', 3),
	(109, '2026-12-09', 'P', 3),
	(110, '2026-12-09', 'P', 3),
	(111, '2026-12-09', 'P', 3),
	(112, '2026-12-09', 'P', 3),
	(113, '2026-12-09', 'P', 3),
	(114, '2026-12-09', 'P', 3),
	(115, '2026-12-09', 'P', 3),
	(116, '2026-12-09', 'P', 3),
	(117, '2026-12-09', 'P', 3),
	(118, '2026-12-09', 'A', 3),
	(119, '2026-12-09', 'P', 3),
	(120, '2026-12-09', 'P', 3),
	(121, '2026-12-09', 'A', 3),
	(122, '2026-12-09', 'P', 3),
	(123, '2026-12-09', 'P', 3),
	(124, '2026-12-09', 'P', 3),
	(125, '2026-12-09', 'P', 3),
	(126, '2026-12-09', 'P', 3),
	(127, '2026-12-09', 'P', 3),
	(128, '2026-12-09', 'P', 3),
	(129, '2026-12-09', 'P', 3);
INSERT INTO public.attendance VALUES
	(130, '2026-12-09', 'P', 3),
	(131, '2026-12-09', 'P', 3),
	(132, '2026-12-09', 'A', 3),
	(133, '2026-12-09', 'P', 3),
	(134, '2026-12-09', 'A', 3),
	(135, '2026-12-09', 'A', 3),
	(136, '2026-12-09', 'P', 3),
	(137, '2026-12-09', 'P', 3),
	(138, '2026-12-09', 'P', 3),
	(139, '2026-12-09', 'P', 3),
	(140, '2026-12-09', 'P', 3),
	(105, '2026-12-08', 'P', 3),
	(106, '2026-12-08', 'A', 3),
	(107, '2026-12-08', 'P', 3),
	(108, '2026-12-08', 'P', 3),
	(109, '2026-12-08', 'P', 3),
	(110, '2026-12-08', 'A', 3),
	(111, '2026-12-08', 'P', 3),
	(112, '2026-12-08', 'P', 3),
	(113, '2026-12-08', 'P', 3),
	(114, '2026-12-08', 'P', 3),
	(115, '2026-12-08', 'P', 3),
	(116, '2026-12-08', 'P', 3),
	(117, '2026-12-08', 'P', 3),
	(118, '2026-12-08', 'P', 3),
	(119, '2026-12-08', 'A', 3),
	(120, '2026-12-08', 'P', 3),
	(121, '2026-12-08', 'P', 3),
	(122, '2026-12-08', 'P', 3),
	(123, '2026-12-08', 'P', 3),
	(124, '2026-12-08', 'P', 3),
	(125, '2026-12-08', 'P', 3),
	(126, '2026-12-08', 'P', 3),
	(127, '2026-12-08', 'P', 3),
	(128, '2026-12-08', 'P', 3),
	(129, '2026-12-08', 'A', 3),
	(130, '2026-12-08', 'P', 3),
	(131, '2026-12-08', 'P', 3),
	(132, '2026-12-08', 'A', 3),
	(133, '2026-12-08', 'P', 3),
	(134, '2026-12-08', 'P', 3),
	(135, '2026-12-08', 'P', 3),
	(136, '2026-12-08', 'P', 3),
	(137, '2026-12-08', 'P', 3),
	(138, '2026-12-08', 'P', 3),
	(139, '2026-12-08', 'P', 3),
	(140, '2026-12-08', 'P', 3),
	(105, '2026-12-07', 'P', 3),
	(106, '2026-12-07', 'P', 3),
	(107, '2026-12-07', 'P', 3);
INSERT INTO public.attendance VALUES
	(108, '2026-12-07', 'P', 3),
	(109, '2026-12-07', 'P', 3),
	(110, '2026-12-07', 'A', 3),
	(111, '2026-12-07', 'P', 3),
	(112, '2026-12-07', 'P', 3),
	(113, '2026-12-07', 'A', 3),
	(114, '2026-12-07', 'P', 3),
	(115, '2026-12-07', 'P', 3),
	(116, '2026-12-07', 'P', 3),
	(117, '2026-12-07', 'P', 3),
	(118, '2026-12-07', 'P', 3),
	(119, '2026-12-07', 'P', 3),
	(120, '2026-12-07', 'P', 3),
	(121, '2026-12-07', 'A', 3),
	(122, '2026-12-07', 'P', 3),
	(123, '2026-12-07', 'P', 3),
	(124, '2026-12-07', 'P', 3),
	(125, '2026-12-07', 'P', 3),
	(126, '2026-12-07', 'P', 3),
	(127, '2026-12-07', 'P', 3),
	(128, '2026-12-07', 'P', 3),
	(129, '2026-12-07', 'P', 3),
	(130, '2026-12-07', 'P', 3),
	(131, '2026-12-07', 'P', 3),
	(132, '2026-12-07', 'P', 3),
	(133, '2026-12-07', 'P', 3),
	(134, '2026-12-07', 'P', 3),
	(135, '2026-12-07', 'P', 3),
	(136, '2026-12-07', 'P', 3),
	(137, '2026-12-07', 'P', 3),
	(138, '2026-12-07', 'P', 3),
	(139, '2026-12-07', 'P', 3),
	(140, '2026-12-07', 'P', 3),
	(105, '2026-12-05', 'P', 3),
	(106, '2026-12-05', 'P', 3),
	(107, '2026-12-05', 'P', 3),
	(108, '2026-12-05', 'P', 3),
	(109, '2026-12-05', 'P', 3),
	(110, '2026-12-05', 'P', 3),
	(111, '2026-12-05', 'P', 3),
	(112, '2026-12-05', 'P', 3),
	(113, '2026-12-05', 'P', 3),
	(114, '2026-12-05', 'P', 3),
	(115, '2026-12-05', 'P', 3),
	(116, '2026-12-05', 'A', 3),
	(117, '2026-12-05', 'A', 3),
	(118, '2026-12-05', 'P', 3),
	(119, '2026-12-05', 'A', 3),
	(120, '2026-12-05', 'P', 3),
	(121, '2026-12-05', 'A', 3);
INSERT INTO public.attendance VALUES
	(122, '2026-12-05', 'P', 3),
	(123, '2026-12-05', 'A', 3),
	(124, '2026-12-05', 'P', 3),
	(125, '2026-12-05', 'P', 3),
	(126, '2026-12-05', 'P', 3),
	(127, '2026-12-05', 'P', 3),
	(128, '2026-12-05', 'P', 3),
	(129, '2026-12-05', 'P', 3),
	(130, '2026-12-05', 'P', 3),
	(131, '2026-12-05', 'P', 3),
	(132, '2026-12-05', 'A', 3),
	(133, '2026-12-05', 'P', 3),
	(134, '2026-12-05', 'A', 3),
	(135, '2026-12-05', 'P', 3),
	(136, '2026-12-05', 'P', 3),
	(137, '2026-12-05', 'P', 3),
	(138, '2026-12-05', 'P', 3),
	(139, '2026-12-05', 'P', 3),
	(140, '2026-12-05', 'P', 3),
	(105, '2026-12-04', 'P', 3),
	(106, '2026-12-04', 'P', 3),
	(107, '2026-12-04', 'P', 3),
	(108, '2026-12-04', 'P', 3),
	(109, '2026-12-04', 'P', 3),
	(110, '2026-12-04', 'A', 3),
	(111, '2026-12-04', 'P', 3),
	(112, '2026-12-04', 'P', 3),
	(113, '2026-12-04', 'P', 3),
	(114, '2026-12-04', 'P', 3),
	(115, '2026-12-04', 'P', 3),
	(116, '2026-12-04', 'P', 3),
	(117, '2026-12-04', 'P', 3),
	(118, '2026-12-04', 'P', 3),
	(119, '2026-12-04', 'A', 3),
	(120, '2026-12-04', 'P', 3),
	(121, '2026-12-04', 'P', 3),
	(122, '2026-12-04', 'P', 3),
	(123, '2026-12-04', 'P', 3),
	(124, '2026-12-04', 'P', 3),
	(125, '2026-12-04', 'P', 3),
	(126, '2026-12-04', 'P', 3),
	(127, '2026-12-04', 'P', 3),
	(128, '2026-12-04', 'P', 3),
	(129, '2026-12-04', 'P', 3),
	(130, '2026-12-04', 'P', 3),
	(131, '2026-12-04', 'P', 3),
	(132, '2026-12-04', 'A', 3),
	(133, '2026-12-04', 'P', 3),
	(134, '2026-12-04', 'P', 3),
	(135, '2026-12-04', 'P', 3);
INSERT INTO public.attendance VALUES
	(136, '2026-12-04', 'P', 3),
	(137, '2026-12-04', 'P', 3),
	(138, '2026-12-04', 'P', 3),
	(139, '2026-12-04', 'P', 3),
	(140, '2026-12-04', 'P', 3),
	(105, '2026-12-03', 'P', 3),
	(106, '2026-12-03', 'P', 3),
	(107, '2026-12-03', 'P', 3),
	(108, '2026-12-03', 'P', 3),
	(109, '2026-12-03', 'P', 3),
	(110, '2026-12-03', 'A', 3),
	(111, '2026-12-03', 'P', 3),
	(112, '2026-12-03', 'P', 3),
	(113, '2026-12-03', 'P', 3),
	(114, '2026-12-03', 'P', 3),
	(115, '2026-12-03', 'P', 3),
	(116, '2026-12-03', 'P', 3),
	(117, '2026-12-03', 'P', 3),
	(118, '2026-12-03', 'P', 3),
	(119, '2026-12-03', 'P', 3),
	(120, '2026-12-03', 'P', 3),
	(121, '2026-12-03', 'P', 3),
	(122, '2026-12-03', 'P', 3),
	(123, '2026-12-03', 'P', 3),
	(124, '2026-12-03', 'P', 3),
	(125, '2026-12-03', 'P', 3),
	(126, '2026-12-03', 'P', 3),
	(127, '2026-12-03', 'P', 3),
	(128, '2026-12-03', 'P', 3),
	(129, '2026-12-03', 'P', 3),
	(130, '2026-12-03', 'P', 3),
	(131, '2026-12-03', 'A', 3),
	(132, '2026-12-03', 'A', 3),
	(133, '2026-12-03', 'P', 3),
	(134, '2026-12-03', 'P', 3),
	(135, '2026-12-03', 'P', 3),
	(136, '2026-12-03', 'P', 3),
	(137, '2026-12-03', 'P', 3),
	(138, '2026-12-03', 'P', 3),
	(139, '2026-12-03', 'P', 3),
	(140, '2026-12-03', 'P', 3),
	(105, '2026-12-02', 'P', 3),
	(106, '2026-12-02', 'P', 3),
	(107, '2026-12-02', 'P', 3),
	(108, '2026-12-02', 'P', 3),
	(109, '2026-12-02', 'P', 3),
	(110, '2026-12-02', 'A', 3),
	(111, '2026-12-02', 'P', 3),
	(112, '2026-12-02', 'P', 3),
	(113, '2026-12-02', 'P', 3);
INSERT INTO public.attendance VALUES
	(114, '2026-12-02', 'P', 3),
	(115, '2026-12-02', 'P', 3),
	(116, '2026-12-02', 'P', 3),
	(117, '2026-12-02', 'P', 3),
	(118, '2026-12-02', 'P', 3),
	(119, '2026-12-02', 'P', 3),
	(120, '2026-12-02', 'A', 3),
	(121, '2026-12-02', 'A', 3),
	(122, '2026-12-02', 'P', 3),
	(123, '2026-12-02', 'P', 3),
	(124, '2026-12-02', 'P', 3),
	(125, '2026-12-02', 'P', 3),
	(126, '2026-12-02', 'P', 3),
	(127, '2026-12-02', 'P', 3),
	(128, '2026-12-02', 'P', 3),
	(129, '2026-12-02', 'P', 3),
	(130, '2026-12-02', 'P', 3),
	(131, '2026-12-02', 'P', 3),
	(132, '2026-12-02', 'A', 3),
	(133, '2026-12-02', 'P', 3),
	(134, '2026-12-02', 'P', 3),
	(135, '2026-12-02', 'P', 3),
	(136, '2026-12-02', 'P', 3),
	(137, '2026-12-02', 'P', 3),
	(138, '2026-12-02', 'P', 3),
	(139, '2026-12-02', 'A', 3),
	(140, '2026-12-02', 'P', 3),
	(105, '2026-12-01', 'P', 3),
	(106, '2026-12-01', 'P', 3),
	(107, '2026-12-01', 'P', 3),
	(108, '2026-12-01', 'P', 3),
	(109, '2026-12-01', 'P', 3),
	(110, '2026-12-01', 'P', 3),
	(111, '2026-12-01', 'P', 3),
	(112, '2026-12-01', 'P', 3),
	(113, '2026-12-01', 'P', 3),
	(114, '2026-12-01', 'A', 3),
	(115, '2026-12-01', 'P', 3),
	(116, '2026-12-01', 'P', 3),
	(117, '2026-12-01', 'P', 3),
	(118, '2026-12-01', 'P', 3),
	(119, '2026-12-01', 'P', 3),
	(120, '2026-12-01', 'P', 3),
	(121, '2026-12-01', 'A', 3),
	(122, '2026-12-01', 'P', 3),
	(123, '2026-12-01', 'P', 3),
	(124, '2026-12-01', 'P', 3),
	(125, '2026-12-01', 'P', 3),
	(126, '2026-12-01', 'P', 3),
	(127, '2026-12-01', 'P', 3);
INSERT INTO public.attendance VALUES
	(128, '2026-12-01', 'P', 3),
	(129, '2026-12-01', 'P', 3),
	(130, '2026-12-01', 'P', 3),
	(131, '2026-12-01', 'P', 3),
	(132, '2026-12-01', 'P', 3),
	(133, '2026-12-01', 'P', 3),
	(134, '2026-12-01', 'P', 3),
	(135, '2026-12-01', 'P', 3),
	(136, '2026-12-01', 'P', 3),
	(137, '2026-12-01', 'P', 3),
	(138, '2026-12-01', 'P', 3),
	(139, '2026-12-01', 'P', 3),
	(140, '2026-12-01', 'P', 3);


--
-- Data for Name: bio_devices; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.bio_devices VALUES
	(1, 1, 'Main gate', '6f513ab2e7180762a4295af379249e06', '2026-12-31 07:24:39.622747-08'),
	(2, 1, 'Main gate', 'eba82c2bfafcda90e63ef5fee8a40f5c', '2026-12-31 07:24:48.996772-08'),
	(3, 1, 'Main gate', '1ad63494549ffadb8c379a22e54983dc', '2026-12-31 07:25:00.470766-08');


--
-- Data for Name: bio_punches; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: canteen_items; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.canteen_items VALUES
	(1, 1, 'Samosa', 15, true),
	(2, 1, 'Sandwich', 25, true),
	(3, 1, 'Idli plate', 30, true),
	(4, 1, 'Fruit cup', 20, true),
	(5, 1, 'Lemon water', 10, true),
	(6, 1, 'Poha', 20, false),
	(7, 3, 'Samosa', 15, true),
	(8, 3, 'Sandwich', 25, true),
	(9, 3, 'Idli plate', 30, true),
	(10, 3, 'Fruit cup', 20, true),
	(11, 3, 'Lemon water', 10, true),
	(12, 3, 'Poha', 20, false);


--
-- Data for Name: canteen_ledger; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.canteen_ledger VALUES
	(1, 1, 1, 'topup', 100, 100, 'Top-up', '2026-12-28 13:05:26.198766-08'),
	(2, 1, 1, 'purchase', 15, 85, '1 x Snack', '2026-12-29 21:05:26.199189-08'),
	(3, 1, 1, 'purchase', 15, 70, '1 x Snack', '2026-12-30 05:05:26.199356-08'),
	(4, 1, 1, 'purchase', 15, 55, '1 x Snack', '2026-12-30 13:05:26.199469-08'),
	(5, 1, 1, 'purchase', 15, 40, '1 x Snack', '2026-12-30 21:05:26.199607-08'),
	(6, 1, 1, 'purchase', 15, 25, '1 x Snack', '2026-12-31 05:05:26.199764-08'),
	(7, 1, 2, 'topup', 150, 150, 'Top-up', '2026-12-28 13:05:26.200088-08'),
	(8, 1, 2, 'purchase', 40, 110, '1 x Snack', '2026-12-29 21:05:26.200198-08'),
	(9, 1, 2, 'purchase', 40, 70, '1 x Snack', '2026-12-30 05:05:26.200306-08'),
	(10, 1, 4, 'topup', 250, 250, 'Top-up', '2026-12-28 13:05:26.200523-08'),
	(11, 1, 4, 'purchase', 35, 215, '1 x Snack', '2026-12-29 21:05:26.200622-08'),
	(12, 1, 4, 'purchase', 35, 180, '1 x Snack', '2026-12-30 05:05:26.200724-08'),
	(13, 1, 5, 'topup', 300, 300, 'Top-up', '2026-12-28 13:05:26.20093-08'),
	(14, 1, 5, 'purchase', 15, 285, '1 x Snack', '2026-12-29 21:05:26.201031-08'),
	(15, 1, 5, 'purchase', 15, 270, '1 x Snack', '2026-12-30 05:05:26.201139-08'),
	(16, 1, 7, 'topup', 150, 150, 'Top-up', '2026-12-28 13:05:26.2014-08'),
	(17, 1, 7, 'purchase', 30, 120, '1 x Snack', '2026-12-29 21:05:26.201527-08'),
	(18, 1, 7, 'purchase', 30, 90, '1 x Snack', '2026-12-30 05:05:26.20164-08'),
	(19, 1, 8, 'topup', 200, 200, 'Top-up', '2026-12-28 13:05:26.201852-08'),
	(20, 1, 8, 'purchase', 35, 165, '1 x Snack', '2026-12-29 21:05:26.201962-08'),
	(21, 1, 8, 'purchase', 35, 130, '1 x Snack', '2026-12-30 05:05:26.202109-08'),
	(22, 1, 8, 'purchase', 35, 95, '1 x Snack', '2026-12-30 13:05:26.202213-08'),
	(23, 1, 8, 'purchase', 35, 60, '1 x Snack', '2026-12-30 21:05:26.202313-08'),
	(24, 1, 8, 'purchase', 35, 25, '1 x Snack', '2026-12-31 05:05:26.202413-08'),
	(25, 1, 10, 'topup', 300, 300, 'Top-up', '2026-12-28 13:05:26.202615-08'),
	(26, 1, 10, 'purchase', 40, 260, '1 x Snack', '2026-12-29 21:05:26.202715-08'),
	(27, 1, 10, 'purchase', 40, 220, '1 x Snack', '2026-12-30 05:05:26.202815-08'),
	(28, 1, 11, 'topup', 100, 100, 'Top-up', '2026-12-28 13:05:26.203001-08'),
	(29, 1, 11, 'purchase', 30, 70, '1 x Snack', '2026-12-29 21:05:26.203099-08'),
	(30, 1, 11, 'purchase', 30, 40, '1 x Snack', '2026-12-30 05:05:26.203198-08'),
	(31, 1, 13, 'topup', 200, 200, 'Top-up', '2026-12-28 13:05:26.203384-08'),
	(32, 1, 13, 'purchase', 15, 185, '1 x Snack', '2026-12-29 21:05:26.203595-08'),
	(33, 1, 13, 'purchase', 15, 170, '1 x Snack', '2026-12-30 05:05:26.203693-08'),
	(34, 1, 14, 'topup', 250, 250, 'Top-up', '2026-12-28 13:05:26.203948-08'),
	(35, 1, 14, 'purchase', 40, 210, '1 x Snack', '2026-12-29 21:05:26.204076-08'),
	(36, 1, 14, 'purchase', 40, 170, '1 x Snack', '2026-12-30 05:05:26.204187-08'),
	(37, 1, 16, 'topup', 100, 100, 'Top-up', '2026-12-28 13:05:26.204388-08'),
	(38, 1, 16, 'purchase', 35, 65, '1 x Snack', '2026-12-29 21:05:26.20449-08'),
	(39, 1, 16, 'purchase', 35, 30, '1 x Snack', '2026-12-30 05:05:26.204591-08'),
	(40, 1, 17, 'topup', 150, 150, 'Top-up', '2026-12-28 13:05:26.204783-08'),
	(41, 1, 17, 'purchase', 15, 135, '1 x Snack', '2026-12-29 21:05:26.204885-08'),
	(42, 1, 17, 'purchase', 15, 120, '1 x Snack', '2026-12-30 05:05:26.20498-08'),
	(43, 1, 19, 'topup', 250, 250, 'Top-up', '2026-12-28 13:05:26.205165-08'),
	(44, 1, 19, 'purchase', 30, 220, '1 x Snack', '2026-12-29 21:05:26.205267-08'),
	(45, 1, 19, 'purchase', 30, 190, '1 x Snack', '2026-12-30 05:05:26.205367-08'),
	(46, 1, 20, 'topup', 300, 300, 'Top-up', '2026-12-28 13:05:26.205557-08'),
	(47, 1, 20, 'purchase', 35, 265, '1 x Snack', '2026-12-29 21:05:26.205657-08'),
	(48, 1, 20, 'purchase', 35, 230, '1 x Snack', '2026-12-30 05:05:26.205757-08'),
	(49, 1, 22, 'topup', 150, 150, 'Top-up', '2026-12-28 13:05:26.205949-08'),
	(50, 1, 22, 'purchase', 40, 110, '1 x Snack', '2026-12-29 21:05:26.206045-08');
INSERT INTO public.canteen_ledger VALUES
	(51, 1, 22, 'purchase', 40, 70, '1 x Snack', '2026-12-30 05:05:26.206144-08'),
	(52, 1, 22, 'purchase', 40, 30, '1 x Snack', '2026-12-30 13:05:26.206243-08'),
	(53, 1, 23, 'topup', 200, 200, 'Top-up', '2026-12-28 13:05:26.206431-08'),
	(54, 1, 23, 'purchase', 30, 170, '1 x Snack', '2026-12-29 21:05:26.206528-08'),
	(55, 1, 23, 'purchase', 30, 140, '1 x Snack', '2026-12-30 05:05:26.206628-08'),
	(56, 1, 25, 'topup', 300, 300, 'Top-up', '2026-12-28 13:05:26.206818-08'),
	(57, 1, 25, 'purchase', 15, 285, '1 x Snack', '2026-12-29 21:05:26.206915-08'),
	(58, 1, 25, 'purchase', 15, 270, '1 x Snack', '2026-12-30 05:05:26.207014-08'),
	(59, 1, 26, 'topup', 100, 100, 'Top-up', '2026-12-28 13:05:26.207206-08'),
	(60, 1, 26, 'purchase', 40, 60, '1 x Snack', '2026-12-29 21:05:26.207302-08'),
	(61, 1, 26, 'purchase', 40, 20, '1 x Snack', '2026-12-30 05:05:26.207402-08'),
	(62, 1, 28, 'topup', 200, 200, 'Top-up', '2026-12-28 13:05:26.207589-08'),
	(63, 1, 28, 'purchase', 35, 165, '1 x Snack', '2026-12-29 21:05:26.207687-08'),
	(64, 1, 28, 'purchase', 35, 130, '1 x Snack', '2026-12-30 05:05:26.207785-08'),
	(65, 1, 29, 'topup', 250, 250, 'Top-up', '2026-12-28 13:05:26.208069-08'),
	(66, 1, 29, 'purchase', 15, 235, '1 x Snack', '2026-12-29 21:05:26.208165-08'),
	(67, 1, 29, 'purchase', 15, 220, '1 x Snack', '2026-12-30 05:05:26.208263-08'),
	(68, 1, 29, 'purchase', 15, 205, '1 x Snack', '2026-12-30 13:05:26.20836-08'),
	(69, 1, 29, 'purchase', 15, 190, '1 x Snack', '2026-12-30 21:05:26.208458-08'),
	(70, 1, 29, 'purchase', 15, 175, '1 x Snack', '2026-12-31 05:05:26.208553-08'),
	(71, 1, 31, 'topup', 100, 100, 'Top-up', '2026-12-28 13:05:26.208736-08'),
	(72, 1, 31, 'purchase', 30, 70, '1 x Snack', '2026-12-29 21:05:26.208834-08'),
	(73, 1, 31, 'purchase', 30, 40, '1 x Snack', '2026-12-30 05:05:26.208928-08'),
	(74, 1, 32, 'topup', 150, 150, 'Top-up', '2026-12-28 13:05:26.209111-08'),
	(75, 1, 32, 'purchase', 35, 115, '1 x Snack', '2026-12-29 21:05:26.209207-08'),
	(76, 1, 32, 'purchase', 35, 80, '1 x Snack', '2026-12-30 05:05:26.209303-08'),
	(77, 1, 34, 'topup', 250, 250, 'Top-up', '2026-12-28 13:05:26.209484-08'),
	(78, 1, 34, 'purchase', 40, 210, '1 x Snack', '2026-12-29 21:05:26.209579-08'),
	(79, 1, 34, 'purchase', 40, 170, '1 x Snack', '2026-12-30 05:05:26.209672-08'),
	(80, 1, 35, 'topup', 300, 300, 'Top-up', '2026-12-28 13:05:26.209859-08'),
	(81, 1, 35, 'purchase', 30, 270, '1 x Snack', '2026-12-29 21:05:26.20995-08'),
	(82, 1, 35, 'purchase', 30, 240, '1 x Snack', '2026-12-30 05:05:26.21004-08'),
	(83, 1, 37, 'topup', 150, 150, 'Top-up', '2026-12-28 13:05:26.210262-08'),
	(84, 1, 37, 'purchase', 15, 135, '1 x Snack', '2026-12-29 21:05:26.210686-08'),
	(85, 1, 37, 'purchase', 15, 120, '1 x Snack', '2026-12-30 05:05:26.210812-08'),
	(86, 1, 38, 'topup', 200, 200, 'Top-up', '2026-12-28 13:05:26.211019-08'),
	(87, 1, 38, 'purchase', 40, 160, '1 x Snack', '2026-12-29 21:05:26.211112-08'),
	(88, 1, 38, 'purchase', 40, 120, '1 x Snack', '2026-12-30 05:05:26.211212-08'),
	(89, 1, 40, 'topup', 300, 300, 'Top-up', '2026-12-28 13:05:26.21139-08'),
	(90, 1, 40, 'purchase', 35, 265, '1 x Snack', '2026-12-29 21:05:26.211486-08'),
	(91, 1, 40, 'purchase', 35, 230, '1 x Snack', '2026-12-30 05:05:26.211578-08'),
	(92, 1, 41, 'topup', 100, 100, 'Top-up', '2026-12-28 13:05:26.211752-08'),
	(93, 1, 41, 'purchase', 15, 85, '1 x Snack', '2026-12-29 21:05:26.211844-08'),
	(94, 1, 41, 'purchase', 15, 70, '1 x Snack', '2026-12-30 05:05:26.211932-08'),
	(95, 1, 43, 'topup', 200, 200, 'Top-up', '2026-12-28 13:05:26.212114-08'),
	(96, 1, 43, 'purchase', 30, 170, '1 x Snack', '2026-12-29 21:05:26.212205-08'),
	(97, 1, 43, 'purchase', 30, 140, '1 x Snack', '2026-12-30 05:05:26.212296-08'),
	(98, 1, 43, 'purchase', 30, 110, '1 x Snack', '2026-12-30 13:05:26.21239-08'),
	(99, 1, 43, 'purchase', 30, 80, '1 x Snack', '2026-12-30 21:05:26.21248-08'),
	(100, 1, 43, 'purchase', 30, 50, '1 x Snack', '2026-12-31 05:05:26.212851-08');
INSERT INTO public.canteen_ledger VALUES
	(101, 1, 44, 'topup', 250, 250, 'Top-up', '2026-12-28 13:05:26.21303-08'),
	(102, 1, 44, 'purchase', 35, 215, '1 x Snack', '2026-12-29 21:05:26.213313-08'),
	(103, 1, 44, 'purchase', 35, 180, '1 x Snack', '2026-12-30 05:05:26.213412-08'),
	(104, 1, 46, 'topup', 100, 100, 'Top-up', '2026-12-28 13:05:26.213601-08'),
	(105, 1, 46, 'purchase', 40, 60, '1 x Snack', '2026-12-29 21:05:26.213697-08'),
	(106, 1, 46, 'purchase', 40, 20, '1 x Snack', '2026-12-30 05:05:26.213794-08'),
	(107, 1, 47, 'topup', 150, 150, 'Top-up', '2026-12-28 13:05:26.213975-08'),
	(108, 1, 47, 'purchase', 30, 120, '1 x Snack', '2026-12-29 21:05:26.214069-08'),
	(109, 1, 47, 'purchase', 30, 90, '1 x Snack', '2026-12-30 05:05:26.214165-08'),
	(110, 1, 49, 'topup', 250, 250, 'Top-up', '2026-12-28 13:05:26.214344-08'),
	(111, 1, 49, 'purchase', 15, 235, '1 x Snack', '2026-12-29 21:05:26.214434-08'),
	(112, 1, 49, 'purchase', 15, 220, '1 x Snack', '2026-12-30 05:05:26.214528-08'),
	(113, 1, 50, 'topup', 300, 300, 'Top-up', '2026-12-28 13:05:26.214709-08'),
	(114, 1, 50, 'purchase', 40, 260, '1 x Snack', '2026-12-29 21:05:26.214802-08'),
	(115, 1, 50, 'purchase', 40, 220, '1 x Snack', '2026-12-30 05:05:26.214897-08'),
	(116, 1, 50, 'purchase', 40, 180, '1 x Snack', '2026-12-30 13:05:26.214987-08'),
	(117, 1, 50, 'purchase', 40, 140, '1 x Snack', '2026-12-30 21:05:26.215081-08'),
	(118, 1, 50, 'purchase', 40, 100, '1 x Snack', '2026-12-31 05:05:26.215174-08'),
	(119, 1, 52, 'topup', 150, 150, 'Top-up', '2026-12-28 13:05:26.215351-08'),
	(120, 1, 52, 'purchase', 35, 115, '1 x Snack', '2026-12-29 21:05:26.215441-08'),
	(121, 1, 52, 'purchase', 35, 80, '1 x Snack', '2026-12-30 05:05:26.215531-08'),
	(122, 1, 53, 'topup', 200, 200, 'Top-up', '2026-12-28 13:05:26.215755-08'),
	(123, 1, 53, 'purchase', 15, 185, '1 x Snack', '2026-12-29 21:05:26.215855-08'),
	(124, 1, 53, 'purchase', 15, 170, '1 x Snack', '2026-12-30 05:05:26.215989-08'),
	(125, 1, 55, 'topup', 300, 300, 'Top-up', '2026-12-28 13:05:26.216236-08'),
	(126, 1, 55, 'purchase', 30, 270, '1 x Snack', '2026-12-29 21:05:26.216344-08'),
	(127, 1, 55, 'purchase', 30, 240, '1 x Snack', '2026-12-30 05:05:26.216443-08'),
	(128, 1, 56, 'topup', 100, 100, 'Top-up', '2026-12-28 13:05:26.216638-08'),
	(129, 1, 56, 'purchase', 35, 65, '1 x Snack', '2026-12-29 21:05:26.216747-08'),
	(130, 1, 56, 'purchase', 35, 30, '1 x Snack', '2026-12-30 05:05:26.216862-08'),
	(131, 1, 58, 'topup', 200, 200, 'Top-up', '2026-12-28 13:05:26.217055-08'),
	(132, 1, 58, 'purchase', 40, 160, '1 x Snack', '2026-12-29 21:05:26.217149-08'),
	(133, 1, 58, 'purchase', 40, 120, '1 x Snack', '2026-12-30 05:05:26.217352-08'),
	(134, 1, 59, 'topup', 250, 250, 'Top-up', '2026-12-28 13:05:26.217527-08'),
	(135, 1, 59, 'purchase', 30, 220, '1 x Snack', '2026-12-29 21:05:26.217614-08'),
	(136, 1, 59, 'purchase', 30, 190, '1 x Snack', '2026-12-30 05:05:26.217711-08'),
	(137, 1, 61, 'topup', 100, 100, 'Top-up', '2026-12-28 13:05:26.217893-08'),
	(138, 1, 61, 'purchase', 15, 85, '1 x Snack', '2026-12-29 21:05:26.217988-08'),
	(139, 1, 61, 'purchase', 15, 70, '1 x Snack', '2026-12-30 05:05:26.218082-08'),
	(140, 1, 62, 'topup', 150, 150, 'Top-up', '2026-12-28 13:05:26.218254-08'),
	(141, 1, 62, 'purchase', 40, 110, '1 x Snack', '2026-12-29 21:05:26.218339-08'),
	(142, 1, 62, 'purchase', 40, 70, '1 x Snack', '2026-12-30 05:05:26.218424-08'),
	(143, 1, 64, 'topup', 250, 250, 'Top-up', '2026-12-28 13:05:26.218586-08'),
	(144, 1, 64, 'purchase', 35, 215, '1 x Snack', '2026-12-29 21:05:26.218671-08'),
	(145, 1, 64, 'purchase', 35, 180, '1 x Snack', '2026-12-30 05:05:26.218757-08'),
	(146, 1, 64, 'purchase', 35, 145, '1 x Snack', '2026-12-30 13:05:26.218845-08'),
	(147, 1, 64, 'purchase', 35, 110, '1 x Snack', '2026-12-30 21:05:26.218929-08'),
	(148, 1, 64, 'purchase', 35, 75, '1 x Snack', '2026-12-31 05:05:26.219015-08'),
	(149, 1, 65, 'topup', 300, 300, 'Top-up', '2026-12-28 13:05:26.219179-08'),
	(150, 1, 65, 'purchase', 15, 285, '1 x Snack', '2026-12-29 21:05:26.219264-08');
INSERT INTO public.canteen_ledger VALUES
	(151, 1, 65, 'purchase', 15, 270, '1 x Snack', '2026-12-30 05:05:26.219366-08'),
	(152, 1, 67, 'topup', 150, 150, 'Top-up', '2026-12-28 13:05:26.219556-08'),
	(153, 1, 67, 'purchase', 30, 120, '1 x Snack', '2026-12-29 21:05:26.219682-08'),
	(154, 1, 67, 'purchase', 30, 90, '1 x Snack', '2026-12-30 05:05:26.219816-08'),
	(155, 1, 68, 'topup', 200, 200, 'Top-up', '2026-12-28 13:05:26.219988-08'),
	(156, 1, 68, 'purchase', 35, 165, '1 x Snack', '2026-12-29 21:05:26.220096-08'),
	(157, 1, 68, 'purchase', 35, 130, '1 x Snack', '2026-12-30 05:05:26.220215-08'),
	(158, 1, 70, 'topup', 300, 300, 'Top-up', '2026-12-28 13:05:26.220367-08'),
	(159, 1, 70, 'purchase', 40, 260, '1 x Snack', '2026-12-29 21:05:26.220452-08'),
	(160, 1, 70, 'purchase', 40, 220, '1 x Snack', '2026-12-30 05:05:26.220533-08'),
	(161, 1, 71, 'topup', 100, 100, 'Top-up', '2026-12-28 13:05:26.220678-08'),
	(162, 1, 71, 'purchase', 30, 70, '1 x Snack', '2026-12-29 21:05:26.220759-08'),
	(163, 1, 71, 'purchase', 30, 40, '1 x Snack', '2026-12-30 05:05:26.220852-08'),
	(164, 1, 71, 'purchase', 30, 10, '1 x Snack', '2026-12-30 13:05:26.220927-08'),
	(165, 1, 73, 'topup', 200, 200, 'Top-up', '2026-12-28 13:05:26.221076-08'),
	(166, 1, 73, 'purchase', 15, 185, '1 x Snack', '2026-12-29 21:05:26.221147-08'),
	(167, 1, 73, 'purchase', 15, 170, '1 x Snack', '2026-12-30 05:05:26.221359-08'),
	(168, 1, 74, 'topup', 250, 250, 'Top-up', '2026-12-28 13:05:26.221915-08'),
	(169, 1, 74, 'purchase', 40, 210, '1 x Snack', '2026-12-29 21:05:26.22203-08'),
	(170, 1, 74, 'purchase', 40, 170, '1 x Snack', '2026-12-30 05:05:26.222161-08'),
	(171, 1, 76, 'topup', 100, 100, 'Top-up', '2026-12-28 13:05:26.222333-08'),
	(172, 1, 76, 'purchase', 35, 65, '1 x Snack', '2026-12-29 21:05:26.222411-08'),
	(173, 1, 76, 'purchase', 35, 30, '1 x Snack', '2026-12-30 05:05:26.222486-08'),
	(174, 1, 77, 'topup', 150, 150, 'Top-up', '2026-12-28 13:05:26.222631-08'),
	(175, 1, 77, 'purchase', 15, 135, '1 x Snack', '2026-12-29 21:05:26.222716-08'),
	(176, 1, 77, 'purchase', 15, 120, '1 x Snack', '2026-12-30 05:05:26.222792-08'),
	(177, 1, 79, 'topup', 250, 250, 'Top-up', '2026-12-28 13:05:26.222921-08'),
	(178, 1, 79, 'purchase', 30, 220, '1 x Snack', '2026-12-29 21:05:26.222988-08'),
	(179, 1, 79, 'purchase', 30, 190, '1 x Snack', '2026-12-30 05:05:26.223058-08'),
	(180, 1, 80, 'topup', 300, 300, 'Top-up', '2026-12-28 13:05:26.223186-08'),
	(181, 1, 80, 'purchase', 35, 265, '1 x Snack', '2026-12-29 21:05:26.223253-08'),
	(182, 1, 80, 'purchase', 35, 230, '1 x Snack', '2026-12-30 05:05:26.223323-08'),
	(183, 1, 82, 'topup', 150, 150, 'Top-up', '2026-12-28 13:05:26.223449-08'),
	(184, 1, 82, 'purchase', 40, 110, '1 x Snack', '2026-12-29 21:05:26.22352-08'),
	(185, 1, 82, 'purchase', 40, 70, '1 x Snack', '2026-12-30 05:05:26.223589-08'),
	(186, 1, 83, 'topup', 200, 200, 'Top-up', '2026-12-28 13:05:26.223735-08'),
	(187, 1, 83, 'purchase', 30, 170, '1 x Snack', '2026-12-29 21:05:26.223804-08'),
	(188, 1, 83, 'purchase', 30, 140, '1 x Snack', '2026-12-30 05:05:26.223876-08'),
	(189, 1, 85, 'topup', 300, 300, 'Top-up', '2026-12-28 13:05:26.224-08'),
	(190, 1, 85, 'purchase', 15, 285, '1 x Snack', '2026-12-29 21:05:26.224069-08'),
	(191, 1, 85, 'purchase', 15, 270, '1 x Snack', '2026-12-30 05:05:26.224134-08'),
	(192, 1, 85, 'purchase', 15, 255, '1 x Snack', '2026-12-30 13:05:26.2242-08'),
	(193, 1, 85, 'purchase', 15, 240, '1 x Snack', '2026-12-30 21:05:26.224268-08'),
	(194, 1, 85, 'purchase', 15, 225, '1 x Snack', '2026-12-31 05:05:26.224334-08'),
	(195, 1, 86, 'topup', 100, 100, 'Top-up', '2026-12-28 13:05:26.224457-08'),
	(196, 1, 86, 'purchase', 40, 60, '1 x Snack', '2026-12-29 21:05:26.224521-08'),
	(197, 1, 86, 'purchase', 40, 20, '1 x Snack', '2026-12-30 05:05:26.224592-08'),
	(198, 1, 88, 'topup', 200, 200, 'Top-up', '2026-12-28 13:05:26.224714-08'),
	(199, 1, 88, 'purchase', 35, 165, '1 x Snack', '2026-12-29 21:05:26.224777-08'),
	(200, 1, 88, 'purchase', 35, 130, '1 x Snack', '2026-12-30 05:05:26.224952-08');
INSERT INTO public.canteen_ledger VALUES
	(201, 1, 89, 'topup', 250, 250, 'Top-up', '2026-12-28 13:05:26.225074-08'),
	(202, 1, 89, 'purchase', 15, 235, '1 x Snack', '2026-12-29 21:05:26.225163-08'),
	(203, 1, 89, 'purchase', 15, 220, '1 x Snack', '2026-12-30 05:05:26.225282-08'),
	(204, 3, 105, 'topup', 100, 100, 'Top-up', '2026-12-28 13:05:26.237125-08'),
	(205, 3, 105, 'purchase', 15, 85, '1 x Snack', '2026-12-29 21:05:26.237198-08'),
	(206, 3, 105, 'purchase', 15, 70, '1 x Snack', '2026-12-30 05:05:26.237269-08'),
	(207, 3, 105, 'purchase', 15, 55, '1 x Snack', '2026-12-30 13:05:26.237335-08'),
	(208, 3, 105, 'purchase', 15, 40, '1 x Snack', '2026-12-30 21:05:26.237403-08'),
	(209, 3, 105, 'purchase', 15, 25, '1 x Snack', '2026-12-31 05:05:26.237488-08'),
	(210, 3, 106, 'topup', 150, 150, 'Top-up', '2026-12-28 13:05:26.237631-08'),
	(211, 3, 106, 'purchase', 40, 110, '1 x Snack', '2026-12-29 21:05:26.237711-08'),
	(212, 3, 106, 'purchase', 40, 70, '1 x Snack', '2026-12-30 05:05:26.237783-08'),
	(213, 3, 108, 'topup', 250, 250, 'Top-up', '2026-12-28 13:05:26.237907-08'),
	(214, 3, 108, 'purchase', 35, 215, '1 x Snack', '2026-12-29 21:05:26.237971-08'),
	(215, 3, 108, 'purchase', 35, 180, '1 x Snack', '2026-12-30 05:05:26.238035-08'),
	(216, 3, 109, 'topup', 300, 300, 'Top-up', '2026-12-28 13:05:26.238192-08'),
	(217, 3, 109, 'purchase', 15, 285, '1 x Snack', '2026-12-29 21:05:26.23826-08'),
	(218, 3, 109, 'purchase', 15, 270, '1 x Snack', '2026-12-30 05:05:26.238452-08'),
	(219, 3, 111, 'topup', 150, 150, 'Top-up', '2026-12-28 13:05:26.238578-08'),
	(220, 3, 111, 'purchase', 30, 120, '1 x Snack', '2026-12-29 21:05:26.238646-08'),
	(221, 3, 111, 'purchase', 30, 90, '1 x Snack', '2026-12-30 05:05:26.238715-08'),
	(222, 3, 112, 'topup', 200, 200, 'Top-up', '2026-12-28 13:05:26.238835-08'),
	(223, 3, 112, 'purchase', 35, 165, '1 x Snack', '2026-12-29 21:05:26.238899-08'),
	(224, 3, 112, 'purchase', 35, 130, '1 x Snack', '2026-12-30 05:05:26.238964-08'),
	(225, 3, 112, 'purchase', 35, 95, '1 x Snack', '2026-12-30 13:05:26.239037-08'),
	(226, 3, 112, 'purchase', 35, 60, '1 x Snack', '2026-12-30 21:05:26.239107-08'),
	(227, 3, 112, 'purchase', 35, 25, '1 x Snack', '2026-12-31 05:05:26.239175-08'),
	(228, 3, 114, 'topup', 300, 300, 'Top-up', '2026-12-28 13:05:26.239322-08'),
	(229, 3, 114, 'purchase', 40, 260, '1 x Snack', '2026-12-29 21:05:26.239419-08'),
	(230, 3, 114, 'purchase', 40, 220, '1 x Snack', '2026-12-30 05:05:26.23949-08'),
	(231, 3, 115, 'topup', 100, 100, 'Top-up', '2026-12-28 13:05:26.239631-08'),
	(232, 3, 115, 'purchase', 30, 70, '1 x Snack', '2026-12-29 21:05:26.239699-08'),
	(233, 3, 115, 'purchase', 30, 40, '1 x Snack', '2026-12-30 05:05:26.23977-08'),
	(234, 3, 117, 'topup', 200, 200, 'Top-up', '2026-12-28 13:05:26.239904-08'),
	(235, 3, 117, 'purchase', 15, 185, '1 x Snack', '2026-12-29 21:05:26.239976-08'),
	(236, 3, 117, 'purchase', 15, 170, '1 x Snack', '2026-12-30 05:05:26.240051-08'),
	(237, 3, 118, 'topup', 250, 250, 'Top-up', '2026-12-28 13:05:26.240189-08'),
	(238, 3, 118, 'purchase', 40, 210, '1 x Snack', '2026-12-29 21:05:26.240258-08'),
	(239, 3, 118, 'purchase', 40, 170, '1 x Snack', '2026-12-30 05:05:26.240326-08'),
	(240, 3, 120, 'topup', 100, 100, 'Top-up', '2026-12-28 13:05:26.240456-08'),
	(241, 3, 120, 'purchase', 35, 65, '1 x Snack', '2026-12-29 21:05:26.240524-08'),
	(242, 3, 120, 'purchase', 35, 30, '1 x Snack', '2026-12-30 05:05:26.24059-08'),
	(243, 3, 121, 'topup', 150, 150, 'Top-up', '2026-12-28 13:05:26.240717-08'),
	(244, 3, 121, 'purchase', 15, 135, '1 x Snack', '2026-12-29 21:05:26.240784-08'),
	(245, 3, 121, 'purchase', 15, 120, '1 x Snack', '2026-12-30 05:05:26.240864-08'),
	(246, 3, 123, 'topup', 250, 250, 'Top-up', '2026-12-28 13:05:26.240989-08'),
	(247, 3, 123, 'purchase', 30, 220, '1 x Snack', '2026-12-29 21:05:26.241055-08'),
	(248, 3, 123, 'purchase', 30, 190, '1 x Snack', '2026-12-30 05:05:26.241123-08'),
	(249, 3, 124, 'topup', 300, 300, 'Top-up', '2026-12-28 13:05:26.241257-08'),
	(250, 3, 124, 'purchase', 35, 265, '1 x Snack', '2026-12-29 21:05:26.241328-08');
INSERT INTO public.canteen_ledger VALUES
	(251, 3, 124, 'purchase', 35, 230, '1 x Snack', '2026-12-30 05:05:26.241504-08'),
	(252, 3, 126, 'topup', 150, 150, 'Top-up', '2026-12-28 13:05:26.241641-08'),
	(253, 3, 126, 'purchase', 40, 110, '1 x Snack', '2026-12-29 21:05:26.241707-08'),
	(254, 3, 126, 'purchase', 40, 70, '1 x Snack', '2026-12-30 05:05:26.241778-08'),
	(255, 3, 126, 'purchase', 40, 30, '1 x Snack', '2026-12-30 13:05:26.241845-08'),
	(256, 3, 127, 'topup', 200, 200, 'Top-up', '2026-12-28 13:05:26.241969-08'),
	(257, 3, 127, 'purchase', 30, 170, '1 x Snack', '2026-12-29 21:05:26.242038-08'),
	(258, 3, 127, 'purchase', 30, 140, '1 x Snack', '2026-12-30 05:05:26.242105-08'),
	(259, 3, 129, 'topup', 300, 300, 'Top-up', '2026-12-28 13:05:26.242228-08'),
	(260, 3, 129, 'purchase', 15, 285, '1 x Snack', '2026-12-29 21:05:26.242299-08'),
	(261, 3, 129, 'purchase', 15, 270, '1 x Snack', '2026-12-30 05:05:26.24237-08'),
	(262, 3, 130, 'topup', 100, 100, 'Top-up', '2026-12-28 13:05:26.242497-08'),
	(263, 3, 130, 'purchase', 40, 60, '1 x Snack', '2026-12-29 21:05:26.242563-08'),
	(264, 3, 130, 'purchase', 40, 20, '1 x Snack', '2026-12-30 05:05:26.242629-08'),
	(265, 3, 132, 'topup', 200, 200, 'Top-up', '2026-12-28 13:05:26.242752-08'),
	(266, 3, 132, 'purchase', 35, 165, '1 x Snack', '2026-12-29 21:05:26.242824-08'),
	(267, 3, 132, 'purchase', 35, 130, '1 x Snack', '2026-12-30 05:05:26.242896-08'),
	(268, 3, 133, 'topup', 250, 250, 'Top-up', '2026-12-28 13:05:26.24303-08'),
	(269, 3, 133, 'purchase', 15, 235, '1 x Snack', '2026-12-29 21:05:26.2431-08'),
	(270, 3, 133, 'purchase', 15, 220, '1 x Snack', '2026-12-30 05:05:26.24317-08'),
	(271, 3, 133, 'purchase', 15, 205, '1 x Snack', '2026-12-30 13:05:26.243247-08'),
	(272, 3, 133, 'purchase', 15, 190, '1 x Snack', '2026-12-30 21:05:26.243323-08'),
	(273, 3, 133, 'purchase', 15, 175, '1 x Snack', '2026-12-31 05:05:26.243394-08'),
	(274, 3, 135, 'topup', 100, 100, 'Top-up', '2026-12-28 13:05:26.243531-08'),
	(275, 3, 135, 'purchase', 30, 70, '1 x Snack', '2026-12-29 21:05:26.243603-08'),
	(276, 3, 135, 'purchase', 30, 40, '1 x Snack', '2026-12-30 05:05:26.243675-08'),
	(277, 3, 136, 'topup', 150, 150, 'Top-up', '2026-12-28 13:05:26.243808-08'),
	(278, 3, 136, 'purchase', 35, 115, '1 x Snack', '2026-12-29 21:05:26.243878-08'),
	(279, 3, 136, 'purchase', 35, 80, '1 x Snack', '2026-12-30 05:05:26.243947-08'),
	(280, 3, 138, 'topup', 250, 250, 'Top-up', '2026-12-28 13:05:26.244078-08'),
	(281, 3, 138, 'purchase', 40, 210, '1 x Snack', '2026-12-29 21:05:26.244148-08'),
	(282, 3, 138, 'purchase', 40, 170, '1 x Snack', '2026-12-30 05:05:26.244218-08'),
	(283, 3, 139, 'topup', 300, 300, 'Top-up', '2026-12-28 13:05:26.24435-08'),
	(284, 3, 139, 'purchase', 30, 270, '1 x Snack', '2026-12-29 21:05:26.244418-08'),
	(285, 3, 139, 'purchase', 30, 240, '1 x Snack', '2026-12-30 05:05:26.244598-08');


--
-- Data for Name: canteen_wallets; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.canteen_wallets VALUES
	(2, 1, 70),
	(4, 1, 180),
	(5, 1, 270),
	(7, 1, 90),
	(8, 1, 25),
	(10, 1, 220),
	(11, 1, 40),
	(13, 1, 170),
	(14, 1, 170),
	(16, 1, 30),
	(17, 1, 120),
	(19, 1, 190),
	(20, 1, 230),
	(22, 1, 30),
	(23, 1, 140),
	(25, 1, 270),
	(26, 1, 20),
	(28, 1, 130),
	(29, 1, 175),
	(31, 1, 40),
	(32, 1, 80),
	(34, 1, 170),
	(35, 1, 240),
	(37, 1, 120),
	(38, 1, 120),
	(40, 1, 230),
	(41, 1, 70),
	(43, 1, 50),
	(44, 1, 180),
	(46, 1, 20),
	(47, 1, 90),
	(49, 1, 220),
	(50, 1, 100),
	(52, 1, 80),
	(53, 1, 170),
	(55, 1, 240),
	(56, 1, 30),
	(58, 1, 120),
	(59, 1, 190),
	(61, 1, 70),
	(62, 1, 70),
	(64, 1, 75),
	(65, 1, 270),
	(67, 1, 90),
	(68, 1, 130),
	(70, 1, 220),
	(71, 1, 10),
	(73, 1, 170),
	(74, 1, 170),
	(76, 1, 30);
INSERT INTO public.canteen_wallets VALUES
	(77, 1, 120),
	(79, 1, 190),
	(80, 1, 230),
	(82, 1, 70),
	(83, 1, 140),
	(85, 1, 225),
	(86, 1, 20),
	(88, 1, 130),
	(89, 1, 220),
	(105, 3, 25),
	(106, 3, 70),
	(108, 3, 180),
	(109, 3, 270),
	(111, 3, 90),
	(112, 3, 25),
	(114, 3, 220),
	(115, 3, 40),
	(117, 3, 170),
	(118, 3, 170),
	(120, 3, 30),
	(121, 3, 120),
	(123, 3, 190),
	(124, 3, 230),
	(126, 3, 30),
	(127, 3, 140),
	(129, 3, 270),
	(130, 3, 20),
	(132, 3, 130),
	(133, 3, 175),
	(135, 3, 40),
	(136, 3, 80),
	(138, 3, 170),
	(139, 3, 240),
	(1, 1, 25);


--
-- Data for Name: certificates; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: classes; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.classes VALUES
	(1, 1, 'Pre-KG', 0, 1),
	(2, 1, 'KG-1', 1, 2),
	(3, 1, 'KG-2', 2, 3),
	(5, 1, 'Grade 2A', 4, 5),
	(6, 1, 'Grade 2B', 5, 6),
	(7, 1, 'Grade 3', 6, 7),
	(8, 1, 'Grade 4', 7, 8),
	(9, 1, 'Grade 5', 8, 9),
	(4, 1, 'Grade 1', 3, 4),
	(22, 3, 'LKG', 1, 14),
	(23, 3, 'UKG', 2, 15),
	(24, 3, 'Class 1', 3, 16),
	(25, 3, 'Class 2', 4, 17),
	(26, 3, 'Class 3', 5, 13),
	(21, 3, 'Nursery', 0, 15);


--
-- Data for Name: concessions; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.concessions VALUES
	(1, 1, 1, 'sibling', 'percent', 10, NULL, 'Second child in school', '2026-04-01', NULL, true, '2026-12-31 13:05:03.187929-08'),
	(2, 1, 2, 'staff_child', 'percent', 50, NULL, 'Child of a teacher', '2026-04-01', NULL, true, '2026-12-31 13:05:03.18832-08'),
	(3, 1, 3, 'merit', 'fixed', 200, 1, 'Topper in annual exam', '2026-04-01', NULL, true, '2026-12-31 13:05:03.188534-08'),
	(4, 1, 4, 'need', 'percent', 25, NULL, 'Fee waiver approved by principal', '2026-04-01', '2027-03-31', true, '2026-12-31 13:05:03.18876-08'),
	(5, 1, 5, 'sibling', 'fixed', 150, NULL, 'Third child in school', '2026-04-01', NULL, true, '2026-12-31 13:05:03.189203-08'),
	(6, 3, 105, 'sibling', 'percent', 10, NULL, 'Second child in school', '2026-04-01', NULL, true, '2026-12-31 13:05:03.190227-08'),
	(7, 3, 106, 'staff_child', 'percent', 50, NULL, 'Child of a teacher', '2026-04-01', NULL, true, '2026-12-31 13:05:03.190397-08'),
	(8, 3, 107, 'merit', 'fixed', 200, 4, 'Topper in annual exam', '2026-04-01', NULL, true, '2026-12-31 13:05:03.190546-08'),
	(9, 3, 108, 'need', 'percent', 25, NULL, 'Fee waiver approved by principal', '2026-04-01', '2027-03-31', true, '2026-12-31 13:05:03.190699-08'),
	(10, 3, 109, 'sibling', 'fixed', 150, NULL, 'Third child in school', '2026-04-01', NULL, true, '2026-12-31 13:05:03.190843-08');


--
-- Data for Name: custom_fields; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.custom_fields VALUES
	(2, 3, 'students', 'blood_group', 'Blood group', 'choice', 'A+,B+,O+,AB+', false, 1),
	(3, 3, 'students', 'house', 'House', 'choice', 'Red,Blue,Green,Yellow', false, 1),
	(4, 3, 'staff', 'qualification', 'Qualification', 'text', '', false, 1);


--
-- Data for Name: diary; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.diary VALUES
	(1, 1, 4, NULL, NULL, 2, 'Class Teacher', 'summary', 'Revised counting.', '2026-12-31', '2026-12-31 01:51:11.339689-08'),
	(2, 1, 5, NULL, 3, 7, 'Maths Subject Teacher', 'summary', 'Fractions intro', '2026-12-31', '2026-12-31 01:51:14.031553-08'),
	(3, 1, 4, NULL, 3, 7, 'Maths Subject Teacher', 'summary', 'nope', '2026-12-31', '2026-12-31 01:51:14.046445-08');


--
-- Data for Name: driver_location; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: drivers; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.drivers VALUES
	(1, 1, 'Ramesh Kumar', '0000000000', NULL, NULL, '3634c85bf85bbfb1ae34c7f68875424e'),
	(2, 1, 'Ramesh Kumar', '0000000000', NULL, NULL, '1b9267d1742ab209137358a0afdb3261'),
	(3, 1, 'Ramesh Kumar', '0000000000', NULL, NULL, 'c0ecee12a6155f06bda7fce5a9d2515d');


--
-- Data for Name: events; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.events VALUES
	(1, 1, 'Independence Day', 'holiday', '2026-08-15', '2026-08-15', NULL, '2026-12-31 13:04:34.788002-08'),
	(2, 1, 'Ganesh Chaturthi', 'holiday', '2026-09-14', '2026-09-14', NULL, '2026-12-31 13:04:34.789804-08'),
	(3, 1, 'Unit Test 1', 'exam', '2026-07-20', '2026-07-24', NULL, '2026-12-31 13:04:34.790275-08'),
	(4, 1, 'Parent-Teacher Meeting (Term 1)', 'ptm', '2026-08-29', '2026-08-29', NULL, '2026-12-31 13:04:34.790622-08'),
	(5, 1, 'Teachers'' Day Celebration', 'event', '2026-09-05', '2026-09-05', NULL, '2026-12-31 13:04:34.790913-08'),
	(6, 1, 'Half-Yearly Exams', 'exam', '2026-09-21', '2026-09-30', NULL, '2026-12-31 13:04:34.791117-08'),
	(7, 1, 'Gandhi Jayanti', 'holiday', '2026-10-02', '2026-10-02', NULL, '2026-12-31 13:04:34.791307-08'),
	(8, 1, 'Dussehra', 'holiday', '2026-10-20', '2026-10-20', NULL, '2026-12-31 13:04:34.791772-08'),
	(9, 1, 'Diwali Break', 'holiday', '2026-11-07', '2026-11-11', NULL, '2026-12-31 13:04:34.792101-08'),
	(10, 1, 'Children''s Day Fun Fair', 'event', '2026-11-14', '2026-11-14', NULL, '2026-12-31 13:04:34.792261-08'),
	(11, 1, 'Unit Test 2', 'exam', '2026-11-23', '2026-11-27', NULL, '2026-12-31 13:04:34.792391-08'),
	(12, 1, 'Christmas', 'holiday', '2026-12-25', '2026-12-25', NULL, '2026-12-31 13:04:34.792563-08'),
	(13, 1, 'Winter Break', 'holiday', '2026-12-28', '2027-01-03', NULL, '2026-12-31 13:04:34.792739-08'),
	(14, 1, 'Annual Day', 'event', '2027-01-16', '2027-01-16', NULL, '2026-12-31 13:04:34.792925-08'),
	(15, 1, 'Republic Day', 'holiday', '2027-01-26', '2027-01-26', NULL, '2026-12-31 13:04:34.793066-08'),
	(16, 1, 'Parent-Teacher Meeting (Term 2)', 'ptm', '2027-02-06', '2027-02-06', NULL, '2026-12-31 13:04:34.793197-08'),
	(17, 1, 'Sports Day', 'event', '2027-02-20', '2027-02-20', NULL, '2026-12-31 13:04:34.793322-08'),
	(18, 1, 'Holi', 'holiday', '2027-03-22', '2027-03-22', NULL, '2026-12-31 13:04:34.793462-08'),
	(19, 1, 'Annual Exams', 'exam', '2027-03-08', '2027-03-19', NULL, '2026-12-31 13:04:34.793599-08'),
	(20, 1, 'Result Day and PTM', 'ptm', '2027-03-31', '2027-03-31', NULL, '2026-12-31 13:04:34.793768-08'),
	(21, 3, 'Independence Day', 'holiday', '2026-08-15', '2026-08-15', NULL, '2026-12-31 13:04:34.796725-08'),
	(22, 3, 'Ganesh Chaturthi', 'holiday', '2026-09-14', '2026-09-14', NULL, '2026-12-31 13:04:34.796877-08'),
	(23, 3, 'Unit Test 1', 'exam', '2026-07-20', '2026-07-24', NULL, '2026-12-31 13:04:34.797021-08'),
	(24, 3, 'Parent-Teacher Meeting (Term 1)', 'ptm', '2026-08-29', '2026-08-29', NULL, '2026-12-31 13:04:34.797172-08'),
	(25, 3, 'Teachers'' Day Celebration', 'event', '2026-09-05', '2026-09-05', NULL, '2026-12-31 13:04:34.797303-08'),
	(26, 3, 'Half-Yearly Exams', 'exam', '2026-09-21', '2026-09-30', NULL, '2026-12-31 13:04:34.797437-08'),
	(27, 3, 'Gandhi Jayanti', 'holiday', '2026-10-02', '2026-10-02', NULL, '2026-12-31 13:04:34.797568-08'),
	(28, 3, 'Dussehra', 'holiday', '2026-10-20', '2026-10-20', NULL, '2026-12-31 13:04:34.797701-08'),
	(29, 3, 'Diwali Break', 'holiday', '2026-11-07', '2026-11-11', NULL, '2026-12-31 13:04:34.79784-08'),
	(30, 3, 'Children''s Day Fun Fair', 'event', '2026-11-14', '2026-11-14', NULL, '2026-12-31 13:04:34.79797-08'),
	(31, 3, 'Unit Test 2', 'exam', '2026-11-23', '2026-11-27', NULL, '2026-12-31 13:04:34.798109-08'),
	(32, 3, 'Christmas', 'holiday', '2026-12-25', '2026-12-25', NULL, '2026-12-31 13:04:34.798254-08'),
	(33, 3, 'Winter Break', 'holiday', '2026-12-28', '2027-01-03', NULL, '2026-12-31 13:04:34.798399-08'),
	(34, 3, 'Annual Day', 'event', '2027-01-16', '2027-01-16', NULL, '2026-12-31 13:04:34.798586-08'),
	(35, 3, 'Republic Day', 'holiday', '2027-01-26', '2027-01-26', NULL, '2026-12-31 13:04:34.798828-08'),
	(36, 3, 'Parent-Teacher Meeting (Term 2)', 'ptm', '2027-02-06', '2027-02-06', NULL, '2026-12-31 13:04:34.798979-08'),
	(37, 3, 'Sports Day', 'event', '2027-02-20', '2027-02-20', NULL, '2026-12-31 13:04:34.799112-08'),
	(38, 3, 'Holi', 'holiday', '2027-03-22', '2027-03-22', NULL, '2026-12-31 13:04:34.79923-08'),
	(39, 3, 'Annual Exams', 'exam', '2027-03-08', '2027-03-19', NULL, '2026-12-31 13:04:34.799344-08'),
	(40, 3, 'Result Day and PTM', 'ptm', '2027-03-31', '2027-03-31', NULL, '2026-12-31 13:04:34.799458-08');


--
-- Data for Name: exams; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.exams VALUES
	(1, 1, 'Term 1'),
	(2, 1, 'Term 2'),
	(5, 3, 'Unit Test 1'),
	(6, 3, 'Half Yearly'),
	(7, 3, 'Annual');


--
-- Data for Name: fee_amounts; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.fee_amounts VALUES
	(1, 1, 950),
	(2, 1, 2500),
	(3, 1, 1800),
	(1, 2, 1050),
	(2, 2, 2500),
	(3, 2, 1800),
	(1, 3, 1150),
	(2, 3, 2500),
	(3, 3, 1800),
	(1, 4, 1350),
	(2, 4, 2500),
	(3, 4, 1800),
	(1, 5, 1450),
	(2, 5, 2500),
	(3, 5, 1800),
	(1, 6, 1450),
	(2, 6, 2500),
	(3, 6, 1800),
	(1, 7, 1550),
	(2, 7, 2500),
	(3, 7, 1800),
	(1, 8, 1650),
	(2, 8, 2500),
	(3, 8, 1800),
	(1, 9, 1750),
	(2, 9, 2500),
	(3, 9, 1800),
	(4, 21, 1800),
	(5, 21, 300),
	(6, 21, 5000),
	(4, 22, 2000),
	(5, 22, 300),
	(6, 22, 5000),
	(4, 23, 2200),
	(5, 23, 300),
	(6, 23, 5000),
	(4, 24, 2600),
	(5, 24, 300),
	(6, 24, 5000),
	(4, 25, 2800),
	(5, 25, 300),
	(6, 25, 5000),
	(4, 26, 3000),
	(5, 26, 300),
	(6, 26, 5000);


--
-- Data for Name: fee_heads; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.fee_heads VALUES
	(1, 1, 'Tuition fee', true),
	(2, 1, 'Admission fee', false),
	(3, 1, 'Annual charges', false),
	(4, 3, 'Tuition', true),
	(5, 3, 'Activity fee', true),
	(6, 3, 'Admission', false);


--
-- Data for Name: fine_rules; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.fine_rules VALUES
	(1, true, 5, 'per_day', 5, 100),
	(3, true, 5, 'per_day', 5, 100);


--
-- Data for Name: gate_authorised; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.gate_authorised VALUES
	(1, 1, 1, 'Rakesh Kulkarni', 'Father', '00000 14000', '$2b$08$MCH8SieQdIvoHxu8zN0/7umMbUH/pqGM.QCG7.rFd1bDh0aG9YPE2', true, 'school', '2026-12-31 13:05:17.032113-08'),
	(2, 1, 1, 'Sita Kulkarni', 'Mother', '00000 14001', '$2b$08$MCH8SieQdIvoHxu8zN0/7umMbUH/pqGM.QCG7.rFd1bDh0aG9YPE2', true, 'parent', '2026-12-31 13:05:17.032362-08'),
	(3, 1, 2, 'Sita Pandey', 'Mother', '00000 14010', '$2b$08$MCH8SieQdIvoHxu8zN0/7umMbUH/pqGM.QCG7.rFd1bDh0aG9YPE2', true, 'school', '2026-12-31 13:05:17.03251-08'),
	(4, 1, 2, 'Mohan Pandey', 'Uncle', '00000 14011', '$2b$08$MCH8SieQdIvoHxu8zN0/7umMbUH/pqGM.QCG7.rFd1bDh0aG9YPE2', true, 'parent', '2026-12-31 13:05:17.03266-08'),
	(5, 1, 2, 'Kamla Pandey', 'Grandmother', '00000 14012', '$2b$08$MCH8SieQdIvoHxu8zN0/7umMbUH/pqGM.QCG7.rFd1bDh0aG9YPE2', true, 'parent', '2026-12-31 13:05:17.032801-08'),
	(6, 1, 3, 'Mohan Saxena', 'Uncle', '00000 14020', '$2b$08$MCH8SieQdIvoHxu8zN0/7umMbUH/pqGM.QCG7.rFd1bDh0aG9YPE2', true, 'school', '2026-12-31 13:05:17.032976-08'),
	(7, 1, 3, 'Kamla Saxena', 'Grandmother', '00000 14021', '$2b$08$MCH8SieQdIvoHxu8zN0/7umMbUH/pqGM.QCG7.rFd1bDh0aG9YPE2', true, 'parent', '2026-12-31 13:05:17.033134-08'),
	(8, 1, 4, 'Kamla Bhatt', 'Grandmother', '00000 14030', '$2b$08$MCH8SieQdIvoHxu8zN0/7umMbUH/pqGM.QCG7.rFd1bDh0aG9YPE2', true, 'school', '2026-12-31 13:05:17.033261-08'),
	(9, 1, 4, 'Deepak Bhatt', 'Neighbour', '00000 14031', '$2b$08$MCH8SieQdIvoHxu8zN0/7umMbUH/pqGM.QCG7.rFd1bDh0aG9YPE2', true, 'parent', '2026-12-31 13:05:17.033381-08'),
	(10, 1, 4, 'Rakesh Bhatt', 'Father', '00000 14032', '$2b$08$MCH8SieQdIvoHxu8zN0/7umMbUH/pqGM.QCG7.rFd1bDh0aG9YPE2', true, 'parent', '2026-12-31 13:05:17.033524-08'),
	(11, 1, 5, 'Deepak Rao', 'Neighbour', '00000 14040', '$2b$08$MCH8SieQdIvoHxu8zN0/7umMbUH/pqGM.QCG7.rFd1bDh0aG9YPE2', true, 'school', '2026-12-31 13:05:17.033656-08'),
	(12, 1, 5, 'Rakesh Rao', 'Father', '00000 14041', '$2b$08$MCH8SieQdIvoHxu8zN0/7umMbUH/pqGM.QCG7.rFd1bDh0aG9YPE2', true, 'parent', '2026-12-31 13:05:17.033781-08'),
	(13, 1, 6, 'Rakesh Rao', 'Father', '00000 14050', '$2b$08$MCH8SieQdIvoHxu8zN0/7umMbUH/pqGM.QCG7.rFd1bDh0aG9YPE2', true, 'school', '2026-12-31 13:05:17.033901-08'),
	(14, 1, 6, 'Sita Rao', 'Mother', '00000 14051', '$2b$08$MCH8SieQdIvoHxu8zN0/7umMbUH/pqGM.QCG7.rFd1bDh0aG9YPE2', true, 'parent', '2026-12-31 13:05:17.034032-08'),
	(15, 1, 6, 'Mohan Rao', 'Uncle', '00000 14052', '$2b$08$MCH8SieQdIvoHxu8zN0/7umMbUH/pqGM.QCG7.rFd1bDh0aG9YPE2', true, 'parent', '2026-12-31 13:05:17.034166-08'),
	(16, 1, 7, 'Sita Joshi', 'Mother', '00000 14060', '$2b$08$MCH8SieQdIvoHxu8zN0/7umMbUH/pqGM.QCG7.rFd1bDh0aG9YPE2', true, 'school', '2026-12-31 13:05:17.034335-08'),
	(17, 1, 7, 'Mohan Joshi', 'Uncle', '00000 14061', '$2b$08$MCH8SieQdIvoHxu8zN0/7umMbUH/pqGM.QCG7.rFd1bDh0aG9YPE2', true, 'parent', '2026-12-31 13:05:17.034456-08'),
	(18, 1, 8, 'Mohan Rao', 'Uncle', '00000 14070', '$2b$08$MCH8SieQdIvoHxu8zN0/7umMbUH/pqGM.QCG7.rFd1bDh0aG9YPE2', true, 'school', '2026-12-31 13:05:17.034574-08'),
	(19, 1, 8, 'Kamla Rao', 'Grandmother', '00000 14071', '$2b$08$MCH8SieQdIvoHxu8zN0/7umMbUH/pqGM.QCG7.rFd1bDh0aG9YPE2', true, 'parent', '2026-12-31 13:05:17.03469-08'),
	(20, 1, 8, 'Deepak Rao', 'Neighbour', '00000 14072', '$2b$08$MCH8SieQdIvoHxu8zN0/7umMbUH/pqGM.QCG7.rFd1bDh0aG9YPE2', true, 'parent', '2026-12-31 13:05:17.034809-08'),
	(21, 3, 105, 'Rakesh Pillai', 'Father', '00000 14000', '$2b$08$MCH8SieQdIvoHxu8zN0/7umMbUH/pqGM.QCG7.rFd1bDh0aG9YPE2', true, 'school', '2026-12-31 13:05:17.039043-08'),
	(22, 3, 105, 'Sita Pillai', 'Mother', '00000 14001', '$2b$08$MCH8SieQdIvoHxu8zN0/7umMbUH/pqGM.QCG7.rFd1bDh0aG9YPE2', true, 'parent', '2026-12-31 13:05:17.039169-08'),
	(23, 3, 106, 'Sita Singh', 'Mother', '00000 14010', '$2b$08$MCH8SieQdIvoHxu8zN0/7umMbUH/pqGM.QCG7.rFd1bDh0aG9YPE2', true, 'school', '2026-12-31 13:05:17.039285-08'),
	(24, 3, 106, 'Mohan Singh', 'Uncle', '00000 14011', '$2b$08$MCH8SieQdIvoHxu8zN0/7umMbUH/pqGM.QCG7.rFd1bDh0aG9YPE2', true, 'parent', '2026-12-31 13:05:17.039401-08'),
	(25, 3, 106, 'Kamla Singh', 'Grandmother', '00000 14012', '$2b$08$MCH8SieQdIvoHxu8zN0/7umMbUH/pqGM.QCG7.rFd1bDh0aG9YPE2', true, 'parent', '2026-12-31 13:05:17.039509-08'),
	(26, 3, 107, 'Mohan Bose', 'Uncle', '00000 14020', '$2b$08$MCH8SieQdIvoHxu8zN0/7umMbUH/pqGM.QCG7.rFd1bDh0aG9YPE2', true, 'school', '2026-12-31 13:05:17.039623-08'),
	(27, 3, 107, 'Kamla Bose', 'Grandmother', '00000 14021', '$2b$08$MCH8SieQdIvoHxu8zN0/7umMbUH/pqGM.QCG7.rFd1bDh0aG9YPE2', true, 'parent', '2026-12-31 13:05:17.039732-08'),
	(28, 3, 108, 'Kamla Pillai', 'Grandmother', '00000 14030', '$2b$08$MCH8SieQdIvoHxu8zN0/7umMbUH/pqGM.QCG7.rFd1bDh0aG9YPE2', true, 'school', '2026-12-31 13:05:17.039842-08'),
	(29, 3, 108, 'Deepak Pillai', 'Neighbour', '00000 14031', '$2b$08$MCH8SieQdIvoHxu8zN0/7umMbUH/pqGM.QCG7.rFd1bDh0aG9YPE2', true, 'parent', '2026-12-31 13:05:17.039957-08'),
	(30, 3, 108, 'Rakesh Pillai', 'Father', '00000 14032', '$2b$08$MCH8SieQdIvoHxu8zN0/7umMbUH/pqGM.QCG7.rFd1bDh0aG9YPE2', true, 'parent', '2026-12-31 13:05:17.040071-08'),
	(31, 3, 109, 'Deepak Naidu', 'Neighbour', '00000 14040', '$2b$08$MCH8SieQdIvoHxu8zN0/7umMbUH/pqGM.QCG7.rFd1bDh0aG9YPE2', true, 'school', '2026-12-31 13:05:17.040189-08'),
	(32, 3, 109, 'Rakesh Naidu', 'Father', '00000 14041', '$2b$08$MCH8SieQdIvoHxu8zN0/7umMbUH/pqGM.QCG7.rFd1bDh0aG9YPE2', true, 'parent', '2026-12-31 13:05:17.040302-08'),
	(33, 3, 110, 'Rakesh Pillai', 'Father', '00000 14050', '$2b$08$MCH8SieQdIvoHxu8zN0/7umMbUH/pqGM.QCG7.rFd1bDh0aG9YPE2', true, 'school', '2026-12-31 13:05:17.040425-08'),
	(34, 3, 110, 'Sita Pillai', 'Mother', '00000 14051', '$2b$08$MCH8SieQdIvoHxu8zN0/7umMbUH/pqGM.QCG7.rFd1bDh0aG9YPE2', true, 'parent', '2026-12-31 13:05:17.040536-08'),
	(35, 3, 110, 'Mohan Pillai', 'Uncle', '00000 14052', '$2b$08$MCH8SieQdIvoHxu8zN0/7umMbUH/pqGM.QCG7.rFd1bDh0aG9YPE2', true, 'parent', '2026-12-31 13:05:17.040648-08'),
	(36, 3, 111, 'Sita Khan', 'Mother', '00000 14060', '$2b$08$MCH8SieQdIvoHxu8zN0/7umMbUH/pqGM.QCG7.rFd1bDh0aG9YPE2', true, 'school', '2026-12-31 13:05:17.040888-08'),
	(37, 3, 111, 'Mohan Khan', 'Uncle', '00000 14061', '$2b$08$MCH8SieQdIvoHxu8zN0/7umMbUH/pqGM.QCG7.rFd1bDh0aG9YPE2', true, 'parent', '2026-12-31 13:05:17.041014-08'),
	(38, 3, 112, 'Mohan Shetty', 'Uncle', '00000 14070', '$2b$08$MCH8SieQdIvoHxu8zN0/7umMbUH/pqGM.QCG7.rFd1bDh0aG9YPE2', true, 'school', '2026-12-31 13:05:17.041132-08'),
	(39, 3, 112, 'Kamla Shetty', 'Grandmother', '00000 14071', '$2b$08$MCH8SieQdIvoHxu8zN0/7umMbUH/pqGM.QCG7.rFd1bDh0aG9YPE2', true, 'parent', '2026-12-31 13:05:17.041245-08'),
	(40, 3, 112, 'Deepak Shetty', 'Neighbour', '00000 14072', '$2b$08$MCH8SieQdIvoHxu8zN0/7umMbUH/pqGM.QCG7.rFd1bDh0aG9YPE2', true, 'parent', '2026-12-31 13:05:17.041359-08');


--
-- Data for Name: gate_passes; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.gate_passes VALUES
	(1, 1, 2, 'Doctor appointment', '11:30', '2026-12-31', 'Class teacher', NULL, '2026-12-31 13:05:17.036597-08'),
	(2, 1, 3, 'Family function', '12:00', '2026-12-31', 'Admin', NULL, '2026-12-31 13:05:17.036597-08'),
	(3, 1, 4, 'Fever, going home', '10:15', '2026-12-29', 'Admin', '2026-12-29 13:05:17.037373-08', '2026-12-31 13:05:17.037373-08'),
	(4, 3, 106, 'Doctor appointment', '11:30', '2026-12-31', 'Class teacher', NULL, '2026-12-31 13:05:17.04237-08'),
	(5, 3, 107, 'Family function', '12:00', '2026-12-31', 'Admin', NULL, '2026-12-31 13:05:17.04237-08'),
	(6, 3, 108, 'Fever, going home', '10:15', '2026-12-29', 'Admin', '2026-12-29 13:05:17.042544-08', '2026-12-31 13:05:17.042544-08');


--
-- Data for Name: gate_pickups; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.gate_pickups VALUES
	(1, 1, 1, 1, 'Rakesh Kulkarni (Father)', true, NULL, '2026-12-30 17:05:17.03515-08'),
	(2, 1, 1, 2, 'Sita Kulkarni (Mother)', true, NULL, '2026-12-29 21:05:17.036013-08'),
	(3, 1, 2, 3, 'Sita Pandey (Mother)', true, NULL, '2026-12-29 01:05:17.036173-08'),
	(4, 1, 2, 4, 'Mohan Pandey (Uncle)', true, NULL, '2026-12-28 05:05:17.036322-08'),
	(5, 1, 1, NULL, 'Unknown man at gate', false, 'Not on the authorised list', '2026-12-28 13:05:17.036463-08'),
	(6, 3, 105, 21, 'Rakesh Pillai (Father)', true, NULL, '2026-12-30 17:05:17.041601-08'),
	(7, 3, 105, 22, 'Sita Pillai (Mother)', true, NULL, '2026-12-29 21:05:17.041741-08'),
	(8, 3, 106, 23, 'Sita Singh (Mother)', true, NULL, '2026-12-29 01:05:17.042001-08'),
	(9, 3, 106, 24, 'Mohan Singh (Uncle)', true, NULL, '2026-12-28 05:05:17.04212-08'),
	(10, 3, 105, NULL, 'Unknown man at gate', false, 'Not on the authorised list', '2026-12-28 13:05:17.042234-08');


--
-- Data for Name: gate_visitors; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.gate_visitors VALUES
	(1, 1, 'Ramesh Agarwal', '00000 12301', 'Book supplier delivery', 'Office', 'B-01', '2026-12-31 09:55:17.028363-08', '2026-12-31 10:35:17.028363-08'),
	(2, 1, 'Sunita Joshi', '00000 12302', 'Meet principal', 'Principal', 'B-02', '2026-12-31 11:05:17.029014-08', NULL),
	(3, 1, 'Anil Verma', '00000 12303', 'Fix projector', 'Lab incharge', 'B-03', '2026-12-31 11:50:17.02928-08', '2026-12-31 12:45:17.02928-08'),
	(4, 1, 'Pooja Mehta', '00000 12304', 'Admission enquiry', 'Admission desk', 'B-04', '2026-12-31 12:20:17.029561-08', NULL),
	(5, 1, 'Imran Sheikh', '00000 12305', 'Parent meeting', 'Class teacher', 'B-05', '2026-12-31 08:05:17.029766-08', '2026-12-31 08:50:17.029766-08'),
	(6, 1, 'Harish Kulkarni', '00000 12311', 'Fee enquiry', 'Accountant', 'B-06', '2026-12-30 13:05:17.030045-08', '2026-12-30 13:45:17.030045-08'),
	(7, 1, 'Neha Saxena', '00000 12312', 'Interview for teacher post', 'Principal', 'B-07', '2026-12-29 13:05:17.030486-08', '2026-12-29 13:45:17.030486-08'),
	(8, 1, 'Vikram Rao', '00000 12313', 'Pest control visit', 'Office', 'B-08', '2026-12-27 13:05:17.03079-08', '2026-12-27 13:45:17.03079-08'),
	(9, 3, 'Ramesh Agarwal', '00000 12301', 'Book supplier delivery', 'Office', 'B-01', '2026-12-31 09:55:17.037723-08', '2026-12-31 10:35:17.037723-08'),
	(10, 3, 'Sunita Joshi', '00000 12302', 'Meet principal', 'Principal', 'B-02', '2026-12-31 11:05:17.037872-08', NULL),
	(11, 3, 'Anil Verma', '00000 12303', 'Fix projector', 'Lab incharge', 'B-03', '2026-12-31 11:50:17.037993-08', '2026-12-31 12:45:17.037993-08'),
	(12, 3, 'Pooja Mehta', '00000 12304', 'Admission enquiry', 'Admission desk', 'B-04', '2026-12-31 12:20:17.038162-08', NULL),
	(13, 3, 'Imran Sheikh', '00000 12305', 'Parent meeting', 'Class teacher', 'B-05', '2026-12-31 08:05:17.038296-08', '2026-12-31 08:50:17.038296-08'),
	(14, 3, 'Harish Kulkarni', '00000 12311', 'Fee enquiry', 'Accountant', 'B-06', '2026-12-30 13:05:17.03843-08', '2026-12-30 13:45:17.03843-08'),
	(15, 3, 'Neha Saxena', '00000 12312', 'Interview for teacher post', 'Principal', 'B-07', '2026-12-29 13:05:17.038555-08', '2026-12-29 13:45:17.038555-08'),
	(16, 3, 'Vikram Rao', '00000 12313', 'Pest control visit', 'Office', 'B-08', '2026-12-27 13:05:17.038678-08', '2026-12-27 13:45:17.038678-08');


--
-- Data for Name: health_records; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.health_records VALUES
	(2, 1, 'B+', NULL, NULL, 'Family contact 2', '00000 12001', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.148415-08'),
	(3, 1, 'O+', 'Peanuts', NULL, 'Family contact 3', '00000 12002', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.150369-08'),
	(4, 1, 'AB+', NULL, 'Mild asthma', 'Family contact 4', '00000 12003', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.152352-08'),
	(5, 1, 'O-', 'Dust', NULL, 'Family contact 5', '00000 12004', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.152848-08'),
	(6, 1, 'B-', NULL, NULL, 'Family contact 6', '00000 12005', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.153458-08'),
	(7, 1, 'A-', 'Penicillin', NULL, 'Family contact 7', '00000 12006', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.154331-08'),
	(8, 1, 'A+', NULL, 'Wears glasses', 'Family contact 8', '00000 12007', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.154834-08'),
	(9, 1, 'B+', NULL, NULL, 'Family contact 9', '00000 12008', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.155311-08'),
	(10, 1, 'O+', NULL, NULL, 'Family contact 10', '00000 12009', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.155857-08'),
	(11, 1, 'AB+', 'Peanuts', NULL, 'Family contact 11', '00000 12010', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.156161-08'),
	(12, 1, 'O-', NULL, 'Mild asthma', 'Family contact 12', '00000 12011', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.156567-08'),
	(13, 1, 'B-', 'Dust', NULL, 'Family contact 13', '00000 12012', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.157108-08'),
	(14, 1, 'A-', NULL, NULL, 'Family contact 14', '00000 12013', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.157638-08'),
	(15, 1, 'A+', 'Penicillin', NULL, 'Family contact 15', '00000 12014', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.158193-08'),
	(16, 1, 'B+', NULL, 'Wears glasses', 'Family contact 16', '00000 12015', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.158832-08'),
	(17, 1, 'O+', NULL, NULL, 'Family contact 17', '00000 12016', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.159256-08'),
	(18, 1, 'AB+', NULL, NULL, 'Family contact 18', '00000 12017', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.159647-08'),
	(19, 1, 'O-', 'Peanuts', NULL, 'Family contact 19', '00000 12018', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.160118-08'),
	(20, 1, 'B-', NULL, 'Mild asthma', 'Family contact 20', '00000 12019', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.160521-08'),
	(21, 1, 'A-', 'Dust', NULL, 'Family contact 21', '00000 12020', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.160988-08'),
	(22, 1, 'A+', NULL, NULL, 'Family contact 22', '00000 12021', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.161487-08'),
	(23, 1, 'B+', 'Penicillin', NULL, 'Family contact 23', '00000 12022', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.161764-08'),
	(24, 1, 'O+', NULL, 'Wears glasses', 'Family contact 24', '00000 12023', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.162496-08'),
	(25, 1, 'AB+', NULL, NULL, 'Family contact 25', '00000 12024', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.163015-08'),
	(26, 1, 'O-', NULL, NULL, 'Family contact 26', '00000 12025', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.163474-08'),
	(27, 1, 'B-', 'Peanuts', NULL, 'Family contact 27', '00000 12026', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.163862-08'),
	(28, 1, 'A-', NULL, 'Mild asthma', 'Family contact 28', '00000 12027', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.164509-08'),
	(29, 1, 'A+', 'Dust', NULL, 'Family contact 29', '00000 12028', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.164888-08'),
	(30, 1, 'B+', NULL, NULL, 'Family contact 30', '00000 12029', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.165234-08'),
	(31, 1, 'O+', 'Penicillin', NULL, 'Family contact 31', '00000 12030', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.165723-08'),
	(32, 1, 'AB+', NULL, 'Wears glasses', 'Family contact 32', '00000 12031', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.166178-08'),
	(33, 1, 'O-', NULL, NULL, 'Family contact 33', '00000 12032', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.166708-08'),
	(34, 1, 'B-', NULL, NULL, 'Family contact 34', '00000 12033', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.167184-08'),
	(35, 1, 'A-', 'Peanuts', NULL, 'Family contact 35', '00000 12034', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.167514-08'),
	(36, 1, 'A+', NULL, 'Mild asthma', 'Family contact 36', '00000 12035', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.16795-08'),
	(37, 1, 'B+', 'Dust', NULL, 'Family contact 37', '00000 12036', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.168527-08'),
	(38, 1, 'O+', NULL, NULL, 'Family contact 38', '00000 12037', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.168973-08'),
	(39, 1, 'AB+', 'Penicillin', NULL, 'Family contact 39', '00000 12038', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.169461-08'),
	(40, 1, 'O-', NULL, 'Wears glasses', 'Family contact 40', '00000 12039', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.170303-08'),
	(41, 1, 'B-', NULL, NULL, 'Family contact 41', '00000 12040', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.171426-08'),
	(42, 1, 'A-', NULL, NULL, 'Family contact 42', '00000 12041', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.172674-08'),
	(43, 1, 'A+', 'Peanuts', NULL, 'Family contact 43', '00000 12042', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.173299-08'),
	(44, 1, 'B+', NULL, 'Mild asthma', 'Family contact 44', '00000 12043', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.173705-08'),
	(45, 1, 'O+', 'Dust', NULL, 'Family contact 45', '00000 12044', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.174072-08'),
	(46, 1, 'AB+', NULL, NULL, 'Family contact 46', '00000 12045', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.174833-08'),
	(47, 1, 'O-', 'Penicillin', NULL, 'Family contact 47', '00000 12046', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.175102-08'),
	(48, 1, 'B-', NULL, 'Wears glasses', 'Family contact 48', '00000 12047', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.175974-08'),
	(49, 1, 'A-', NULL, NULL, 'Family contact 49', '00000 12048', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.178406-08'),
	(50, 1, 'A+', NULL, NULL, 'Family contact 50', '00000 12049', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.178904-08'),
	(51, 1, 'B+', 'Peanuts', NULL, 'Family contact 51', '00000 12050', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.179711-08');
INSERT INTO public.health_records VALUES
	(52, 1, 'O+', NULL, 'Mild asthma', 'Family contact 52', '00000 12051', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.180458-08'),
	(53, 1, 'AB+', 'Dust', NULL, 'Family contact 53', '00000 12052', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.180742-08'),
	(54, 1, 'O-', NULL, NULL, 'Family contact 54', '00000 12053', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.181155-08'),
	(55, 1, 'B-', 'Penicillin', NULL, 'Family contact 55', '00000 12054', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.181611-08'),
	(56, 1, 'A-', NULL, 'Wears glasses', 'Family contact 56', '00000 12055', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.182-08'),
	(57, 1, 'A+', NULL, NULL, 'Family contact 57', '00000 12056', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.182386-08'),
	(58, 1, 'B+', NULL, NULL, 'Family contact 58', '00000 12057', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.182839-08'),
	(59, 1, 'O+', 'Peanuts', NULL, 'Family contact 59', '00000 12058', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.18311-08'),
	(60, 1, 'AB+', NULL, 'Mild asthma', 'Family contact 60', '00000 12059', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.183681-08'),
	(61, 1, 'O-', 'Dust', NULL, 'Family contact 61', '00000 12060', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.184192-08'),
	(62, 1, 'B-', NULL, NULL, 'Family contact 62', '00000 12061', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.184767-08'),
	(63, 1, 'A-', 'Penicillin', NULL, 'Family contact 63', '00000 12062', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.185139-08'),
	(64, 1, 'A+', NULL, 'Wears glasses', 'Family contact 64', '00000 12063', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.185585-08'),
	(65, 1, 'B+', NULL, NULL, 'Family contact 65', '00000 12064', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.185862-08'),
	(1, 1, 'A+', NULL, NULL, NULL, NULL, NULL, NULL, '2026-12-31 13:05:58.922588-08'),
	(66, 1, 'O+', NULL, NULL, 'Family contact 66', '00000 12065', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.186252-08'),
	(67, 1, 'AB+', 'Peanuts', NULL, 'Family contact 67', '00000 12066', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.187268-08'),
	(68, 1, 'O-', NULL, 'Mild asthma', 'Family contact 68', '00000 12067', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.187904-08'),
	(69, 1, 'B-', 'Dust', NULL, 'Family contact 69', '00000 12068', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.188374-08'),
	(70, 1, 'A-', NULL, NULL, 'Family contact 70', '00000 12069', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.188874-08'),
	(71, 1, 'A+', 'Penicillin', NULL, 'Family contact 71', '00000 12070', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.189312-08'),
	(72, 1, 'B+', NULL, 'Wears glasses', 'Family contact 72', '00000 12071', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.189708-08'),
	(73, 1, 'O+', NULL, NULL, 'Family contact 73', '00000 12072', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.190255-08'),
	(74, 1, 'AB+', NULL, NULL, 'Family contact 74', '00000 12073', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.190642-08'),
	(75, 1, 'O-', 'Peanuts', NULL, 'Family contact 75', '00000 12074', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.191021-08'),
	(76, 1, 'B-', NULL, 'Mild asthma', 'Family contact 76', '00000 12075', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.191458-08'),
	(77, 1, 'A-', 'Dust', NULL, 'Family contact 77', '00000 12076', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.19171-08'),
	(78, 1, 'A+', NULL, NULL, 'Family contact 78', '00000 12077', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.192056-08'),
	(79, 1, 'B+', 'Penicillin', NULL, 'Family contact 79', '00000 12078', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.192478-08'),
	(80, 1, 'O+', NULL, 'Wears glasses', 'Family contact 80', '00000 12079', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.192833-08'),
	(81, 1, 'AB+', NULL, NULL, 'Family contact 81', '00000 12080', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.193302-08'),
	(82, 1, 'O-', NULL, NULL, 'Family contact 82', '00000 12081', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.193748-08'),
	(83, 1, 'B-', 'Peanuts', NULL, 'Family contact 83', '00000 12082', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.194018-08'),
	(84, 1, 'A-', NULL, 'Mild asthma', 'Family contact 84', '00000 12083', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.194385-08'),
	(85, 1, 'A+', 'Dust', NULL, 'Family contact 85', '00000 12084', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.194872-08'),
	(86, 1, 'B+', NULL, NULL, 'Family contact 86', '00000 12085', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.195274-08'),
	(87, 1, 'O+', 'Penicillin', NULL, 'Family contact 87', '00000 12086', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.195675-08'),
	(88, 1, 'AB+', NULL, 'Wears glasses', 'Family contact 88', '00000 12087', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.196107-08'),
	(89, 1, 'O-', NULL, NULL, 'Family contact 89', '00000 12088', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.196357-08'),
	(90, 1, 'B-', NULL, NULL, 'Family contact 90', '00000 12089', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.196731-08'),
	(105, 3, 'A+', NULL, NULL, 'Family contact 1', '00000 12000', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.22576-08'),
	(106, 3, 'B+', NULL, NULL, 'Family contact 2', '00000 12001', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.226068-08'),
	(107, 3, 'O+', 'Peanuts', NULL, 'Family contact 3', '00000 12002', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.226357-08'),
	(108, 3, 'AB+', NULL, 'Mild asthma', 'Family contact 4', '00000 12003', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.226699-08'),
	(109, 3, 'O-', 'Dust', NULL, 'Family contact 5', '00000 12004', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.226893-08'),
	(110, 3, 'B-', NULL, NULL, 'Family contact 6', '00000 12005', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.227147-08'),
	(111, 3, 'A-', 'Penicillin', NULL, 'Family contact 7', '00000 12006', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.227458-08'),
	(112, 3, 'A+', NULL, 'Wears glasses', 'Family contact 8', '00000 12007', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.227709-08'),
	(113, 3, 'B+', NULL, NULL, 'Family contact 9', '00000 12008', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.22795-08'),
	(114, 3, 'O+', NULL, NULL, 'Family contact 10', '00000 12009', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.228248-08');
INSERT INTO public.health_records VALUES
	(115, 3, 'AB+', 'Peanuts', NULL, 'Family contact 11', '00000 12010', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.228541-08'),
	(116, 3, 'O-', NULL, 'Mild asthma', 'Family contact 12', '00000 12011', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.228785-08'),
	(117, 3, 'B-', 'Dust', NULL, 'Family contact 13', '00000 12012', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.229129-08'),
	(118, 3, 'A-', NULL, NULL, 'Family contact 14', '00000 12013', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.229419-08'),
	(119, 3, 'A+', 'Penicillin', NULL, 'Family contact 15', '00000 12014', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.229687-08'),
	(120, 3, 'B+', NULL, 'Wears glasses', 'Family contact 16', '00000 12015', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.230004-08'),
	(121, 3, 'O+', NULL, NULL, 'Family contact 17', '00000 12016', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.230192-08'),
	(122, 3, 'AB+', NULL, NULL, 'Family contact 18', '00000 12017', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.230494-08'),
	(123, 3, 'O-', 'Peanuts', NULL, 'Family contact 19', '00000 12018', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.230839-08'),
	(124, 3, 'B-', NULL, 'Mild asthma', 'Family contact 20', '00000 12019', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.231116-08'),
	(125, 3, 'A-', 'Dust', NULL, 'Family contact 21', '00000 12020', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.231483-08'),
	(126, 3, 'A+', NULL, NULL, 'Family contact 22', '00000 12021', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.231789-08'),
	(127, 3, 'B+', 'Penicillin', NULL, 'Family contact 23', '00000 12022', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.231978-08'),
	(128, 3, 'O+', NULL, 'Wears glasses', 'Family contact 24', '00000 12023', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.232243-08'),
	(129, 3, 'AB+', NULL, NULL, 'Family contact 25', '00000 12024', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.232583-08'),
	(130, 3, 'O-', NULL, NULL, 'Family contact 26', '00000 12025', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.232899-08'),
	(131, 3, 'B-', 'Peanuts', NULL, 'Family contact 27', '00000 12026', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.233145-08'),
	(132, 3, 'A-', NULL, 'Mild asthma', 'Family contact 28', '00000 12027', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.233472-08'),
	(133, 3, 'A+', 'Dust', NULL, 'Family contact 29', '00000 12028', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.233663-08'),
	(134, 3, 'B+', NULL, NULL, 'Family contact 30', '00000 12029', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.233902-08'),
	(135, 3, 'O+', 'Penicillin', NULL, 'Family contact 31', '00000 12030', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.234228-08'),
	(136, 3, 'AB+', NULL, 'Wears glasses', 'Family contact 32', '00000 12031', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.234717-08'),
	(137, 3, 'O-', NULL, NULL, 'Family contact 33', '00000 12032', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.235153-08'),
	(138, 3, 'B-', NULL, NULL, 'Family contact 34', '00000 12033', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.235687-08'),
	(139, 3, 'A-', 'Peanuts', NULL, 'Family contact 35', '00000 12034', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.23594-08'),
	(140, 3, 'A+', NULL, 'Mild asthma', 'Family contact 36', '00000 12035', 'Dr. Mehta (sample)', '00000 54321', '2026-12-31 13:05:26.236294-08');


--
-- Data for Name: health_vaccines; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.health_vaccines VALUES
	(1, 1, 1, 'BCG', '2026-06-14'),
	(2, 1, 1, 'Polio', '2026-01-15'),
	(3, 1, 2, 'Polio', '2026-06-13'),
	(4, 1, 2, 'MMR', '2026-01-14'),
	(5, 1, 2, 'Typhoid', '2025-08-17'),
	(6, 1, 3, 'MMR', '2026-06-12'),
	(7, 1, 3, 'Typhoid', '2026-01-13'),
	(8, 1, 3, 'Hepatitis B', '2025-08-16'),
	(9, 1, 3, 'BCG', '2025-03-19'),
	(10, 1, 4, 'Typhoid', '2026-06-11'),
	(11, 1, 4, 'Hepatitis B', '2026-01-12'),
	(12, 1, 5, 'Hepatitis B', '2026-06-10'),
	(13, 1, 5, 'BCG', '2026-01-11'),
	(14, 1, 5, 'Polio', '2025-08-14'),
	(15, 1, 6, 'BCG', '2026-06-09'),
	(16, 1, 6, 'Polio', '2026-01-10'),
	(17, 1, 6, 'MMR', '2025-08-13'),
	(18, 1, 6, 'Typhoid', '2025-03-16'),
	(19, 1, 7, 'Polio', '2026-06-08'),
	(20, 1, 7, 'MMR', '2026-01-09'),
	(21, 1, 8, 'MMR', '2026-06-07'),
	(22, 1, 8, 'Typhoid', '2026-01-08'),
	(23, 1, 8, 'Hepatitis B', '2025-08-11'),
	(24, 1, 9, 'Typhoid', '2026-06-06'),
	(25, 1, 9, 'Hepatitis B', '2026-01-07'),
	(26, 1, 9, 'BCG', '2025-08-10'),
	(27, 1, 9, 'Polio', '2025-03-13'),
	(28, 1, 10, 'Hepatitis B', '2026-06-05'),
	(29, 1, 10, 'BCG', '2026-01-06'),
	(30, 1, 11, 'BCG', '2026-06-04'),
	(31, 1, 11, 'Polio', '2026-01-05'),
	(32, 1, 11, 'MMR', '2025-08-08'),
	(33, 1, 12, 'Polio', '2026-06-03'),
	(34, 1, 12, 'MMR', '2026-01-04'),
	(35, 1, 12, 'Typhoid', '2025-08-07'),
	(36, 1, 12, 'Hepatitis B', '2025-03-10'),
	(37, 1, 13, 'MMR', '2026-06-02'),
	(38, 1, 13, 'Typhoid', '2026-01-03'),
	(39, 1, 14, 'Typhoid', '2026-06-01'),
	(40, 1, 14, 'Hepatitis B', '2026-01-02'),
	(41, 1, 14, 'BCG', '2025-08-05'),
	(42, 1, 15, 'Hepatitis B', '2026-05-31'),
	(43, 1, 15, 'BCG', '2026-01-01'),
	(44, 1, 15, 'Polio', '2025-08-04'),
	(45, 1, 15, 'MMR', '2025-03-07'),
	(46, 1, 16, 'BCG', '2026-05-30'),
	(47, 1, 16, 'Polio', '2025-12-31'),
	(48, 1, 17, 'Polio', '2026-05-29'),
	(49, 1, 17, 'MMR', '2025-12-30'),
	(50, 1, 17, 'Typhoid', '2025-08-02');
INSERT INTO public.health_vaccines VALUES
	(51, 1, 18, 'MMR', '2026-05-28'),
	(52, 1, 18, 'Typhoid', '2025-12-29'),
	(53, 1, 18, 'Hepatitis B', '2025-08-01'),
	(54, 1, 18, 'BCG', '2025-03-04'),
	(55, 1, 19, 'Typhoid', '2026-05-27'),
	(56, 1, 19, 'Hepatitis B', '2025-12-28'),
	(57, 1, 20, 'Hepatitis B', '2026-05-26'),
	(58, 1, 20, 'BCG', '2025-12-27'),
	(59, 1, 20, 'Polio', '2025-07-30'),
	(60, 1, 21, 'BCG', '2026-05-25'),
	(61, 1, 21, 'Polio', '2025-12-26'),
	(62, 1, 21, 'MMR', '2025-07-29'),
	(63, 1, 21, 'Typhoid', '2025-03-01'),
	(64, 1, 22, 'Polio', '2026-05-24'),
	(65, 1, 22, 'MMR', '2025-12-25'),
	(66, 1, 23, 'MMR', '2026-05-23'),
	(67, 1, 23, 'Typhoid', '2025-12-24'),
	(68, 1, 23, 'Hepatitis B', '2025-07-27'),
	(69, 1, 24, 'Typhoid', '2026-05-22'),
	(70, 1, 24, 'Hepatitis B', '2025-12-23'),
	(71, 1, 24, 'BCG', '2025-07-26'),
	(72, 1, 24, 'Polio', '2025-02-26'),
	(73, 1, 25, 'Hepatitis B', '2026-05-21'),
	(74, 1, 25, 'BCG', '2025-12-22'),
	(75, 1, 26, 'BCG', '2026-05-20'),
	(76, 1, 26, 'Polio', '2025-12-21'),
	(77, 1, 26, 'MMR', '2025-07-24'),
	(78, 1, 27, 'Polio', '2026-05-19'),
	(79, 1, 27, 'MMR', '2025-12-20'),
	(80, 1, 27, 'Typhoid', '2025-07-23'),
	(81, 1, 27, 'Hepatitis B', '2025-02-23'),
	(82, 1, 28, 'MMR', '2026-05-18'),
	(83, 1, 28, 'Typhoid', '2025-12-19'),
	(84, 1, 29, 'Typhoid', '2026-05-17'),
	(85, 1, 29, 'Hepatitis B', '2025-12-18'),
	(86, 1, 29, 'BCG', '2025-07-21'),
	(87, 1, 30, 'Hepatitis B', '2026-05-16'),
	(88, 1, 30, 'BCG', '2025-12-17'),
	(89, 1, 30, 'Polio', '2025-07-20'),
	(90, 1, 30, 'MMR', '2025-02-20'),
	(91, 1, 31, 'BCG', '2026-05-15'),
	(92, 1, 31, 'Polio', '2025-12-16'),
	(93, 1, 32, 'Polio', '2026-05-14'),
	(94, 1, 32, 'MMR', '2025-12-15'),
	(95, 1, 32, 'Typhoid', '2025-07-18'),
	(96, 1, 33, 'MMR', '2026-05-13'),
	(97, 1, 33, 'Typhoid', '2025-12-14'),
	(98, 1, 33, 'Hepatitis B', '2025-07-17'),
	(99, 1, 33, 'BCG', '2025-02-17'),
	(100, 1, 34, 'Typhoid', '2026-05-12');
INSERT INTO public.health_vaccines VALUES
	(101, 1, 34, 'Hepatitis B', '2025-12-13'),
	(102, 1, 35, 'Hepatitis B', '2026-05-11'),
	(103, 1, 35, 'BCG', '2025-12-12'),
	(104, 1, 35, 'Polio', '2025-07-15'),
	(105, 1, 36, 'BCG', '2026-05-10'),
	(106, 1, 36, 'Polio', '2025-12-11'),
	(107, 1, 36, 'MMR', '2025-07-14'),
	(108, 1, 36, 'Typhoid', '2025-02-14'),
	(109, 1, 37, 'Polio', '2026-05-09'),
	(110, 1, 37, 'MMR', '2025-12-10'),
	(111, 1, 38, 'MMR', '2026-05-08'),
	(112, 1, 38, 'Typhoid', '2025-12-09'),
	(113, 1, 38, 'Hepatitis B', '2025-07-12'),
	(114, 1, 39, 'Typhoid', '2026-05-07'),
	(115, 1, 39, 'Hepatitis B', '2025-12-08'),
	(116, 1, 39, 'BCG', '2025-07-11'),
	(117, 1, 39, 'Polio', '2025-02-11'),
	(118, 1, 40, 'Hepatitis B', '2026-05-06'),
	(119, 1, 40, 'BCG', '2025-12-07'),
	(120, 1, 41, 'BCG', '2026-05-05'),
	(121, 1, 41, 'Polio', '2025-12-06'),
	(122, 1, 41, 'MMR', '2025-07-09'),
	(123, 1, 42, 'Polio', '2026-05-04'),
	(124, 1, 42, 'MMR', '2025-12-05'),
	(125, 1, 42, 'Typhoid', '2025-07-08'),
	(126, 1, 42, 'Hepatitis B', '2025-02-08'),
	(127, 1, 43, 'MMR', '2026-05-03'),
	(128, 1, 43, 'Typhoid', '2025-12-04'),
	(129, 1, 44, 'Typhoid', '2026-05-02'),
	(130, 1, 44, 'Hepatitis B', '2025-12-03'),
	(131, 1, 44, 'BCG', '2025-07-06'),
	(132, 1, 45, 'Hepatitis B', '2026-05-01'),
	(133, 1, 45, 'BCG', '2025-12-02'),
	(134, 1, 45, 'Polio', '2025-07-05'),
	(135, 1, 45, 'MMR', '2025-02-05'),
	(136, 1, 46, 'BCG', '2026-04-30'),
	(137, 1, 46, 'Polio', '2025-12-01'),
	(138, 1, 47, 'Polio', '2026-04-29'),
	(139, 1, 47, 'MMR', '2025-11-30'),
	(140, 1, 47, 'Typhoid', '2025-07-03'),
	(141, 1, 48, 'MMR', '2026-04-28'),
	(142, 1, 48, 'Typhoid', '2025-11-29'),
	(143, 1, 48, 'Hepatitis B', '2025-07-02'),
	(144, 1, 48, 'BCG', '2025-02-02'),
	(145, 1, 49, 'Typhoid', '2026-04-27'),
	(146, 1, 49, 'Hepatitis B', '2025-11-28'),
	(147, 1, 50, 'Hepatitis B', '2026-04-26'),
	(148, 1, 50, 'BCG', '2025-11-27'),
	(149, 1, 50, 'Polio', '2025-06-30'),
	(150, 1, 51, 'BCG', '2026-04-25');
INSERT INTO public.health_vaccines VALUES
	(151, 1, 51, 'Polio', '2025-11-26'),
	(152, 1, 51, 'MMR', '2025-06-29'),
	(153, 1, 51, 'Typhoid', '2025-01-30'),
	(154, 1, 52, 'Polio', '2026-04-24'),
	(155, 1, 52, 'MMR', '2025-11-25'),
	(156, 1, 53, 'MMR', '2026-04-23'),
	(157, 1, 53, 'Typhoid', '2025-11-24'),
	(158, 1, 53, 'Hepatitis B', '2025-06-27'),
	(159, 1, 54, 'Typhoid', '2026-04-22'),
	(160, 1, 54, 'Hepatitis B', '2025-11-23'),
	(161, 1, 54, 'BCG', '2025-06-26'),
	(162, 1, 54, 'Polio', '2025-01-27'),
	(163, 1, 55, 'Hepatitis B', '2026-04-21'),
	(164, 1, 55, 'BCG', '2025-11-22'),
	(165, 1, 56, 'BCG', '2026-04-20'),
	(166, 1, 56, 'Polio', '2025-11-21'),
	(167, 1, 56, 'MMR', '2025-06-24'),
	(168, 1, 57, 'Polio', '2026-04-19'),
	(169, 1, 57, 'MMR', '2025-11-20'),
	(170, 1, 57, 'Typhoid', '2025-06-23'),
	(171, 1, 57, 'Hepatitis B', '2025-01-24'),
	(172, 1, 58, 'MMR', '2026-04-18'),
	(173, 1, 58, 'Typhoid', '2025-11-19'),
	(174, 1, 59, 'Typhoid', '2026-04-17'),
	(175, 1, 59, 'Hepatitis B', '2025-11-18'),
	(176, 1, 59, 'BCG', '2025-06-21'),
	(177, 1, 60, 'Hepatitis B', '2026-04-16'),
	(178, 1, 60, 'BCG', '2025-11-17'),
	(179, 1, 60, 'Polio', '2025-06-20'),
	(180, 1, 60, 'MMR', '2025-01-21'),
	(181, 1, 61, 'BCG', '2026-04-15'),
	(182, 1, 61, 'Polio', '2025-11-16'),
	(183, 1, 62, 'Polio', '2026-04-14'),
	(184, 1, 62, 'MMR', '2025-11-15'),
	(185, 1, 62, 'Typhoid', '2025-06-18'),
	(186, 1, 63, 'MMR', '2026-04-13'),
	(187, 1, 63, 'Typhoid', '2025-11-14'),
	(188, 1, 63, 'Hepatitis B', '2025-06-17'),
	(189, 1, 63, 'BCG', '2025-01-18'),
	(190, 1, 64, 'Typhoid', '2026-04-12'),
	(191, 1, 64, 'Hepatitis B', '2025-11-13'),
	(192, 1, 65, 'Hepatitis B', '2026-04-11'),
	(193, 1, 65, 'BCG', '2025-11-12'),
	(194, 1, 65, 'Polio', '2025-06-15'),
	(195, 1, 66, 'BCG', '2026-04-10'),
	(196, 1, 66, 'Polio', '2025-11-11'),
	(197, 1, 66, 'MMR', '2025-06-14'),
	(198, 1, 66, 'Typhoid', '2025-01-15'),
	(199, 1, 67, 'Polio', '2026-04-09'),
	(200, 1, 67, 'MMR', '2025-11-10');
INSERT INTO public.health_vaccines VALUES
	(201, 1, 68, 'MMR', '2026-04-08'),
	(202, 1, 68, 'Typhoid', '2025-11-09'),
	(203, 1, 68, 'Hepatitis B', '2025-06-12'),
	(204, 1, 69, 'Typhoid', '2026-04-07'),
	(205, 1, 69, 'Hepatitis B', '2025-11-08'),
	(206, 1, 69, 'BCG', '2025-06-11'),
	(207, 1, 69, 'Polio', '2025-01-12'),
	(208, 1, 70, 'Hepatitis B', '2026-04-06'),
	(209, 1, 70, 'BCG', '2025-11-07'),
	(210, 1, 71, 'BCG', '2026-04-05'),
	(211, 1, 71, 'Polio', '2025-11-06'),
	(212, 1, 71, 'MMR', '2025-06-09'),
	(213, 1, 72, 'Polio', '2026-04-04'),
	(214, 1, 72, 'MMR', '2025-11-05'),
	(215, 1, 72, 'Typhoid', '2025-06-08'),
	(216, 1, 72, 'Hepatitis B', '2025-01-09'),
	(217, 1, 73, 'MMR', '2026-04-03'),
	(218, 1, 73, 'Typhoid', '2025-11-04'),
	(219, 1, 74, 'Typhoid', '2026-04-02'),
	(220, 1, 74, 'Hepatitis B', '2025-11-03'),
	(221, 1, 74, 'BCG', '2025-06-06'),
	(222, 1, 75, 'Hepatitis B', '2026-04-01'),
	(223, 1, 75, 'BCG', '2025-11-02'),
	(224, 1, 75, 'Polio', '2025-06-05'),
	(225, 1, 75, 'MMR', '2025-01-06'),
	(226, 1, 76, 'BCG', '2026-03-31'),
	(227, 1, 76, 'Polio', '2025-11-01'),
	(228, 1, 77, 'Polio', '2026-03-30'),
	(229, 1, 77, 'MMR', '2025-10-31'),
	(230, 1, 77, 'Typhoid', '2025-06-03'),
	(231, 1, 78, 'MMR', '2026-03-29'),
	(232, 1, 78, 'Typhoid', '2025-10-30'),
	(233, 1, 78, 'Hepatitis B', '2025-06-02'),
	(234, 1, 78, 'BCG', '2025-01-03'),
	(235, 1, 79, 'Typhoid', '2026-03-28'),
	(236, 1, 79, 'Hepatitis B', '2025-10-29'),
	(237, 1, 80, 'Hepatitis B', '2026-03-27'),
	(238, 1, 80, 'BCG', '2025-10-28'),
	(239, 1, 80, 'Polio', '2025-05-31'),
	(240, 1, 81, 'BCG', '2026-03-26'),
	(241, 1, 81, 'Polio', '2025-10-27'),
	(242, 1, 81, 'MMR', '2025-05-30'),
	(243, 1, 81, 'Typhoid', '2024-12-31'),
	(244, 1, 82, 'Polio', '2026-03-25'),
	(245, 1, 82, 'MMR', '2025-10-26'),
	(246, 1, 83, 'MMR', '2026-03-24'),
	(247, 1, 83, 'Typhoid', '2025-10-25'),
	(248, 1, 83, 'Hepatitis B', '2025-05-28'),
	(249, 1, 84, 'Typhoid', '2026-03-23'),
	(250, 1, 84, 'Hepatitis B', '2025-10-24');
INSERT INTO public.health_vaccines VALUES
	(251, 1, 84, 'BCG', '2025-05-27'),
	(252, 1, 84, 'Polio', '2024-12-28'),
	(253, 1, 85, 'Hepatitis B', '2026-03-22'),
	(254, 1, 85, 'BCG', '2025-10-23'),
	(255, 1, 86, 'BCG', '2026-03-21'),
	(256, 1, 86, 'Polio', '2025-10-22'),
	(257, 1, 86, 'MMR', '2025-05-25'),
	(258, 1, 87, 'Polio', '2026-03-20'),
	(259, 1, 87, 'MMR', '2025-10-21'),
	(260, 1, 87, 'Typhoid', '2025-05-24'),
	(261, 1, 87, 'Hepatitis B', '2024-12-25'),
	(262, 1, 88, 'MMR', '2026-03-19'),
	(263, 1, 88, 'Typhoid', '2025-10-20'),
	(264, 1, 89, 'Typhoid', '2026-03-18'),
	(265, 1, 89, 'Hepatitis B', '2025-10-19'),
	(266, 1, 89, 'BCG', '2025-05-22'),
	(267, 1, 90, 'Hepatitis B', '2026-03-17'),
	(268, 1, 90, 'BCG', '2025-10-18'),
	(269, 1, 90, 'Polio', '2025-05-21'),
	(270, 1, 90, 'MMR', '2024-12-22'),
	(271, 3, 105, 'BCG', '2026-06-14'),
	(272, 3, 105, 'Polio', '2026-01-15'),
	(273, 3, 106, 'Polio', '2026-06-13'),
	(274, 3, 106, 'MMR', '2026-01-14'),
	(275, 3, 106, 'Typhoid', '2025-08-17'),
	(276, 3, 107, 'MMR', '2026-06-12'),
	(277, 3, 107, 'Typhoid', '2026-01-13'),
	(278, 3, 107, 'Hepatitis B', '2025-08-16'),
	(279, 3, 107, 'BCG', '2025-03-19'),
	(280, 3, 108, 'Typhoid', '2026-06-11'),
	(281, 3, 108, 'Hepatitis B', '2026-01-12'),
	(282, 3, 109, 'Hepatitis B', '2026-06-10'),
	(283, 3, 109, 'BCG', '2026-01-11'),
	(284, 3, 109, 'Polio', '2025-08-14'),
	(285, 3, 110, 'BCG', '2026-06-09'),
	(286, 3, 110, 'Polio', '2026-01-10'),
	(287, 3, 110, 'MMR', '2025-08-13'),
	(288, 3, 110, 'Typhoid', '2025-03-16'),
	(289, 3, 111, 'Polio', '2026-06-08'),
	(290, 3, 111, 'MMR', '2026-01-09'),
	(291, 3, 112, 'MMR', '2026-06-07'),
	(292, 3, 112, 'Typhoid', '2026-01-08'),
	(293, 3, 112, 'Hepatitis B', '2025-08-11'),
	(294, 3, 113, 'Typhoid', '2026-06-06'),
	(295, 3, 113, 'Hepatitis B', '2026-01-07'),
	(296, 3, 113, 'BCG', '2025-08-10'),
	(297, 3, 113, 'Polio', '2025-03-13'),
	(298, 3, 114, 'Hepatitis B', '2026-06-05'),
	(299, 3, 114, 'BCG', '2026-01-06'),
	(300, 3, 115, 'BCG', '2026-06-04');
INSERT INTO public.health_vaccines VALUES
	(301, 3, 115, 'Polio', '2026-01-05'),
	(302, 3, 115, 'MMR', '2025-08-08'),
	(303, 3, 116, 'Polio', '2026-06-03'),
	(304, 3, 116, 'MMR', '2026-01-04'),
	(305, 3, 116, 'Typhoid', '2025-08-07'),
	(306, 3, 116, 'Hepatitis B', '2025-03-10'),
	(307, 3, 117, 'MMR', '2026-06-02'),
	(308, 3, 117, 'Typhoid', '2026-01-03'),
	(309, 3, 118, 'Typhoid', '2026-06-01'),
	(310, 3, 118, 'Hepatitis B', '2026-01-02'),
	(311, 3, 118, 'BCG', '2025-08-05'),
	(312, 3, 119, 'Hepatitis B', '2026-05-31'),
	(313, 3, 119, 'BCG', '2026-01-01'),
	(314, 3, 119, 'Polio', '2025-08-04'),
	(315, 3, 119, 'MMR', '2025-03-07'),
	(316, 3, 120, 'BCG', '2026-05-30'),
	(317, 3, 120, 'Polio', '2025-12-31'),
	(318, 3, 121, 'Polio', '2026-05-29'),
	(319, 3, 121, 'MMR', '2025-12-30'),
	(320, 3, 121, 'Typhoid', '2025-08-02'),
	(321, 3, 122, 'MMR', '2026-05-28'),
	(322, 3, 122, 'Typhoid', '2025-12-29'),
	(323, 3, 122, 'Hepatitis B', '2025-08-01'),
	(324, 3, 122, 'BCG', '2025-03-04'),
	(325, 3, 123, 'Typhoid', '2026-05-27'),
	(326, 3, 123, 'Hepatitis B', '2025-12-28'),
	(327, 3, 124, 'Hepatitis B', '2026-05-26'),
	(328, 3, 124, 'BCG', '2025-12-27'),
	(329, 3, 124, 'Polio', '2025-07-30'),
	(330, 3, 125, 'BCG', '2026-05-25'),
	(331, 3, 125, 'Polio', '2025-12-26'),
	(332, 3, 125, 'MMR', '2025-07-29'),
	(333, 3, 125, 'Typhoid', '2025-03-01'),
	(334, 3, 126, 'Polio', '2026-05-24'),
	(335, 3, 126, 'MMR', '2025-12-25'),
	(336, 3, 127, 'MMR', '2026-05-23'),
	(337, 3, 127, 'Typhoid', '2025-12-24'),
	(338, 3, 127, 'Hepatitis B', '2025-07-27'),
	(339, 3, 128, 'Typhoid', '2026-05-22'),
	(340, 3, 128, 'Hepatitis B', '2025-12-23'),
	(341, 3, 128, 'BCG', '2025-07-26'),
	(342, 3, 128, 'Polio', '2025-02-26'),
	(343, 3, 129, 'Hepatitis B', '2026-05-21'),
	(344, 3, 129, 'BCG', '2025-12-22'),
	(345, 3, 130, 'BCG', '2026-05-20'),
	(346, 3, 130, 'Polio', '2025-12-21'),
	(347, 3, 130, 'MMR', '2025-07-24'),
	(348, 3, 131, 'Polio', '2026-05-19'),
	(349, 3, 131, 'MMR', '2025-12-20'),
	(350, 3, 131, 'Typhoid', '2025-07-23');
INSERT INTO public.health_vaccines VALUES
	(351, 3, 131, 'Hepatitis B', '2025-02-23'),
	(352, 3, 132, 'MMR', '2026-05-18'),
	(353, 3, 132, 'Typhoid', '2025-12-19'),
	(354, 3, 133, 'Typhoid', '2026-05-17'),
	(355, 3, 133, 'Hepatitis B', '2025-12-18'),
	(356, 3, 133, 'BCG', '2025-07-21'),
	(357, 3, 134, 'Hepatitis B', '2026-05-16'),
	(358, 3, 134, 'BCG', '2025-12-17'),
	(359, 3, 134, 'Polio', '2025-07-20'),
	(360, 3, 134, 'MMR', '2025-02-20'),
	(361, 3, 135, 'BCG', '2026-05-15'),
	(362, 3, 135, 'Polio', '2025-12-16'),
	(363, 3, 136, 'Polio', '2026-05-14'),
	(364, 3, 136, 'MMR', '2025-12-15'),
	(365, 3, 136, 'Typhoid', '2025-07-18'),
	(366, 3, 137, 'MMR', '2026-05-13'),
	(367, 3, 137, 'Typhoid', '2025-12-14'),
	(368, 3, 137, 'Hepatitis B', '2025-07-17'),
	(369, 3, 137, 'BCG', '2025-02-17'),
	(370, 3, 138, 'Typhoid', '2026-05-12'),
	(371, 3, 138, 'Hepatitis B', '2025-12-13'),
	(372, 3, 139, 'Hepatitis B', '2026-05-11'),
	(373, 3, 139, 'BCG', '2025-12-12'),
	(374, 3, 139, 'Polio', '2025-07-15'),
	(375, 3, 140, 'BCG', '2026-05-10'),
	(376, 3, 140, 'Polio', '2025-12-11'),
	(377, 3, 140, 'MMR', '2025-07-14'),
	(378, 3, 140, 'Typhoid', '2025-02-14');


--
-- Data for Name: health_visits; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.health_visits VALUES
	(1, 1, 1, '2026-12-31', 'Headache', 'Rested 30 minutes, water given', true),
	(2, 1, 7, '2026-12-25', 'Stomach ache', 'Given ORS, rested', false),
	(3, 1, 13, '2026-12-19', 'Scraped knee', 'Cleaned and bandaged', true),
	(4, 1, 19, '2026-12-13', 'Fever', 'Sent home with guardian', false),
	(5, 1, 25, '2026-12-27', 'Nose bleed', 'Ice pack, rested', true),
	(6, 1, 31, '2026-12-21', 'Headache', 'Rested 30 minutes, water given', false),
	(7, 1, 37, '2026-12-15', 'Stomach ache', 'Given ORS, rested', true),
	(8, 1, 43, '2026-12-29', 'Scraped knee', 'Cleaned and bandaged', false),
	(9, 1, 49, '2026-12-23', 'Fever', 'Sent home with guardian', true),
	(10, 1, 55, '2026-12-17', 'Nose bleed', 'Ice pack, rested', false),
	(11, 1, 61, '2026-12-31', 'Headache', 'Rested 30 minutes, water given', true),
	(12, 1, 67, '2026-12-25', 'Stomach ache', 'Given ORS, rested', false),
	(13, 1, 73, '2026-12-19', 'Scraped knee', 'Cleaned and bandaged', true),
	(14, 1, 79, '2026-12-13', 'Fever', 'Sent home with guardian', false),
	(15, 1, 85, '2026-12-27', 'Nose bleed', 'Ice pack, rested', true),
	(16, 3, 105, '2026-12-31', 'Headache', 'Rested 30 minutes, water given', true),
	(17, 3, 111, '2026-12-25', 'Stomach ache', 'Given ORS, rested', false),
	(18, 3, 117, '2026-12-19', 'Scraped knee', 'Cleaned and bandaged', true),
	(19, 3, 123, '2026-12-13', 'Fever', 'Sent home with guardian', false),
	(20, 3, 129, '2026-12-27', 'Nose bleed', 'Ice pack, rested', true),
	(21, 3, 135, '2026-12-21', 'Headache', 'Rested 30 minutes, water given', false);


--
-- Data for Name: homework; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: hostel_alloc; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.hostel_alloc VALUES
	(77, 1),
	(78, 1),
	(79, 2),
	(80, 2),
	(81, 3),
	(82, 3),
	(83, 4);


--
-- Data for Name: hostel_rooms; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.hostel_rooms VALUES
	(1, 1, '101', 3),
	(2, 1, '102', 3),
	(3, 1, '103', 3),
	(4, 1, '104', 3),
	(5, 1, '201', 3),
	(6, 1, '202', 3);


--
-- Data for Name: inventory; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.inventory VALUES
	(1, 1, 'Chalk boxes', 40, 'box', 10),
	(2, 1, 'Whiteboard markers', 25, 'pcs', 10),
	(3, 1, 'Notebooks', 300, 'pcs', 100),
	(4, 1, 'Sports balls', 12, 'pcs', 4),
	(5, 1, 'First aid kits', 3, 'kit', 2),
	(6, 1, 'Printer paper', 15, 'ream', 5);


--
-- Data for Name: learn_behaviour; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.learn_behaviour VALUES
	(1, 1, 1, 'achievement', '2026-12-31', 'First prize in drawing', 'Won the inter-class drawing competition.', 'Class teacher', '2026-12-31 13:05:09.338993-08'),
	(2, 1, 2, 'achievement', '2026-12-28', 'Perfect attendance this month', NULL, 'Class teacher', '2026-12-31 13:05:09.339324-08'),
	(3, 1, 3, 'concern', '2026-12-25', 'Homework not submitted', 'Maths homework missing three times this week.', 'Class teacher', '2026-12-31 13:05:09.339484-08'),
	(4, 1, 4, 'achievement', '2026-12-22', 'Helped a new classmate', 'Showed the new student around the school.', 'Class teacher', '2026-12-31 13:05:09.339609-08'),
	(5, 1, 5, 'concern', '2026-12-19', 'Late to class', 'Arrived late on four days.', 'Class teacher', '2026-12-31 13:05:09.339766-08'),
	(6, 1, 6, 'achievement', '2026-12-16', 'First prize in drawing', 'Won the inter-class drawing competition.', 'Class teacher', '2026-12-31 13:05:09.339912-08'),
	(7, 1, 7, 'achievement', '2026-12-13', 'Perfect attendance this month', NULL, 'Class teacher', '2026-12-31 13:05:09.340258-08'),
	(8, 1, 8, 'concern', '2026-12-10', 'Homework not submitted', 'Maths homework missing three times this week.', 'Class teacher', '2026-12-31 13:05:09.34041-08'),
	(9, 1, 9, 'achievement', '2026-12-07', 'Helped a new classmate', 'Showed the new student around the school.', 'Class teacher', '2026-12-31 13:05:09.340552-08'),
	(10, 1, 10, 'concern', '2026-12-04', 'Late to class', 'Arrived late on four days.', 'Class teacher', '2026-12-31 13:05:09.340669-08'),
	(11, 3, 105, 'achievement', '2026-12-31', 'First prize in drawing', 'Won the inter-class drawing competition.', 'Class teacher', '2026-12-31 13:05:09.354932-08'),
	(12, 3, 106, 'achievement', '2026-12-28', 'Perfect attendance this month', NULL, 'Class teacher', '2026-12-31 13:05:09.355043-08'),
	(13, 3, 107, 'concern', '2026-12-25', 'Homework not submitted', 'Maths homework missing three times this week.', 'Class teacher', '2026-12-31 13:05:09.355145-08'),
	(14, 3, 108, 'achievement', '2026-12-22', 'Helped a new classmate', 'Showed the new student around the school.', 'Class teacher', '2026-12-31 13:05:09.355371-08'),
	(15, 3, 109, 'concern', '2026-12-19', 'Late to class', 'Arrived late on four days.', 'Class teacher', '2026-12-31 13:05:09.35547-08'),
	(16, 3, 110, 'achievement', '2026-12-16', 'First prize in drawing', 'Won the inter-class drawing competition.', 'Class teacher', '2026-12-31 13:05:09.355602-08'),
	(17, 3, 111, 'achievement', '2026-12-13', 'Perfect attendance this month', NULL, 'Class teacher', '2026-12-31 13:05:09.355705-08'),
	(18, 3, 112, 'concern', '2026-12-10', 'Homework not submitted', 'Maths homework missing three times this week.', 'Class teacher', '2026-12-31 13:05:09.3558-08'),
	(19, 3, 113, 'achievement', '2026-12-07', 'Helped a new classmate', 'Showed the new student around the school.', 'Class teacher', '2026-12-31 13:05:09.355931-08'),
	(20, 3, 114, 'concern', '2026-12-04', 'Late to class', 'Arrived late on four days.', 'Class teacher', '2026-12-31 13:05:09.356305-08');


--
-- Data for Name: learn_house_members; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.learn_house_members VALUES
	(1, 1, 1),
	(2, 2, 1),
	(3, 3, 1),
	(4, 4, 1),
	(5, 1, 1),
	(6, 2, 1),
	(7, 3, 1),
	(8, 4, 1),
	(9, 1, 1),
	(10, 2, 1),
	(11, 3, 1),
	(12, 4, 1),
	(13, 1, 1),
	(14, 2, 1),
	(15, 3, 1),
	(16, 4, 1),
	(17, 1, 1),
	(18, 2, 1),
	(19, 3, 1),
	(20, 4, 1),
	(21, 1, 1),
	(22, 2, 1),
	(23, 3, 1),
	(24, 4, 1),
	(25, 1, 1),
	(26, 2, 1),
	(27, 3, 1),
	(28, 4, 1),
	(29, 1, 1),
	(30, 2, 1),
	(31, 3, 1),
	(32, 4, 1),
	(33, 1, 1),
	(34, 2, 1),
	(35, 3, 1),
	(36, 4, 1),
	(37, 1, 1),
	(38, 2, 1),
	(39, 3, 1),
	(40, 4, 1),
	(41, 1, 1),
	(42, 2, 1),
	(43, 3, 1),
	(44, 4, 1),
	(45, 1, 1),
	(46, 2, 1),
	(47, 3, 1),
	(48, 4, 1),
	(49, 1, 1),
	(50, 2, 1);
INSERT INTO public.learn_house_members VALUES
	(51, 3, 1),
	(52, 4, 1),
	(53, 1, 1),
	(54, 2, 1),
	(55, 3, 1),
	(56, 4, 1),
	(57, 1, 1),
	(58, 2, 1),
	(59, 3, 1),
	(60, 4, 1),
	(61, 1, 1),
	(62, 2, 1),
	(63, 3, 1),
	(64, 4, 1),
	(65, 1, 1),
	(66, 2, 1),
	(67, 3, 1),
	(68, 4, 1),
	(69, 1, 1),
	(70, 2, 1),
	(71, 3, 1),
	(72, 4, 1),
	(73, 1, 1),
	(74, 2, 1),
	(75, 3, 1),
	(76, 4, 1),
	(77, 1, 1),
	(78, 2, 1),
	(79, 3, 1),
	(80, 4, 1),
	(81, 1, 1),
	(82, 2, 1),
	(83, 3, 1),
	(84, 4, 1),
	(85, 1, 1),
	(86, 2, 1),
	(87, 3, 1),
	(88, 4, 1),
	(89, 1, 1),
	(90, 2, 1),
	(105, 5, 3),
	(106, 6, 3),
	(107, 7, 3),
	(108, 8, 3),
	(109, 5, 3),
	(110, 6, 3),
	(111, 7, 3),
	(112, 8, 3),
	(113, 5, 3),
	(114, 6, 3);
INSERT INTO public.learn_house_members VALUES
	(115, 7, 3),
	(116, 8, 3),
	(117, 5, 3),
	(118, 6, 3),
	(119, 7, 3),
	(120, 8, 3),
	(121, 5, 3),
	(122, 6, 3),
	(123, 7, 3),
	(124, 8, 3),
	(125, 5, 3),
	(126, 6, 3),
	(127, 7, 3),
	(128, 8, 3),
	(129, 5, 3),
	(130, 6, 3),
	(131, 7, 3),
	(132, 8, 3),
	(133, 5, 3),
	(134, 6, 3),
	(135, 7, 3),
	(136, 8, 3),
	(137, 5, 3),
	(138, 6, 3),
	(139, 7, 3),
	(140, 8, 3);


--
-- Data for Name: learn_house_points; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.learn_house_points VALUES
	(1, 1, 1, NULL, 20, 'Won the relay race', 'Admin', '2026-12-31 13:05:09.352135-08'),
	(2, 1, 2, NULL, 15, 'Best turned-out class', 'Admin', '2026-12-31 13:05:09.352478-08'),
	(3, 1, 3, NULL, 10, 'Clean classroom week', 'Admin', '2026-12-31 13:05:09.352629-08'),
	(4, 1, 4, NULL, 25, 'Quiz champions', 'Admin', '2026-12-31 13:05:09.35286-08'),
	(5, 1, 1, NULL, 10, 'Helped at assembly', 'Admin', '2026-12-31 13:05:09.352997-08'),
	(6, 1, 2, NULL, -5, 'Noise in the corridor', 'Admin', '2026-12-31 13:05:09.353118-08'),
	(7, 1, 3, NULL, 15, 'Sports day participation', 'Admin', '2026-12-31 13:05:09.353229-08'),
	(8, 3, 5, NULL, 20, 'Won the relay race', 'Admin', '2026-12-31 13:05:09.36043-08'),
	(9, 3, 6, NULL, 15, 'Best turned-out class', 'Admin', '2026-12-31 13:05:09.360526-08'),
	(10, 3, 7, NULL, 10, 'Clean classroom week', 'Admin', '2026-12-31 13:05:09.360751-08'),
	(11, 3, 8, NULL, 25, 'Quiz champions', 'Admin', '2026-12-31 13:05:09.36084-08'),
	(12, 3, 5, NULL, 10, 'Helped at assembly', 'Admin', '2026-12-31 13:05:09.360945-08'),
	(13, 3, 6, NULL, -5, 'Noise in the corridor', 'Admin', '2026-12-31 13:05:09.36104-08'),
	(14, 3, 7, NULL, 15, 'Sports day participation', 'Admin', '2026-12-31 13:05:09.361148-08');


--
-- Data for Name: learn_houses; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.learn_houses VALUES
	(1, 1, 'Red', '#c62828'),
	(2, 1, 'Blue', '#1565c0'),
	(3, 1, 'Green', '#2e7d32'),
	(4, 1, 'Yellow', '#f9a825'),
	(5, 3, 'Red', '#c62828'),
	(6, 3, 'Blue', '#1565c0'),
	(7, 3, 'Green', '#2e7d32'),
	(8, 3, 'Yellow', '#f9a825');


--
-- Data for Name: learn_material; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.learn_material VALUES
	(1, 1, 1, 1, 'Chapter 1 revision notes', 'Key points before the unit test.', 'https://www.example.com/notes/chapter-1', NULL, 'Class teacher', '2026-12-31 13:05:09.336032-08'),
	(2, 1, 1, 2, 'Practice worksheet', 'Ten questions to try at home.', NULL, 'Solve all ten questions in your notebook.
1. Add 345 and 678.
2. Write five sentences about your school.', 'Class teacher', '2026-12-31 13:05:09.336524-08'),
	(3, 1, 1, 3, 'Science fair ideas', 'Simple experiments using household items.', 'https://www.example.com/science-fair', 'Pick one experiment and make a short chart of what you saw.', 'Class teacher', '2026-12-31 13:05:09.336821-08'),
	(4, 1, 2, 4, 'Chapter 1 revision notes', 'Key points before the unit test.', 'https://www.example.com/notes/chapter-1', NULL, 'Class teacher', '2026-12-31 13:05:09.33726-08'),
	(5, 1, 2, 5, 'Practice worksheet', 'Ten questions to try at home.', NULL, 'Solve all ten questions in your notebook.
1. Add 345 and 678.
2. Write five sentences about your school.', 'Class teacher', '2026-12-31 13:05:09.337611-08'),
	(6, 1, 2, 1, 'Science fair ideas', 'Simple experiments using household items.', 'https://www.example.com/science-fair', 'Pick one experiment and make a short chart of what you saw.', 'Class teacher', '2026-12-31 13:05:09.33783-08'),
	(7, 1, 3, 2, 'Chapter 1 revision notes', 'Key points before the unit test.', 'https://www.example.com/notes/chapter-1', NULL, 'Class teacher', '2026-12-31 13:05:09.338017-08'),
	(8, 1, 3, 3, 'Practice worksheet', 'Ten questions to try at home.', NULL, 'Solve all ten questions in your notebook.
1. Add 345 and 678.
2. Write five sentences about your school.', 'Class teacher', '2026-12-31 13:05:09.338289-08'),
	(9, 1, 3, 4, 'Science fair ideas', 'Simple experiments using household items.', 'https://www.example.com/science-fair', 'Pick one experiment and make a short chart of what you saw.', 'Class teacher', '2026-12-31 13:05:09.338473-08'),
	(10, 3, 21, 8, 'Chapter 1 revision notes', 'Key points before the unit test.', 'https://www.example.com/notes/chapter-1', NULL, 'Class teacher', '2026-12-31 13:05:09.353949-08'),
	(11, 3, 21, 9, 'Practice worksheet', 'Ten questions to try at home.', NULL, 'Solve all ten questions in your notebook.
1. Add 345 and 678.
2. Write five sentences about your school.', 'Class teacher', '2026-12-31 13:05:09.354061-08'),
	(12, 3, 21, 10, 'Science fair ideas', 'Simple experiments using household items.', 'https://www.example.com/science-fair', 'Pick one experiment and make a short chart of what you saw.', 'Class teacher', '2026-12-31 13:05:09.354174-08'),
	(13, 3, 22, 11, 'Chapter 1 revision notes', 'Key points before the unit test.', 'https://www.example.com/notes/chapter-1', NULL, 'Class teacher', '2026-12-31 13:05:09.354279-08'),
	(14, 3, 22, 8, 'Practice worksheet', 'Ten questions to try at home.', NULL, 'Solve all ten questions in your notebook.
1. Add 345 and 678.
2. Write five sentences about your school.', 'Class teacher', '2026-12-31 13:05:09.354375-08'),
	(15, 3, 22, 9, 'Science fair ideas', 'Simple experiments using household items.', 'https://www.example.com/science-fair', 'Pick one experiment and make a short chart of what you saw.', 'Class teacher', '2026-12-31 13:05:09.354467-08'),
	(16, 3, 23, 10, 'Chapter 1 revision notes', 'Key points before the unit test.', 'https://www.example.com/notes/chapter-1', NULL, 'Class teacher', '2026-12-31 13:05:09.354559-08'),
	(17, 3, 23, 11, 'Practice worksheet', 'Ten questions to try at home.', NULL, 'Solve all ten questions in your notebook.
1. Add 345 and 678.
2. Write five sentences about your school.', 'Class teacher', '2026-12-31 13:05:09.354652-08'),
	(18, 3, 23, 8, 'Science fair ideas', 'Simple experiments using household items.', 'https://www.example.com/science-fair', 'Pick one experiment and make a short chart of what you saw.', 'Class teacher', '2026-12-31 13:05:09.354752-08');


--
-- Data for Name: leave_requests; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.leave_requests VALUES
	(1, 1, 1, NULL, '2026-12-14', '2026-12-16', 'Fever and doctor advised rest', 'pending', NULL, NULL, '2026-12-31 13:04:34.794663-08'),
	(3, 1, 5, NULL, '2026-11-18', '2026-11-18', 'Cousin''s engagement', 'approved', 'Approved. Please complete missed work.', NULL, '2026-12-31 13:04:34.795874-08'),
	(4, 1, 7, NULL, '2026-11-02', '2026-11-04', 'Stomach infection', 'approved', 'Get well soon.', NULL, '2026-12-31 13:04:34.796035-08'),
	(5, 1, 9, NULL, '2026-11-24', '2026-11-26', 'Trip to hometown (not during exams please)', 'rejected', 'Unit Test 2 is on these dates.', NULL, '2026-12-31 13:04:34.796319-08'),
	(6, 3, 105, NULL, '2026-12-14', '2026-12-16', 'Fever and doctor advised rest', 'pending', NULL, NULL, '2026-12-31 13:04:34.799735-08'),
	(7, 3, 107, NULL, '2026-12-21', '2026-12-24', 'Family wedding in Jaipur', 'pending', NULL, NULL, '2026-12-31 13:04:34.799901-08'),
	(8, 3, 109, NULL, '2026-11-18', '2026-11-18', 'Cousin''s engagement', 'approved', 'Approved. Please complete missed work.', NULL, '2026-12-31 13:04:34.800041-08'),
	(9, 3, 111, NULL, '2026-11-02', '2026-11-04', 'Stomach infection', 'approved', 'Get well soon.', NULL, '2026-12-31 13:04:34.800189-08'),
	(10, 3, 113, NULL, '2026-11-24', '2026-11-26', 'Trip to hometown (not during exams please)', 'rejected', 'Unit Test 2 is on these dates.', NULL, '2026-12-31 13:04:34.800344-08'),
	(2, 1, 3, NULL, '2026-12-21', '2026-12-24', 'Family wedding in Jaipur', 'pending', NULL, NULL, '2026-12-31 13:04:34.795697-08');


--
-- Data for Name: library_books; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.library_books VALUES
	(1, 1, 'Panchatantra Stories', 2),
	(2, 1, 'My First Atlas', 3),
	(3, 1, 'Wings of Fire (junior)', 4),
	(4, 1, 'Tales of Akbar and Birbal', 2),
	(5, 1, 'Science Experiments at Home', 3),
	(6, 1, 'Fun with Numbers', 4),
	(7, 1, 'English Grammar Made Easy', 2),
	(8, 1, 'Hindi Kahaniyan', 3),
	(9, 1, 'The Jungle Book', 4),
	(10, 1, 'Story of the Solar System', 2),
	(11, 1, 'Poems for Little Ones', 3),
	(12, 1, 'Draw and Colour', 4);


--
-- Data for Name: library_issues; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.library_issues VALUES
	(1, 1, 1, 11, '2026-12-27', '2027-01-10', NULL),
	(2, 1, 2, 18, '2026-12-10', '2026-12-24', NULL),
	(3, 1, 3, 25, '2026-12-21', '2027-01-04', NULL),
	(4, 1, 4, 32, '2026-12-26', '2027-01-09', NULL),
	(5, 1, 1, 2, '2026-12-30', '2027-01-13', '2026-12-30'),
	(6, 1, 1, 2, '2026-12-31', '2027-01-14', '2026-12-31'),
	(7, 1, 1, 2, '2026-12-31', '2027-01-14', '2026-12-31'),
	(8, 1, 1, 2, '2026-12-31', '2027-01-14', '2026-12-31'),
	(9, 1, 1, 2, '2026-12-31', '2027-01-14', '2026-12-31'),
	(10, 1, 1, 32, '2026-12-31', '2027-01-14', '2026-12-31'),
	(11, 1, 1, 32, '2026-12-31', '2027-01-14', '2026-12-31'),
	(12, 1, 1, 32, '2026-12-31', '2027-01-14', '2026-12-31'),
	(13, 1, 1, 32, '2026-12-31', '2027-01-14', '2026-12-31');


--
-- Data for Name: marks; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.marks VALUES
	(1, 1, 1, 87),
	(5, 105, 8, 48),
	(5, 105, 9, 53),
	(5, 105, 10, 57),
	(5, 105, 11, 43),
	(5, 106, 8, 59),
	(5, 106, 9, 75),
	(5, 106, 10, 42),
	(5, 106, 11, 85),
	(5, 107, 8, 89),
	(5, 107, 9, 76),
	(5, 107, 10, 89),
	(5, 107, 11, 41),
	(5, 108, 8, 57),
	(5, 108, 9, 67),
	(5, 108, 10, 85),
	(5, 108, 11, 44),
	(5, 109, 8, 51),
	(5, 109, 9, 41),
	(5, 109, 10, 50),
	(5, 109, 11, 86),
	(5, 110, 8, 55),
	(5, 110, 9, 94),
	(5, 110, 10, 42),
	(5, 110, 11, 63),
	(5, 111, 8, 42),
	(5, 111, 9, 94),
	(5, 111, 10, 77),
	(5, 111, 11, 68),
	(5, 112, 8, 67),
	(5, 112, 9, 50),
	(5, 112, 10, 82),
	(5, 112, 11, 70),
	(5, 113, 8, 92),
	(5, 113, 9, 92),
	(5, 113, 10, 43),
	(5, 113, 11, 48),
	(5, 114, 8, 89),
	(5, 114, 9, 53),
	(5, 114, 10, 93),
	(5, 114, 11, 40),
	(5, 115, 8, 72),
	(5, 115, 9, 55),
	(5, 115, 10, 42),
	(5, 115, 11, 47),
	(5, 116, 8, 84),
	(5, 116, 9, 78),
	(5, 116, 10, 86),
	(5, 116, 11, 88),
	(5, 117, 8, 81);
INSERT INTO public.marks VALUES
	(5, 117, 9, 58),
	(5, 117, 10, 91),
	(5, 117, 11, 80),
	(5, 118, 8, 90),
	(5, 118, 9, 93),
	(5, 118, 10, 83),
	(5, 118, 11, 59),
	(5, 119, 8, 58),
	(5, 119, 9, 58),
	(5, 119, 10, 65),
	(5, 119, 11, 76),
	(5, 120, 8, 71),
	(5, 120, 9, 56),
	(5, 120, 10, 83),
	(5, 120, 11, 97),
	(5, 121, 8, 87),
	(5, 121, 9, 86),
	(5, 121, 10, 73),
	(5, 121, 11, 82),
	(5, 122, 8, 52),
	(5, 122, 9, 50),
	(5, 122, 10, 53),
	(5, 122, 11, 60),
	(5, 123, 8, 43),
	(5, 123, 9, 71),
	(5, 123, 10, 89),
	(5, 123, 11, 80),
	(5, 124, 8, 78),
	(5, 124, 9, 58),
	(5, 124, 10, 48),
	(5, 124, 11, 43),
	(5, 125, 8, 47),
	(5, 125, 9, 50),
	(5, 125, 10, 64),
	(5, 125, 11, 86),
	(5, 126, 8, 86),
	(5, 126, 9, 50),
	(5, 126, 10, 55),
	(5, 126, 11, 92),
	(5, 127, 8, 42),
	(5, 127, 9, 53),
	(5, 127, 10, 64),
	(5, 127, 11, 82),
	(5, 128, 8, 72),
	(5, 128, 9, 48),
	(5, 128, 10, 95),
	(5, 128, 11, 89),
	(5, 129, 8, 46),
	(5, 129, 9, 85),
	(5, 129, 10, 69);
INSERT INTO public.marks VALUES
	(5, 129, 11, 70),
	(5, 130, 8, 68),
	(5, 130, 9, 53),
	(5, 130, 10, 51),
	(5, 130, 11, 62),
	(5, 131, 8, 51),
	(5, 131, 9, 84),
	(5, 131, 10, 86),
	(5, 131, 11, 68),
	(5, 132, 8, 45),
	(5, 132, 9, 58),
	(5, 132, 10, 90),
	(5, 132, 11, 73),
	(5, 133, 8, 87),
	(5, 133, 9, 76),
	(5, 133, 10, 48),
	(5, 133, 11, 53),
	(5, 134, 8, 45),
	(5, 134, 9, 97),
	(5, 134, 10, 64),
	(5, 134, 11, 67),
	(5, 135, 8, 95),
	(5, 135, 9, 86),
	(5, 135, 10, 75),
	(5, 135, 11, 84),
	(5, 136, 8, 67),
	(5, 136, 9, 91),
	(5, 136, 10, 86),
	(5, 136, 11, 68),
	(5, 137, 8, 85),
	(5, 137, 9, 71),
	(5, 137, 10, 61),
	(5, 137, 11, 76),
	(5, 138, 8, 55),
	(5, 138, 9, 78),
	(5, 138, 10, 81),
	(5, 138, 11, 85),
	(5, 139, 8, 50),
	(5, 139, 9, 65),
	(5, 139, 10, 91),
	(5, 139, 11, 46),
	(5, 140, 8, 55),
	(5, 140, 9, 69),
	(5, 140, 10, 55),
	(5, 140, 11, 83),
	(1, 31, 3, 61),
	(1, 31, 1, 87),
	(1, 1, 2, 80),
	(1, 1, 3, 90),
	(1, 1, 4, 85);
INSERT INTO public.marks VALUES
	(1, 1, 5, 81),
	(1, 2, 1, 94),
	(1, 2, 2, 79),
	(1, 2, 3, 73),
	(1, 2, 4, 80),
	(1, 2, 5, 86),
	(1, 3, 1, 63),
	(1, 3, 2, 65),
	(1, 3, 3, 69),
	(1, 3, 4, 60),
	(1, 3, 5, 72),
	(1, 4, 1, 85),
	(1, 4, 2, 77),
	(1, 4, 3, 76),
	(1, 4, 4, 90),
	(1, 4, 5, 87),
	(1, 5, 1, 39),
	(1, 5, 2, 36),
	(1, 5, 3, 42),
	(1, 5, 4, 51),
	(1, 5, 5, 49),
	(1, 6, 1, 74),
	(1, 6, 2, 95),
	(1, 6, 3, 94),
	(1, 6, 4, 92),
	(1, 6, 5, 100),
	(1, 7, 1, 38),
	(1, 7, 2, 40),
	(1, 7, 3, 38),
	(1, 7, 4, 50),
	(1, 7, 5, 61),
	(1, 8, 1, 66),
	(1, 8, 2, 72),
	(1, 8, 3, 54),
	(1, 8, 4, 46),
	(1, 8, 5, 66),
	(1, 9, 1, 84),
	(1, 9, 2, 96),
	(1, 9, 3, 83),
	(1, 9, 4, 93),
	(1, 9, 5, 72),
	(1, 10, 1, 88),
	(1, 10, 2, 88),
	(1, 10, 3, 75),
	(1, 10, 4, 98),
	(1, 10, 5, 74),
	(1, 11, 1, 87),
	(1, 11, 2, 71),
	(1, 11, 3, 74),
	(1, 11, 4, 75);
INSERT INTO public.marks VALUES
	(1, 11, 5, 79),
	(1, 12, 1, 89),
	(1, 12, 2, 81),
	(1, 12, 3, 92),
	(1, 12, 4, 99),
	(1, 12, 5, 96),
	(1, 13, 1, 89),
	(1, 13, 2, 76),
	(1, 13, 3, 79),
	(1, 13, 4, 86),
	(1, 13, 5, 74),
	(1, 14, 1, 59),
	(1, 14, 2, 71),
	(1, 14, 3, 70),
	(1, 14, 4, 55),
	(1, 14, 5, 66),
	(1, 15, 1, 53),
	(1, 15, 2, 50),
	(1, 15, 3, 61),
	(1, 15, 4, 68),
	(1, 15, 5, 73),
	(1, 16, 1, 60),
	(1, 16, 2, 55),
	(1, 16, 3, 68),
	(1, 16, 4, 65),
	(1, 16, 5, 67),
	(1, 17, 1, 70),
	(1, 17, 2, 70),
	(1, 17, 3, 65),
	(1, 17, 4, 60),
	(1, 17, 5, 83),
	(1, 18, 1, 82),
	(1, 18, 2, 83),
	(1, 18, 3, 79),
	(1, 18, 4, 78),
	(1, 18, 5, 88),
	(1, 19, 1, 69),
	(1, 19, 2, 68),
	(1, 19, 3, 77),
	(1, 19, 4, 84),
	(1, 19, 5, 76),
	(1, 20, 1, 79),
	(1, 20, 2, 93),
	(1, 20, 3, 93),
	(1, 20, 4, 96),
	(1, 20, 5, 86),
	(1, 21, 1, 80),
	(1, 21, 2, 66),
	(1, 21, 3, 72),
	(1, 21, 4, 85);
INSERT INTO public.marks VALUES
	(1, 21, 5, 83),
	(1, 22, 1, 82),
	(1, 22, 2, 75),
	(1, 22, 3, 85),
	(1, 22, 4, 93),
	(1, 22, 5, 72),
	(1, 23, 1, 71),
	(1, 23, 2, 70),
	(1, 23, 3, 68),
	(1, 23, 4, 67),
	(1, 23, 5, 89),
	(1, 24, 1, 76),
	(1, 24, 2, 69),
	(1, 24, 3, 89),
	(1, 24, 4, 87),
	(1, 24, 5, 82),
	(1, 25, 1, 81),
	(1, 25, 2, 81),
	(1, 25, 3, 100),
	(1, 25, 4, 74),
	(1, 25, 5, 99),
	(1, 26, 1, 28),
	(1, 26, 2, 29),
	(1, 26, 3, 43),
	(1, 26, 4, 50),
	(1, 26, 5, 43),
	(1, 27, 1, 83),
	(1, 27, 2, 58),
	(1, 27, 3, 77),
	(1, 27, 4, 76),
	(1, 27, 5, 75),
	(1, 28, 1, 65),
	(1, 28, 2, 59),
	(1, 28, 3, 56),
	(1, 28, 4, 39),
	(1, 28, 5, 58),
	(1, 29, 1, 99),
	(1, 29, 2, 74),
	(1, 29, 3, 76),
	(1, 29, 4, 91),
	(1, 29, 5, 93),
	(1, 30, 1, 74),
	(1, 30, 2, 85),
	(1, 30, 3, 73),
	(1, 30, 4, 77),
	(1, 30, 5, 62),
	(1, 31, 2, 90),
	(1, 31, 4, 95),
	(1, 31, 5, 72),
	(1, 32, 1, 57);
INSERT INTO public.marks VALUES
	(1, 32, 2, 76),
	(1, 32, 3, 50),
	(1, 32, 4, 57),
	(1, 32, 5, 62),
	(1, 33, 1, 100),
	(1, 33, 2, 73),
	(1, 33, 3, 79),
	(1, 33, 4, 82),
	(1, 33, 5, 86),
	(1, 34, 1, 63),
	(1, 34, 2, 74),
	(1, 34, 3, 61),
	(1, 34, 4, 79),
	(1, 34, 5, 71),
	(1, 35, 1, 45),
	(1, 35, 2, 40),
	(1, 35, 3, 60),
	(1, 35, 4, 55),
	(1, 35, 5, 36),
	(1, 36, 1, 58),
	(1, 36, 2, 72),
	(1, 36, 3, 71),
	(1, 36, 4, 56),
	(1, 36, 5, 65),
	(1, 37, 1, 63),
	(1, 37, 2, 69),
	(1, 37, 3, 76),
	(1, 37, 4, 70),
	(1, 37, 5, 80),
	(1, 38, 1, 80),
	(1, 38, 2, 69),
	(1, 38, 3, 89),
	(1, 38, 4, 90),
	(1, 38, 5, 78),
	(1, 39, 1, 59),
	(1, 39, 2, 47),
	(1, 39, 3, 49),
	(1, 39, 4, 67),
	(1, 39, 5, 58),
	(1, 40, 1, 42),
	(1, 40, 2, 56),
	(1, 40, 3, 49),
	(1, 40, 4, 45),
	(1, 40, 5, 57),
	(1, 41, 1, 61),
	(1, 41, 2, 53),
	(1, 41, 3, 47),
	(1, 41, 4, 43),
	(1, 41, 5, 40),
	(1, 42, 1, 60);
INSERT INTO public.marks VALUES
	(1, 42, 2, 80),
	(1, 42, 3, 79),
	(1, 42, 4, 77),
	(1, 42, 5, 73),
	(1, 43, 1, 66),
	(1, 43, 2, 66),
	(1, 43, 3, 39),
	(1, 43, 4, 55),
	(1, 43, 5, 38),
	(1, 44, 1, 60),
	(1, 44, 2, 68),
	(1, 44, 3, 77),
	(1, 44, 4, 72),
	(1, 44, 5, 88),
	(1, 45, 1, 59),
	(1, 45, 2, 59),
	(1, 45, 3, 64),
	(1, 45, 4, 54),
	(1, 45, 5, 74),
	(1, 46, 1, 51),
	(1, 46, 2, 47),
	(1, 46, 3, 52),
	(1, 46, 4, 40),
	(1, 46, 5, 62),
	(1, 47, 1, 69),
	(1, 47, 2, 69),
	(1, 47, 3, 85),
	(1, 47, 4, 63),
	(1, 47, 5, 67),
	(1, 48, 1, 29),
	(1, 48, 2, 35),
	(1, 48, 3, 29),
	(1, 48, 4, 46),
	(1, 48, 5, 31),
	(1, 49, 1, 67),
	(1, 49, 2, 67),
	(1, 49, 3, 60),
	(1, 49, 4, 67),
	(1, 49, 5, 62),
	(1, 50, 1, 73),
	(1, 50, 2, 76),
	(1, 50, 3, 84),
	(1, 50, 4, 61),
	(1, 50, 5, 69),
	(1, 51, 1, 38),
	(1, 51, 2, 43),
	(1, 51, 3, 39),
	(1, 51, 4, 44),
	(1, 51, 5, 43),
	(1, 52, 1, 81);
INSERT INTO public.marks VALUES
	(1, 52, 2, 91),
	(1, 52, 3, 100),
	(1, 52, 4, 83),
	(1, 52, 5, 78),
	(1, 53, 1, 71),
	(1, 53, 2, 64),
	(1, 53, 3, 87),
	(1, 53, 4, 75),
	(1, 53, 5, 68),
	(1, 54, 1, 72),
	(1, 54, 2, 55),
	(1, 54, 3, 49),
	(1, 54, 4, 52),
	(1, 54, 5, 70),
	(1, 55, 1, 68),
	(1, 55, 2, 62),
	(1, 55, 3, 73),
	(1, 55, 4, 67),
	(1, 55, 5, 68),
	(1, 56, 1, 96),
	(1, 56, 2, 80),
	(1, 56, 3, 84),
	(1, 56, 4, 90),
	(1, 56, 5, 95),
	(1, 57, 1, 58),
	(1, 57, 2, 63),
	(1, 57, 3, 63),
	(1, 57, 4, 57),
	(1, 57, 5, 76),
	(1, 58, 1, 84),
	(1, 58, 2, 76),
	(1, 58, 3, 82),
	(1, 58, 4, 80),
	(1, 58, 5, 77),
	(1, 59, 1, 61),
	(1, 59, 2, 84),
	(1, 59, 3, 66),
	(1, 59, 4, 82),
	(1, 59, 5, 86),
	(1, 60, 1, 84),
	(1, 60, 2, 95),
	(1, 60, 3, 77),
	(1, 60, 4, 97),
	(1, 60, 5, 87),
	(1, 61, 1, 57),
	(1, 61, 2, 51),
	(1, 61, 3, 32),
	(1, 61, 4, 52),
	(1, 61, 5, 35),
	(1, 62, 1, 88);
INSERT INTO public.marks VALUES
	(1, 62, 2, 93),
	(1, 62, 3, 76),
	(1, 62, 4, 100),
	(1, 62, 5, 100),
	(1, 63, 1, 84),
	(1, 63, 2, 86),
	(1, 63, 3, 88),
	(1, 63, 4, 68),
	(1, 63, 5, 82),
	(1, 64, 1, 77),
	(1, 64, 2, 57),
	(1, 64, 3, 67),
	(1, 64, 4, 65),
	(1, 64, 5, 66),
	(1, 65, 1, 73),
	(1, 65, 2, 85),
	(1, 65, 3, 85),
	(1, 65, 4, 94),
	(1, 65, 5, 70),
	(1, 66, 1, 64),
	(1, 66, 2, 77),
	(1, 66, 3, 72),
	(1, 66, 4, 73),
	(1, 66, 5, 68),
	(1, 67, 1, 70),
	(1, 67, 2, 77),
	(1, 67, 3, 74),
	(1, 67, 4, 82),
	(1, 67, 5, 79),
	(1, 68, 1, 65),
	(1, 68, 2, 65),
	(1, 68, 3, 48),
	(1, 68, 4, 58),
	(1, 68, 5, 72),
	(1, 69, 1, 64),
	(1, 69, 2, 62),
	(1, 69, 3, 70),
	(1, 69, 4, 55),
	(1, 69, 5, 75),
	(1, 70, 1, 81),
	(1, 70, 2, 68),
	(1, 70, 3, 79),
	(1, 70, 4, 89),
	(1, 70, 5, 83),
	(1, 71, 1, 100),
	(1, 71, 2, 86),
	(1, 71, 3, 88),
	(1, 71, 4, 100),
	(1, 71, 5, 80),
	(1, 72, 1, 78);
INSERT INTO public.marks VALUES
	(1, 72, 2, 86),
	(1, 72, 3, 85),
	(1, 72, 4, 72),
	(1, 72, 5, 75),
	(1, 73, 1, 48),
	(1, 73, 2, 41),
	(1, 73, 3, 51),
	(1, 73, 4, 43),
	(1, 73, 5, 37),
	(1, 74, 1, 66),
	(1, 74, 2, 52),
	(1, 74, 3, 50),
	(1, 74, 4, 61),
	(1, 74, 5, 45),
	(1, 75, 1, 55),
	(1, 75, 2, 64),
	(1, 75, 3, 51),
	(1, 75, 4, 57),
	(1, 75, 5, 63),
	(1, 76, 1, 71),
	(1, 76, 2, 66),
	(1, 76, 3, 59),
	(1, 76, 4, 61),
	(1, 76, 5, 69),
	(1, 77, 1, 61),
	(1, 77, 2, 72),
	(1, 77, 3, 64),
	(1, 77, 4, 60),
	(1, 77, 5, 62),
	(1, 78, 1, 61),
	(1, 78, 2, 59),
	(1, 78, 3, 53),
	(1, 78, 4, 71),
	(1, 78, 5, 54),
	(1, 79, 1, 36),
	(1, 79, 2, 51),
	(1, 79, 3, 50),
	(1, 79, 4, 35),
	(1, 79, 5, 53),
	(1, 80, 1, 48),
	(1, 80, 2, 60),
	(1, 80, 3, 62),
	(1, 80, 4, 49),
	(1, 80, 5, 44),
	(1, 81, 1, 86),
	(1, 81, 2, 76),
	(1, 81, 3, 64),
	(1, 81, 4, 87),
	(1, 81, 5, 69),
	(1, 82, 1, 85);
INSERT INTO public.marks VALUES
	(1, 82, 2, 80),
	(1, 82, 3, 79),
	(1, 82, 4, 79),
	(1, 82, 5, 100),
	(1, 83, 1, 34),
	(1, 83, 2, 43),
	(1, 83, 3, 40),
	(1, 83, 4, 57),
	(1, 83, 5, 32),
	(1, 84, 1, 65),
	(1, 84, 2, 90),
	(1, 84, 3, 62),
	(1, 84, 4, 63),
	(1, 84, 5, 81),
	(1, 85, 1, 52),
	(1, 85, 2, 64),
	(1, 85, 3, 47),
	(1, 85, 4, 66),
	(1, 85, 5, 67),
	(1, 86, 1, 77),
	(1, 86, 2, 72),
	(1, 86, 3, 65),
	(1, 86, 4, 49),
	(1, 86, 5, 48),
	(1, 87, 1, 73),
	(1, 87, 2, 79),
	(1, 87, 3, 67),
	(1, 87, 4, 64),
	(1, 87, 5, 55),
	(1, 88, 1, 52),
	(1, 88, 2, 48),
	(1, 88, 3, 51),
	(1, 88, 4, 69),
	(1, 88, 5, 51),
	(1, 89, 1, 49),
	(1, 89, 2, 48),
	(1, 89, 3, 48),
	(1, 89, 4, 44),
	(1, 89, 5, 41),
	(1, 90, 1, 99),
	(1, 90, 2, 94),
	(1, 90, 3, 83),
	(1, 90, 4, 90),
	(1, 90, 5, 100);


--
-- Data for Name: msg_messages; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.msg_messages VALUES
	(1, 1, 1, 'parent', 3, 'Demo Parent', 'Good morning. Ritika Kulkarni is finding the fractions homework hard. Could we have some extra practice sheets?', '2026-12-29 21:05:23.463316-08'),
	(2, 1, 1, 'teacher', NULL, 'Class teacher', 'Good morning. Yes, I will send a practice sheet with the diary tomorrow. Please revise the basics at home for 15 minutes a day.', '2026-12-30 03:05:23.464006-08'),
	(3, 1, 1, 'parent', 3, 'Demo Parent', 'Thank you, we will do that. Will there be a test next week?', '2026-12-30 09:05:23.464181-08'),
	(4, 1, 2, 'parent', 3, 'Demo Parent', 'We paid the April fee but I cannot find the receipt.', '2026-12-29 21:05:23.465053-08'),
	(5, 1, 2, 'teacher', NULL, 'Class teacher', 'The receipt is ready at the office. We have also noted it in the register.', '2026-12-30 03:05:23.465207-08'),
	(6, 1, 3, 'parent', 3, 'Demo Parent', 'Nitin Pandey had a fever and was absent on Monday. A doctor note is attached to the leave request.', '2026-12-29 21:05:23.465667-08'),
	(7, 1, 3, 'teacher', NULL, 'Class teacher', 'Thank you for informing us. Please let Nitin Pandey rest, I will share the missed classwork.', '2026-12-30 03:05:23.465807-08'),
	(8, 3, 4, 'parent', 12, 'Sunita Verma', 'Good morning. Myra Pillai is finding the fractions homework hard. Could we have some extra practice sheets?', '2026-12-29 21:05:37.410085-08'),
	(9, 3, 4, 'teacher', NULL, 'Class teacher', 'Good morning. Yes, I will send a practice sheet with the diary tomorrow. Please revise the basics at home for 15 minutes a day.', '2026-12-30 03:05:37.410672-08'),
	(10, 3, 4, 'parent', 12, 'Sunita Verma', 'Thank you, we will do that. Will there be a test next week?', '2026-12-30 09:05:37.410936-08'),
	(11, 3, 5, 'parent', 12, 'Sunita Verma', 'We paid the April fee but I cannot find the receipt.', '2026-12-29 21:05:37.41148-08'),
	(12, 3, 5, 'teacher', NULL, 'Class teacher', 'The receipt is ready at the office. We have also noted it in the register.', '2026-12-30 03:05:37.411641-08'),
	(13, 3, 6, 'parent', 12, 'Sunita Verma', 'Diya Singh had a fever and was absent on Monday. A doctor note is attached to the leave request.', '2026-12-29 21:05:37.412139-08'),
	(14, 3, 6, 'teacher', NULL, 'Class teacher', 'Thank you for informing us. Please let Diya Singh rest, I will share the missed classwork.', '2026-12-30 03:05:37.412319-08');


--
-- Data for Name: msg_threads; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.msg_threads VALUES
	(1, 1, 1, 3, 1, false, 'Maths homework difficulty', 'open', 0, 1, '2026-12-31 13:05:23.462207-08', '2026-12-31 10:05:23.464334-08'),
	(2, 1, 1, 3, NULL, true, 'Fee receipt for April', 'closed', 1, 0, '2026-12-31 13:05:23.464757-08', '2026-12-31 10:05:23.465327-08'),
	(3, 1, 2, 3, 1, false, 'Absent on Monday', 'open', 1, 0, '2026-12-31 13:05:23.465471-08', '2026-12-31 10:05:23.465921-08'),
	(4, 3, 105, 12, 15, false, 'Maths homework difficulty', 'open', 0, 1, '2026-12-31 13:05:37.409646-08', '2026-12-31 10:05:37.411086-08'),
	(5, 3, 105, 12, NULL, true, 'Fee receipt for April', 'closed', 1, 0, '2026-12-31 13:05:37.411273-08', '2026-12-31 10:05:37.411788-08'),
	(6, 3, 106, 12, 15, false, 'Absent on Monday', 'open', 1, 0, '2026-12-31 13:05:37.411927-08', '2026-12-31 10:05:37.41246-08');


--
-- Data for Name: notices; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.notices VALUES
	(1, 1, 'Open house day', 'Open house for all grades on Friday, 9:00 AM to 12:00 noon.', 'All classes and staff', false, '2026-12-30 23:42:41.623294-08'),
	(2, 1, 'Fee due date', 'Monthly fees are due by the 7th.', 'All classes and staff', false, '2026-12-30 23:42:41.623294-08'),
	(3, 3, 'Welcome', 'Greenfield Academy portal is live.', 'All classes and staff', false, '2026-12-31 00:47:57.899894-08');


--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: parent_students; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.parent_students VALUES
	(3, 1),
	(3, 2),
	(12, 105),
	(12, 106);


--
-- Data for Name: payments; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: payroll; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: photos; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.photos VALUES
	(1, 'student', 1, 'image/png', '\x89504e470d0a1a0a0000000d49484452000000080000000808020000004b6d29dc0000001249444154789c63f8cfc0801561171db4120028ff3fc16eecdf610000000049454e44ae426082', '2026-12-31 07:25:00.283002-08');


--
-- Data for Name: ptm_days; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.ptm_days VALUES
	(1, 1, '2027-01-07', 'Term 2 parent-teacher meeting', '10:00', '12:00', 10),
	(2, 3, '2027-01-07', 'Term 2 parent-teacher meeting', '10:00', '12:00', 10);


--
-- Data for Name: ptm_slots; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.ptm_slots VALUES
	(1, 1, 1, 1, '10:00', NULL, NULL, NULL),
	(2, 1, 1, 1, '10:10', NULL, NULL, NULL),
	(4, 1, 1, 1, '10:30', NULL, NULL, NULL),
	(5, 1, 1, 1, '10:40', NULL, NULL, NULL),
	(6, 1, 1, 1, '10:50', NULL, NULL, NULL),
	(7, 1, 1, 1, '11:00', NULL, NULL, NULL),
	(8, 1, 1, 1, '11:10', NULL, NULL, NULL),
	(9, 1, 1, 1, '11:20', NULL, NULL, NULL),
	(10, 1, 1, 1, '11:30', NULL, NULL, NULL),
	(11, 1, 1, 1, '11:40', NULL, NULL, NULL),
	(12, 1, 1, 1, '11:50', NULL, NULL, NULL),
	(13, 1, 1, 2, '10:00', NULL, NULL, NULL),
	(14, 1, 1, 2, '10:10', NULL, NULL, NULL),
	(15, 1, 1, 2, '10:20', NULL, NULL, NULL),
	(16, 1, 1, 2, '10:30', NULL, NULL, NULL),
	(17, 1, 1, 2, '10:40', NULL, NULL, NULL),
	(18, 1, 1, 2, '10:50', NULL, NULL, NULL),
	(19, 1, 1, 2, '11:00', NULL, NULL, NULL),
	(20, 1, 1, 2, '11:10', NULL, NULL, NULL),
	(21, 1, 1, 2, '11:20', NULL, NULL, NULL),
	(22, 1, 1, 2, '11:30', NULL, NULL, NULL),
	(23, 1, 1, 2, '11:40', NULL, NULL, NULL),
	(24, 1, 1, 2, '11:50', NULL, NULL, NULL),
	(25, 1, 1, 3, '10:00', NULL, NULL, NULL),
	(26, 1, 1, 3, '10:10', NULL, NULL, NULL),
	(27, 1, 1, 3, '10:20', NULL, NULL, NULL),
	(28, 1, 1, 3, '10:30', NULL, NULL, NULL),
	(29, 1, 1, 3, '10:40', NULL, NULL, NULL),
	(30, 1, 1, 3, '10:50', NULL, NULL, NULL),
	(31, 1, 1, 3, '11:00', NULL, NULL, NULL),
	(32, 1, 1, 3, '11:10', NULL, NULL, NULL),
	(33, 1, 1, 3, '11:20', NULL, NULL, NULL),
	(34, 1, 1, 3, '11:30', NULL, NULL, NULL),
	(35, 1, 1, 3, '11:40', NULL, NULL, NULL),
	(36, 1, 1, 3, '11:50', NULL, NULL, NULL),
	(37, 1, 1, 4, '10:00', NULL, NULL, NULL),
	(38, 1, 1, 4, '10:10', NULL, NULL, NULL),
	(39, 1, 1, 4, '10:20', NULL, NULL, NULL),
	(40, 1, 1, 4, '10:30', NULL, NULL, NULL),
	(41, 1, 1, 4, '10:40', NULL, NULL, NULL),
	(42, 1, 1, 4, '10:50', NULL, NULL, NULL),
	(43, 1, 1, 4, '11:00', NULL, NULL, NULL),
	(44, 1, 1, 4, '11:10', NULL, NULL, NULL),
	(45, 1, 1, 4, '11:20', NULL, NULL, NULL),
	(46, 1, 1, 4, '11:30', NULL, NULL, NULL),
	(47, 1, 1, 4, '11:40', NULL, NULL, NULL),
	(48, 1, 1, 4, '11:50', NULL, NULL, NULL),
	(49, 1, 1, 5, '10:00', NULL, NULL, NULL),
	(50, 1, 1, 5, '10:10', NULL, NULL, NULL),
	(51, 1, 1, 5, '10:20', NULL, NULL, NULL);
INSERT INTO public.ptm_slots VALUES
	(52, 1, 1, 5, '10:30', NULL, NULL, NULL),
	(53, 1, 1, 5, '10:40', NULL, NULL, NULL),
	(54, 1, 1, 5, '10:50', NULL, NULL, NULL),
	(55, 1, 1, 5, '11:00', NULL, NULL, NULL),
	(56, 1, 1, 5, '11:10', NULL, NULL, NULL),
	(57, 1, 1, 5, '11:20', NULL, NULL, NULL),
	(58, 1, 1, 5, '11:30', NULL, NULL, NULL),
	(59, 1, 1, 5, '11:40', NULL, NULL, NULL),
	(60, 1, 1, 5, '11:50', NULL, NULL, NULL),
	(61, 1, 1, 6, '10:00', NULL, NULL, NULL),
	(62, 1, 1, 6, '10:10', NULL, NULL, NULL),
	(63, 1, 1, 6, '10:20', NULL, NULL, NULL),
	(64, 1, 1, 6, '10:30', NULL, NULL, NULL),
	(65, 1, 1, 6, '10:40', NULL, NULL, NULL),
	(66, 1, 1, 6, '10:50', NULL, NULL, NULL),
	(67, 1, 1, 6, '11:00', NULL, NULL, NULL),
	(68, 1, 1, 6, '11:10', NULL, NULL, NULL),
	(69, 1, 1, 6, '11:20', NULL, NULL, NULL),
	(70, 1, 1, 6, '11:30', NULL, NULL, NULL),
	(71, 1, 1, 6, '11:40', NULL, NULL, NULL),
	(72, 1, 1, 6, '11:50', NULL, NULL, NULL),
	(73, 1, 1, 7, '10:00', NULL, NULL, NULL),
	(74, 1, 1, 7, '10:10', NULL, NULL, NULL),
	(75, 1, 1, 7, '10:20', NULL, NULL, NULL),
	(76, 1, 1, 7, '10:30', NULL, NULL, NULL),
	(77, 1, 1, 7, '10:40', NULL, NULL, NULL),
	(78, 1, 1, 7, '10:50', NULL, NULL, NULL),
	(79, 1, 1, 7, '11:00', NULL, NULL, NULL),
	(80, 1, 1, 7, '11:10', NULL, NULL, NULL),
	(81, 1, 1, 7, '11:20', NULL, NULL, NULL),
	(82, 1, 1, 7, '11:30', NULL, NULL, NULL),
	(83, 1, 1, 7, '11:40', NULL, NULL, NULL),
	(84, 1, 1, 7, '11:50', NULL, NULL, NULL),
	(85, 1, 1, 8, '10:00', NULL, NULL, NULL),
	(86, 1, 1, 8, '10:10', NULL, NULL, NULL),
	(87, 1, 1, 8, '10:20', NULL, NULL, NULL),
	(88, 1, 1, 8, '10:30', NULL, NULL, NULL),
	(89, 1, 1, 8, '10:40', NULL, NULL, NULL),
	(90, 1, 1, 8, '10:50', NULL, NULL, NULL),
	(91, 1, 1, 8, '11:00', NULL, NULL, NULL),
	(92, 1, 1, 8, '11:10', NULL, NULL, NULL),
	(93, 1, 1, 8, '11:20', NULL, NULL, NULL),
	(94, 1, 1, 8, '11:30', NULL, NULL, NULL),
	(95, 1, 1, 8, '11:40', NULL, NULL, NULL),
	(96, 1, 1, 8, '11:50', NULL, NULL, NULL),
	(97, 1, 1, 9, '10:00', NULL, NULL, NULL),
	(98, 1, 1, 9, '10:10', NULL, NULL, NULL),
	(99, 1, 1, 9, '10:20', NULL, NULL, NULL),
	(100, 1, 1, 9, '10:30', NULL, NULL, NULL),
	(101, 1, 1, 9, '10:40', NULL, NULL, NULL);
INSERT INTO public.ptm_slots VALUES
	(102, 1, 1, 9, '10:50', NULL, NULL, NULL),
	(103, 1, 1, 9, '11:00', NULL, NULL, NULL),
	(104, 1, 1, 9, '11:10', NULL, NULL, NULL),
	(105, 1, 1, 9, '11:20', NULL, NULL, NULL),
	(106, 1, 1, 9, '11:30', NULL, NULL, NULL),
	(107, 1, 1, 9, '11:40', NULL, NULL, NULL),
	(108, 1, 1, 9, '11:50', NULL, NULL, NULL),
	(3, 1, 1, 1, '10:20', 1, 3, '2026-12-31 13:05:23.480464-08'),
	(109, 3, 2, 13, '10:00', NULL, NULL, NULL),
	(110, 3, 2, 13, '10:10', NULL, NULL, NULL),
	(111, 3, 2, 13, '10:20', NULL, NULL, NULL),
	(112, 3, 2, 13, '10:30', NULL, NULL, NULL),
	(113, 3, 2, 13, '10:40', NULL, NULL, NULL),
	(114, 3, 2, 13, '10:50', NULL, NULL, NULL),
	(115, 3, 2, 13, '11:00', NULL, NULL, NULL),
	(116, 3, 2, 13, '11:10', NULL, NULL, NULL),
	(117, 3, 2, 13, '11:20', NULL, NULL, NULL),
	(118, 3, 2, 13, '11:30', NULL, NULL, NULL),
	(119, 3, 2, 13, '11:40', NULL, NULL, NULL),
	(120, 3, 2, 13, '11:50', NULL, NULL, NULL),
	(121, 3, 2, 14, '10:00', NULL, NULL, NULL),
	(122, 3, 2, 14, '10:10', NULL, NULL, NULL),
	(123, 3, 2, 14, '10:20', NULL, NULL, NULL),
	(124, 3, 2, 14, '10:30', NULL, NULL, NULL),
	(125, 3, 2, 14, '10:40', NULL, NULL, NULL),
	(126, 3, 2, 14, '10:50', NULL, NULL, NULL),
	(127, 3, 2, 14, '11:00', NULL, NULL, NULL),
	(128, 3, 2, 14, '11:10', NULL, NULL, NULL),
	(129, 3, 2, 14, '11:20', NULL, NULL, NULL),
	(130, 3, 2, 14, '11:30', NULL, NULL, NULL),
	(131, 3, 2, 14, '11:40', NULL, NULL, NULL),
	(132, 3, 2, 14, '11:50', NULL, NULL, NULL),
	(133, 3, 2, 15, '10:00', NULL, NULL, NULL),
	(134, 3, 2, 15, '10:10', NULL, NULL, NULL),
	(136, 3, 2, 15, '10:30', NULL, NULL, NULL),
	(137, 3, 2, 15, '10:40', NULL, NULL, NULL),
	(138, 3, 2, 15, '10:50', NULL, NULL, NULL),
	(139, 3, 2, 15, '11:00', NULL, NULL, NULL),
	(140, 3, 2, 15, '11:10', NULL, NULL, NULL),
	(141, 3, 2, 15, '11:20', NULL, NULL, NULL),
	(142, 3, 2, 15, '11:30', NULL, NULL, NULL),
	(143, 3, 2, 15, '11:40', NULL, NULL, NULL),
	(144, 3, 2, 15, '11:50', NULL, NULL, NULL),
	(145, 3, 2, 16, '10:00', NULL, NULL, NULL),
	(146, 3, 2, 16, '10:10', NULL, NULL, NULL),
	(147, 3, 2, 16, '10:20', NULL, NULL, NULL),
	(148, 3, 2, 16, '10:30', NULL, NULL, NULL),
	(149, 3, 2, 16, '10:40', NULL, NULL, NULL),
	(150, 3, 2, 16, '10:50', NULL, NULL, NULL),
	(151, 3, 2, 16, '11:00', NULL, NULL, NULL);
INSERT INTO public.ptm_slots VALUES
	(152, 3, 2, 16, '11:10', NULL, NULL, NULL),
	(153, 3, 2, 16, '11:20', NULL, NULL, NULL),
	(154, 3, 2, 16, '11:30', NULL, NULL, NULL),
	(155, 3, 2, 16, '11:40', NULL, NULL, NULL),
	(135, 3, 2, 15, '10:20', 105, 12, '2026-12-31 13:05:37.421928-08'),
	(156, 3, 2, 16, '11:50', NULL, NULL, NULL),
	(157, 3, 2, 17, '10:00', NULL, NULL, NULL),
	(158, 3, 2, 17, '10:10', NULL, NULL, NULL),
	(159, 3, 2, 17, '10:20', NULL, NULL, NULL),
	(160, 3, 2, 17, '10:30', NULL, NULL, NULL),
	(161, 3, 2, 17, '10:40', NULL, NULL, NULL),
	(162, 3, 2, 17, '10:50', NULL, NULL, NULL),
	(163, 3, 2, 17, '11:00', NULL, NULL, NULL),
	(164, 3, 2, 17, '11:10', NULL, NULL, NULL),
	(165, 3, 2, 17, '11:20', NULL, NULL, NULL),
	(166, 3, 2, 17, '11:30', NULL, NULL, NULL),
	(167, 3, 2, 17, '11:40', NULL, NULL, NULL),
	(168, 3, 2, 17, '11:50', NULL, NULL, NULL);


--
-- Data for Name: rc_remarks; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.rc_remarks VALUES
	(1, 1, 2, 'Can do better with regular reading and revision.', '2026-12-31 13:04:54.56142-08'),
	(1, 1, 3, 'Good progress this term. Should revise Maths more often.', '2026-12-31 13:04:54.56153-08'),
	(1, 1, 4, 'Works hard and takes part in class. Keep it up.', '2026-12-31 13:04:54.561625-08'),
	(1, 1, 5, 'Bright child. Needs to finish homework on time.', '2026-12-31 13:04:54.561709-08'),
	(1, 1, 6, 'Excellent effort and a good attitude. Well done.', '2026-12-31 13:04:54.56179-08'),
	(1, 1, 7, 'Bright child. Needs to finish homework on time.', '2026-12-31 13:04:54.561876-08'),
	(1, 1, 8, 'Excellent effort and a good attitude. Well done.', '2026-12-31 13:04:54.561942-08'),
	(1, 1, 9, 'Very attentive in class. Handwriting can improve.', '2026-12-31 13:04:54.562007-08'),
	(1, 1, 10, 'Good progress this term. Should revise Maths more often.', '2026-12-31 13:04:54.562072-08'),
	(1, 1, 11, 'Good progress this term. Should revise Maths more often.', '2026-12-31 13:04:54.562136-08'),
	(1, 1, 12, 'Good progress this term. Should revise Maths more often.', '2026-12-31 13:04:54.562209-08'),
	(1, 1, 13, 'Very attentive in class. Handwriting can improve.', '2026-12-31 13:04:54.562299-08'),
	(1, 1, 14, 'Bright child. Needs to finish homework on time.', '2026-12-31 13:04:54.562372-08'),
	(1, 1, 15, 'Needs more practice at home. Please meet the class teacher.', '2026-12-31 13:04:54.562443-08'),
	(1, 1, 16, 'Bright child. Needs to finish homework on time.', '2026-12-31 13:04:54.56251-08'),
	(1, 1, 17, 'Bright child. Needs to finish homework on time.', '2026-12-31 13:04:54.562576-08'),
	(1, 1, 18, 'Bright child. Needs to finish homework on time.', '2026-12-31 13:04:54.56264-08'),
	(1, 1, 19, 'Works hard and takes part in class. Keep it up.', '2026-12-31 13:04:54.562704-08'),
	(1, 1, 20, 'Needs more practice at home. Please meet the class teacher.', '2026-12-31 13:04:54.56277-08'),
	(1, 1, 21, 'Can do better with regular reading and revision.', '2026-12-31 13:04:54.562833-08'),
	(1, 1, 22, 'Very attentive in class. Handwriting can improve.', '2026-12-31 13:04:54.562899-08'),
	(1, 1, 23, 'Works hard and takes part in class. Keep it up.', '2026-12-31 13:04:54.562967-08'),
	(1, 1, 24, 'Very attentive in class. Handwriting can improve.', '2026-12-31 13:04:54.563037-08'),
	(1, 1, 25, 'Good progress this term. Should revise Maths more often.', '2026-12-31 13:04:54.56311-08'),
	(1, 1, 26, 'Excellent effort and a good attitude. Well done.', '2026-12-31 13:04:54.563185-08'),
	(1, 1, 27, 'Bright child. Needs to finish homework on time.', '2026-12-31 13:04:54.563252-08'),
	(1, 1, 28, 'Works hard and takes part in class. Keep it up.', '2026-12-31 13:04:54.563318-08'),
	(1, 1, 29, 'Bright child. Needs to finish homework on time.', '2026-12-31 13:04:54.563388-08'),
	(1, 1, 30, 'Can do better with regular reading and revision.', '2026-12-31 13:04:54.563458-08'),
	(1, 1, 31, 'Works hard and takes part in class. Keep it up.', '2026-12-31 13:04:54.563524-08'),
	(1, 1, 32, 'Needs more practice at home. Please meet the class teacher.', '2026-12-31 13:04:54.563589-08'),
	(1, 1, 33, 'Excellent effort and a good attitude. Well done.', '2026-12-31 13:04:54.563654-08'),
	(1, 1, 34, 'Works hard and takes part in class. Keep it up.', '2026-12-31 13:04:54.563718-08'),
	(1, 1, 35, 'Very attentive in class. Handwriting can improve.', '2026-12-31 13:04:54.563783-08'),
	(1, 1, 36, 'Needs more practice at home. Please meet the class teacher.', '2026-12-31 13:04:54.563852-08'),
	(1, 1, 37, 'Very attentive in class. Handwriting can improve.', '2026-12-31 13:04:54.564039-08'),
	(1, 1, 38, 'Needs more practice at home. Please meet the class teacher.', '2026-12-31 13:04:54.56411-08'),
	(1, 1, 39, 'Can do better with regular reading and revision.', '2026-12-31 13:04:54.564184-08'),
	(1, 1, 40, 'Bright child. Needs to finish homework on time.', '2026-12-31 13:04:54.564255-08'),
	(1, 1, 41, 'Can do better with regular reading and revision.', '2026-12-31 13:04:54.564325-08'),
	(1, 1, 42, 'Good progress this term. Should revise Maths more often.', '2026-12-31 13:04:54.564394-08'),
	(1, 1, 43, 'Very attentive in class. Handwriting can improve.', '2026-12-31 13:04:54.564463-08'),
	(1, 1, 44, 'Good progress this term. Should revise Maths more often.', '2026-12-31 13:04:54.564532-08'),
	(1, 1, 45, 'Very attentive in class. Handwriting can improve.', '2026-12-31 13:04:54.5646-08'),
	(1, 1, 46, 'Bright child. Needs to finish homework on time.', '2026-12-31 13:04:54.564668-08'),
	(1, 1, 47, 'Very attentive in class. Handwriting can improve.', '2026-12-31 13:04:54.564737-08'),
	(1, 1, 48, 'Excellent effort and a good attitude. Well done.', '2026-12-31 13:04:54.56481-08'),
	(1, 1, 49, 'Good progress this term. Should revise Maths more often.', '2026-12-31 13:04:54.564885-08'),
	(1, 1, 50, 'Bright child. Needs to finish homework on time.', '2026-12-31 13:04:54.564959-08'),
	(1, 1, 51, 'Can do better with regular reading and revision.', '2026-12-31 13:04:54.565031-08');
INSERT INTO public.rc_remarks VALUES
	(1, 1, 52, 'Works hard and takes part in class. Keep it up.', '2026-12-31 13:04:54.565103-08'),
	(1, 1, 53, 'Works hard and takes part in class. Keep it up.', '2026-12-31 13:04:54.565173-08'),
	(1, 1, 54, 'Needs more practice at home. Please meet the class teacher.', '2026-12-31 13:04:54.565242-08'),
	(1, 1, 55, 'Bright child. Needs to finish homework on time.', '2026-12-31 13:04:54.565311-08'),
	(1, 1, 56, 'Good progress this term. Should revise Maths more often.', '2026-12-31 13:04:54.56538-08'),
	(1, 1, 57, 'Can do better with regular reading and revision.', '2026-12-31 13:04:54.565449-08'),
	(1, 1, 58, 'Excellent effort and a good attitude. Well done.', '2026-12-31 13:04:54.56552-08'),
	(1, 1, 59, 'Needs more practice at home. Please meet the class teacher.', '2026-12-31 13:04:54.56559-08'),
	(1, 1, 60, 'Very attentive in class. Handwriting can improve.', '2026-12-31 13:04:54.565659-08'),
	(1, 1, 61, 'Works hard and takes part in class. Keep it up.', '2026-12-31 13:04:54.565731-08'),
	(1, 1, 62, 'Excellent effort and a good attitude. Well done.', '2026-12-31 13:04:54.565805-08'),
	(1, 1, 63, 'Needs more practice at home. Please meet the class teacher.', '2026-12-31 13:04:54.565876-08'),
	(1, 1, 64, 'Can do better with regular reading and revision.', '2026-12-31 13:04:54.565944-08'),
	(1, 1, 65, 'Bright child. Needs to finish homework on time.', '2026-12-31 13:04:54.566014-08'),
	(1, 1, 66, 'Can do better with regular reading and revision.', '2026-12-31 13:04:54.566082-08'),
	(1, 1, 67, 'Can do better with regular reading and revision.', '2026-12-31 13:04:54.566145-08'),
	(1, 1, 68, 'Excellent effort and a good attitude. Well done.', '2026-12-31 13:04:54.56621-08'),
	(1, 1, 69, 'Very attentive in class. Handwriting can improve.', '2026-12-31 13:04:54.566276-08'),
	(1, 1, 70, 'Bright child. Needs to finish homework on time.', '2026-12-31 13:04:54.566339-08'),
	(1, 1, 71, 'Needs more practice at home. Please meet the class teacher.', '2026-12-31 13:04:54.566405-08'),
	(1, 1, 72, 'Very attentive in class. Handwriting can improve.', '2026-12-31 13:04:54.566469-08'),
	(1, 1, 73, 'Bright child. Needs to finish homework on time.', '2026-12-31 13:04:54.566533-08'),
	(1, 1, 74, 'Works hard and takes part in class. Keep it up.', '2026-12-31 13:04:54.566702-08'),
	(1, 1, 75, 'Can do better with regular reading and revision.', '2026-12-31 13:04:54.56677-08'),
	(1, 1, 76, 'Very attentive in class. Handwriting can improve.', '2026-12-31 13:04:54.566844-08'),
	(1, 1, 77, 'Bright child. Needs to finish homework on time.', '2026-12-31 13:04:54.566911-08'),
	(1, 1, 78, 'Very attentive in class. Handwriting can improve.', '2026-12-31 13:04:54.566977-08'),
	(1, 1, 79, 'Bright child. Needs to finish homework on time.', '2026-12-31 13:04:54.567044-08'),
	(1, 1, 80, 'Very attentive in class. Handwriting can improve.', '2026-12-31 13:04:54.567108-08'),
	(1, 1, 81, 'Bright child. Needs to finish homework on time.', '2026-12-31 13:04:54.567174-08'),
	(1, 1, 82, 'Bright child. Needs to finish homework on time.', '2026-12-31 13:04:54.567403-08'),
	(1, 1, 83, 'Works hard and takes part in class. Keep it up.', '2026-12-31 13:04:54.567469-08'),
	(1, 1, 84, 'Very attentive in class. Handwriting can improve.', '2026-12-31 13:04:54.567534-08'),
	(1, 1, 85, 'Works hard and takes part in class. Keep it up.', '2026-12-31 13:04:54.567601-08'),
	(1, 1, 86, 'Works hard and takes part in class. Keep it up.', '2026-12-31 13:04:54.567673-08'),
	(1, 1, 87, 'Good progress this term. Should revise Maths more often.', '2026-12-31 13:04:54.567744-08'),
	(1, 1, 88, 'Excellent effort and a good attitude. Well done.', '2026-12-31 13:04:54.567813-08'),
	(1, 1, 89, 'Needs more practice at home. Please meet the class teacher.', '2026-12-31 13:04:54.567887-08'),
	(1, 1, 90, 'Needs more practice at home. Please meet the class teacher.', '2026-12-31 13:04:54.567959-08'),
	(3, 5, 105, 'Good progress this term. Should revise Maths more often.', '2026-12-31 13:04:54.569789-08'),
	(3, 5, 106, 'Excellent effort and a good attitude. Well done.', '2026-12-31 13:04:54.569881-08'),
	(3, 5, 107, 'Needs more practice at home. Please meet the class teacher.', '2026-12-31 13:04:54.569961-08'),
	(3, 5, 108, 'Good progress this term. Should revise Maths more often.', '2026-12-31 13:04:54.570036-08'),
	(3, 5, 109, 'Needs more practice at home. Please meet the class teacher.', '2026-12-31 13:04:54.57012-08'),
	(3, 5, 110, 'Works hard and takes part in class. Keep it up.', '2026-12-31 13:04:54.570197-08'),
	(3, 5, 111, 'Good progress this term. Should revise Maths more often.', '2026-12-31 13:04:54.570282-08'),
	(3, 5, 112, 'Bright child. Needs to finish homework on time.', '2026-12-31 13:04:54.570372-08'),
	(3, 5, 113, 'Can do better with regular reading and revision.', '2026-12-31 13:04:54.570443-08'),
	(3, 5, 114, 'Very attentive in class. Handwriting can improve.', '2026-12-31 13:04:54.57051-08'),
	(3, 5, 115, 'Bright child. Needs to finish homework on time.', '2026-12-31 13:04:54.570575-08');
INSERT INTO public.rc_remarks VALUES
	(3, 5, 116, 'Can do better with regular reading and revision.', '2026-12-31 13:04:54.57064-08'),
	(3, 5, 117, 'Excellent effort and a good attitude. Well done.', '2026-12-31 13:04:54.570831-08'),
	(3, 5, 118, 'Very attentive in class. Handwriting can improve.', '2026-12-31 13:04:54.570912-08'),
	(3, 5, 119, 'Works hard and takes part in class. Keep it up.', '2026-12-31 13:04:54.570976-08'),
	(3, 5, 120, 'Good progress this term. Should revise Maths more often.', '2026-12-31 13:04:54.571043-08'),
	(3, 5, 121, 'Excellent effort and a good attitude. Well done.', '2026-12-31 13:04:54.571128-08'),
	(3, 5, 122, 'Works hard and takes part in class. Keep it up.', '2026-12-31 13:04:54.571225-08'),
	(3, 5, 123, 'Good progress this term. Should revise Maths more often.', '2026-12-31 13:04:54.5713-08'),
	(3, 5, 124, 'Bright child. Needs to finish homework on time.', '2026-12-31 13:04:54.571373-08'),
	(3, 5, 125, 'Needs more practice at home. Please meet the class teacher.', '2026-12-31 13:04:54.571461-08'),
	(3, 5, 126, 'Works hard and takes part in class. Keep it up.', '2026-12-31 13:04:54.57153-08'),
	(3, 5, 127, 'Excellent effort and a good attitude. Well done.', '2026-12-31 13:04:54.571595-08'),
	(3, 5, 128, 'Can do better with regular reading and revision.', '2026-12-31 13:04:54.571659-08'),
	(3, 5, 129, 'Works hard and takes part in class. Keep it up.', '2026-12-31 13:04:54.571728-08'),
	(3, 5, 130, 'Excellent effort and a good attitude. Well done.', '2026-12-31 13:04:54.571799-08'),
	(3, 5, 131, 'Very attentive in class. Handwriting can improve.', '2026-12-31 13:04:54.571879-08'),
	(3, 5, 132, 'Excellent effort and a good attitude. Well done.', '2026-12-31 13:04:54.571943-08'),
	(3, 5, 133, 'Very attentive in class. Handwriting can improve.', '2026-12-31 13:04:54.572014-08'),
	(3, 5, 134, 'Can do better with regular reading and revision.', '2026-12-31 13:04:54.572077-08'),
	(3, 5, 135, 'Good progress this term. Should revise Maths more often.', '2026-12-31 13:04:54.572141-08'),
	(3, 5, 136, 'Bright child. Needs to finish homework on time.', '2026-12-31 13:04:54.572209-08'),
	(3, 5, 137, 'Can do better with regular reading and revision.', '2026-12-31 13:04:54.572276-08'),
	(3, 5, 138, 'Can do better with regular reading and revision.', '2026-12-31 13:04:54.572347-08'),
	(3, 5, 139, 'Needs more practice at home. Please meet the class teacher.', '2026-12-31 13:04:54.572416-08'),
	(3, 5, 140, 'Excellent effort and a good attitude. Well done.', '2026-12-31 13:04:54.572486-08'),
	(1, 1, 1, 'Needs more practice at home. Please meet the class teacher.', '2026-12-31 13:05:55.201728-08');


--
-- Data for Name: rc_scale; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.rc_scale VALUES
	(1, 1, 91.00, 'A1', 'Outstanding'),
	(2, 1, 81.00, 'A2', 'Excellent'),
	(3, 1, 71.00, 'B1', 'Very good'),
	(4, 1, 61.00, 'B2', 'Good'),
	(5, 1, 51.00, 'C1', 'Satisfactory'),
	(6, 1, 41.00, 'C2', 'Fair'),
	(7, 1, 33.00, 'D', 'Needs improvement'),
	(8, 1, 0.00, 'E', 'Needs serious improvement'),
	(9, 3, 91.00, 'A1', 'Outstanding'),
	(10, 3, 81.00, 'A2', 'Excellent'),
	(11, 3, 71.00, 'B1', 'Very good'),
	(12, 3, 61.00, 'B2', 'Good'),
	(13, 3, 51.00, 'C1', 'Satisfactory'),
	(14, 3, 41.00, 'C2', 'Fair'),
	(15, 3, 33.00, 'D', 'Needs improvement'),
	(16, 3, 0.00, 'E', 'Needs serious improvement');


--
-- Data for Name: rc_settings; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.rc_settings VALUES
	(1, 33),
	(3, 33);


--
-- Data for Name: receipt_months; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.receipt_months VALUES
	(1, 1, '2026-04-01'),
	(1, 1, '2026-05-01'),
	(1, 1, '2026-06-01'),
	(1, 1, '2026-07-01'),
	(1, 1, '2026-08-01'),
	(1, 1, '2026-09-01'),
	(1, 1, '2026-10-01'),
	(1, 1, '2026-11-01'),
	(1, 1, '2026-12-01'),
	(2, 2, '2026-04-01'),
	(2, 2, '2026-05-01'),
	(2, 2, '2026-06-01'),
	(2, 2, '2026-07-01'),
	(2, 2, '2026-08-01'),
	(2, 2, '2026-09-01'),
	(2, 2, '2026-10-01'),
	(3, 3, '2026-04-01'),
	(3, 3, '2026-05-01'),
	(3, 3, '2026-06-01'),
	(3, 3, '2026-07-01'),
	(3, 3, '2026-08-01'),
	(3, 3, '2026-09-01'),
	(3, 3, '2026-10-01'),
	(3, 3, '2026-11-01'),
	(3, 3, '2026-12-01'),
	(4, 4, '2026-04-01'),
	(4, 4, '2026-05-01'),
	(4, 4, '2026-06-01'),
	(4, 4, '2026-07-01'),
	(4, 4, '2026-08-01'),
	(4, 4, '2026-09-01'),
	(4, 4, '2026-10-01'),
	(4, 4, '2026-11-01'),
	(5, 5, '2026-04-01'),
	(5, 5, '2026-05-01'),
	(5, 5, '2026-06-01'),
	(5, 5, '2026-07-01'),
	(5, 5, '2026-08-01'),
	(5, 5, '2026-09-01'),
	(5, 5, '2026-10-01'),
	(5, 5, '2026-11-01'),
	(5, 5, '2026-12-01'),
	(6, 6, '2026-04-01'),
	(6, 6, '2026-05-01'),
	(6, 6, '2026-06-01'),
	(6, 6, '2026-07-01'),
	(6, 6, '2026-08-01'),
	(6, 6, '2026-09-01'),
	(6, 6, '2026-10-01'),
	(6, 6, '2026-11-01');
INSERT INTO public.receipt_months VALUES
	(6, 6, '2026-12-01'),
	(7, 7, '2026-04-01'),
	(7, 7, '2026-05-01'),
	(7, 7, '2026-06-01'),
	(7, 7, '2026-07-01'),
	(7, 7, '2026-08-01'),
	(7, 7, '2026-09-01'),
	(7, 7, '2026-10-01'),
	(7, 7, '2026-11-01'),
	(8, 8, '2026-04-01'),
	(8, 8, '2026-05-01'),
	(8, 8, '2026-06-01'),
	(8, 8, '2026-07-01'),
	(8, 8, '2026-08-01'),
	(8, 8, '2026-09-01'),
	(8, 8, '2026-10-01'),
	(8, 8, '2026-11-01'),
	(8, 8, '2026-12-01'),
	(9, 9, '2026-04-01'),
	(9, 9, '2026-05-01'),
	(9, 9, '2026-06-01'),
	(9, 9, '2026-07-01'),
	(9, 9, '2026-08-01'),
	(9, 9, '2026-09-01'),
	(9, 9, '2026-10-01'),
	(10, 10, '2026-04-01'),
	(10, 10, '2026-05-01'),
	(10, 10, '2026-06-01'),
	(10, 10, '2026-07-01'),
	(10, 10, '2026-08-01'),
	(10, 10, '2026-09-01'),
	(10, 10, '2026-10-01'),
	(10, 10, '2026-11-01'),
	(10, 10, '2026-12-01'),
	(11, 11, '2026-04-01'),
	(11, 11, '2026-05-01'),
	(11, 11, '2026-06-01'),
	(11, 11, '2026-07-01'),
	(11, 11, '2026-08-01'),
	(12, 12, '2026-04-01'),
	(12, 12, '2026-05-01'),
	(12, 12, '2026-06-01'),
	(12, 12, '2026-07-01'),
	(12, 12, '2026-08-01'),
	(12, 12, '2026-09-01'),
	(12, 12, '2026-10-01'),
	(12, 12, '2026-11-01'),
	(12, 12, '2026-12-01'),
	(13, 13, '2026-04-01'),
	(13, 13, '2026-05-01');
INSERT INTO public.receipt_months VALUES
	(13, 13, '2026-06-01'),
	(13, 13, '2026-07-01'),
	(13, 13, '2026-08-01'),
	(13, 13, '2026-09-01'),
	(13, 13, '2026-10-01'),
	(13, 13, '2026-11-01'),
	(13, 13, '2026-12-01'),
	(14, 14, '2026-04-01'),
	(14, 14, '2026-05-01'),
	(14, 14, '2026-06-01'),
	(14, 14, '2026-07-01'),
	(14, 14, '2026-08-01'),
	(14, 14, '2026-09-01'),
	(14, 14, '2026-10-01'),
	(14, 14, '2026-11-01'),
	(15, 15, '2026-04-01'),
	(15, 15, '2026-05-01'),
	(15, 15, '2026-06-01'),
	(15, 15, '2026-07-01'),
	(15, 15, '2026-08-01'),
	(15, 15, '2026-09-01'),
	(15, 15, '2026-10-01'),
	(15, 15, '2026-11-01'),
	(16, 16, '2026-04-01'),
	(16, 16, '2026-05-01'),
	(16, 16, '2026-06-01'),
	(16, 16, '2026-07-01'),
	(16, 16, '2026-08-01'),
	(17, 17, '2026-04-01'),
	(17, 17, '2026-05-01'),
	(17, 17, '2026-06-01'),
	(17, 17, '2026-07-01'),
	(17, 17, '2026-08-01'),
	(17, 17, '2026-09-01'),
	(17, 17, '2026-10-01'),
	(17, 17, '2026-11-01'),
	(18, 18, '2026-04-01'),
	(18, 18, '2026-05-01'),
	(18, 18, '2026-06-01'),
	(18, 18, '2026-07-01'),
	(18, 18, '2026-08-01'),
	(18, 18, '2026-09-01'),
	(18, 18, '2026-10-01'),
	(18, 18, '2026-11-01'),
	(18, 18, '2026-12-01'),
	(19, 19, '2026-04-01'),
	(19, 19, '2026-05-01'),
	(19, 19, '2026-06-01'),
	(19, 19, '2026-07-01'),
	(19, 19, '2026-08-01');
INSERT INTO public.receipt_months VALUES
	(19, 19, '2026-09-01'),
	(20, 20, '2026-04-01'),
	(20, 20, '2026-05-01'),
	(20, 20, '2026-06-01'),
	(20, 20, '2026-07-01'),
	(20, 20, '2026-08-01'),
	(20, 20, '2026-09-01'),
	(20, 20, '2026-10-01'),
	(20, 20, '2026-11-01'),
	(21, 21, '2026-04-01'),
	(21, 21, '2026-05-01'),
	(21, 21, '2026-06-01'),
	(21, 21, '2026-07-01'),
	(21, 21, '2026-08-01'),
	(21, 21, '2026-09-01'),
	(21, 21, '2026-10-01'),
	(21, 21, '2026-11-01'),
	(21, 21, '2026-12-01'),
	(22, 22, '2026-04-01'),
	(22, 22, '2026-05-01'),
	(22, 22, '2026-06-01'),
	(22, 22, '2026-07-01'),
	(22, 22, '2026-08-01'),
	(22, 22, '2026-09-01'),
	(22, 22, '2026-10-01'),
	(22, 22, '2026-11-01'),
	(22, 22, '2026-12-01'),
	(23, 23, '2026-04-01'),
	(23, 23, '2026-05-01'),
	(23, 23, '2026-06-01'),
	(23, 23, '2026-07-01'),
	(23, 23, '2026-08-01'),
	(23, 23, '2026-09-01'),
	(23, 23, '2026-10-01'),
	(23, 23, '2026-11-01'),
	(24, 24, '2026-04-01'),
	(24, 24, '2026-05-01'),
	(24, 24, '2026-06-01'),
	(24, 24, '2026-07-01'),
	(24, 24, '2026-08-01'),
	(24, 24, '2026-09-01'),
	(24, 24, '2026-10-01'),
	(24, 24, '2026-11-01'),
	(24, 24, '2026-12-01'),
	(25, 25, '2026-04-01'),
	(25, 25, '2026-05-01'),
	(25, 25, '2026-06-01'),
	(25, 25, '2026-07-01'),
	(25, 25, '2026-08-01'),
	(26, 26, '2026-04-01');
INSERT INTO public.receipt_months VALUES
	(26, 26, '2026-05-01'),
	(26, 26, '2026-06-01'),
	(26, 26, '2026-07-01'),
	(26, 26, '2026-08-01'),
	(26, 26, '2026-09-01'),
	(27, 27, '2026-04-01'),
	(27, 27, '2026-05-01'),
	(27, 27, '2026-06-01'),
	(27, 27, '2026-07-01'),
	(27, 27, '2026-08-01'),
	(27, 27, '2026-09-01'),
	(27, 27, '2026-10-01'),
	(27, 27, '2026-11-01'),
	(28, 28, '2026-04-01'),
	(28, 28, '2026-05-01'),
	(28, 28, '2026-06-01'),
	(28, 28, '2026-07-01'),
	(28, 28, '2026-08-01'),
	(28, 28, '2026-09-01'),
	(28, 28, '2026-10-01'),
	(28, 28, '2026-11-01'),
	(29, 29, '2026-04-01'),
	(29, 29, '2026-05-01'),
	(29, 29, '2026-06-01'),
	(29, 29, '2026-07-01'),
	(29, 29, '2026-08-01'),
	(29, 29, '2026-09-01'),
	(29, 29, '2026-10-01'),
	(29, 29, '2026-11-01'),
	(29, 29, '2026-12-01'),
	(30, 30, '2026-04-01'),
	(30, 30, '2026-05-01'),
	(30, 30, '2026-06-01'),
	(30, 30, '2026-07-01'),
	(30, 30, '2026-08-01'),
	(30, 30, '2026-09-01'),
	(30, 30, '2026-10-01'),
	(30, 30, '2026-11-01'),
	(31, 31, '2026-04-01'),
	(31, 31, '2026-05-01'),
	(31, 31, '2026-06-01'),
	(31, 31, '2026-07-01'),
	(31, 31, '2026-08-01'),
	(31, 31, '2026-09-01'),
	(31, 31, '2026-10-01'),
	(31, 31, '2026-11-01'),
	(31, 31, '2026-12-01'),
	(32, 32, '2026-04-01'),
	(32, 32, '2026-05-01'),
	(32, 32, '2026-06-01');
INSERT INTO public.receipt_months VALUES
	(32, 32, '2026-07-01'),
	(32, 32, '2026-08-01'),
	(32, 32, '2026-09-01'),
	(32, 32, '2026-10-01'),
	(32, 32, '2026-11-01'),
	(32, 32, '2026-12-01'),
	(33, 33, '2026-04-01'),
	(33, 33, '2026-05-01'),
	(33, 33, '2026-06-01'),
	(33, 33, '2026-07-01'),
	(33, 33, '2026-08-01'),
	(33, 33, '2026-09-01'),
	(33, 33, '2026-10-01'),
	(34, 34, '2026-04-01'),
	(34, 34, '2026-05-01'),
	(34, 34, '2026-06-01'),
	(34, 34, '2026-07-01'),
	(34, 34, '2026-08-01'),
	(34, 34, '2026-09-01'),
	(34, 34, '2026-10-01'),
	(34, 34, '2026-11-01'),
	(35, 35, '2026-04-01'),
	(35, 35, '2026-05-01'),
	(35, 35, '2026-06-01'),
	(35, 35, '2026-07-01'),
	(35, 35, '2026-08-01'),
	(35, 35, '2026-09-01'),
	(35, 35, '2026-10-01'),
	(35, 35, '2026-11-01'),
	(36, 36, '2026-04-01'),
	(36, 36, '2026-05-01'),
	(36, 36, '2026-06-01'),
	(36, 36, '2026-07-01'),
	(36, 36, '2026-08-01'),
	(36, 36, '2026-09-01'),
	(36, 36, '2026-10-01'),
	(36, 36, '2026-11-01'),
	(37, 37, '2026-04-01'),
	(37, 37, '2026-05-01'),
	(37, 37, '2026-06-01'),
	(37, 37, '2026-07-01'),
	(37, 37, '2026-08-01'),
	(37, 37, '2026-09-01'),
	(37, 37, '2026-10-01'),
	(37, 37, '2026-11-01'),
	(38, 38, '2026-04-01'),
	(38, 38, '2026-05-01'),
	(38, 38, '2026-06-01'),
	(38, 38, '2026-07-01'),
	(38, 38, '2026-08-01');
INSERT INTO public.receipt_months VALUES
	(38, 38, '2026-09-01'),
	(38, 38, '2026-10-01'),
	(38, 38, '2026-11-01'),
	(38, 38, '2026-12-01'),
	(39, 39, '2026-04-01'),
	(39, 39, '2026-05-01'),
	(39, 39, '2026-06-01'),
	(39, 39, '2026-07-01'),
	(39, 39, '2026-08-01'),
	(39, 39, '2026-09-01'),
	(39, 39, '2026-10-01'),
	(39, 39, '2026-11-01'),
	(39, 39, '2026-12-01'),
	(40, 40, '2026-04-01'),
	(40, 40, '2026-05-01'),
	(40, 40, '2026-06-01'),
	(40, 40, '2026-07-01'),
	(40, 40, '2026-08-01'),
	(40, 40, '2026-09-01'),
	(40, 40, '2026-10-01'),
	(41, 41, '2026-04-01'),
	(41, 41, '2026-05-01'),
	(41, 41, '2026-06-01'),
	(41, 41, '2026-07-01'),
	(41, 41, '2026-08-01'),
	(41, 41, '2026-09-01'),
	(41, 41, '2026-10-01'),
	(41, 41, '2026-11-01'),
	(42, 42, '2026-04-01'),
	(42, 42, '2026-05-01'),
	(42, 42, '2026-06-01'),
	(42, 42, '2026-07-01'),
	(42, 42, '2026-08-01'),
	(42, 42, '2026-09-01'),
	(42, 42, '2026-10-01'),
	(42, 42, '2026-11-01'),
	(43, 43, '2026-04-01'),
	(43, 43, '2026-05-01'),
	(43, 43, '2026-06-01'),
	(43, 43, '2026-07-01'),
	(43, 43, '2026-08-01'),
	(43, 43, '2026-09-01'),
	(44, 44, '2026-04-01'),
	(44, 44, '2026-05-01'),
	(44, 44, '2026-06-01'),
	(44, 44, '2026-07-01'),
	(44, 44, '2026-08-01'),
	(44, 44, '2026-09-01'),
	(44, 44, '2026-10-01'),
	(44, 44, '2026-11-01');
INSERT INTO public.receipt_months VALUES
	(44, 44, '2026-12-01'),
	(45, 45, '2026-04-01'),
	(45, 45, '2026-05-01'),
	(45, 45, '2026-06-01'),
	(45, 45, '2026-07-01'),
	(45, 45, '2026-08-01'),
	(46, 46, '2026-04-01'),
	(46, 46, '2026-05-01'),
	(46, 46, '2026-06-01'),
	(46, 46, '2026-07-01'),
	(46, 46, '2026-08-01'),
	(46, 46, '2026-09-01'),
	(47, 47, '2026-04-01'),
	(47, 47, '2026-05-01'),
	(47, 47, '2026-06-01'),
	(47, 47, '2026-07-01'),
	(47, 47, '2026-08-01'),
	(47, 47, '2026-09-01'),
	(47, 47, '2026-10-01'),
	(47, 47, '2026-11-01'),
	(47, 47, '2026-12-01'),
	(48, 48, '2026-04-01'),
	(48, 48, '2026-05-01'),
	(48, 48, '2026-06-01'),
	(48, 48, '2026-07-01'),
	(48, 48, '2026-08-01'),
	(48, 48, '2026-09-01'),
	(48, 48, '2026-10-01'),
	(48, 48, '2026-11-01'),
	(48, 48, '2026-12-01'),
	(49, 49, '2026-04-01'),
	(49, 49, '2026-05-01'),
	(49, 49, '2026-06-01'),
	(49, 49, '2026-07-01'),
	(49, 49, '2026-08-01'),
	(49, 49, '2026-09-01'),
	(49, 49, '2026-10-01'),
	(49, 49, '2026-11-01'),
	(50, 50, '2026-04-01'),
	(50, 50, '2026-05-01'),
	(50, 50, '2026-06-01'),
	(50, 50, '2026-07-01'),
	(50, 50, '2026-08-01'),
	(50, 50, '2026-09-01'),
	(50, 50, '2026-10-01'),
	(50, 50, '2026-11-01'),
	(50, 50, '2026-12-01'),
	(51, 51, '2026-04-01'),
	(51, 51, '2026-05-01'),
	(51, 51, '2026-06-01');
INSERT INTO public.receipt_months VALUES
	(51, 51, '2026-07-01'),
	(51, 51, '2026-08-01'),
	(51, 51, '2026-09-01'),
	(51, 51, '2026-10-01'),
	(51, 51, '2026-11-01'),
	(51, 51, '2026-12-01'),
	(52, 52, '2026-04-01'),
	(52, 52, '2026-05-01'),
	(52, 52, '2026-06-01'),
	(52, 52, '2026-07-01'),
	(52, 52, '2026-08-01'),
	(53, 53, '2026-04-01'),
	(53, 53, '2026-05-01'),
	(53, 53, '2026-06-01'),
	(53, 53, '2026-07-01'),
	(53, 53, '2026-08-01'),
	(53, 53, '2026-09-01'),
	(53, 53, '2026-10-01'),
	(53, 53, '2026-11-01'),
	(54, 54, '2026-04-01'),
	(54, 54, '2026-05-01'),
	(54, 54, '2026-06-01'),
	(54, 54, '2026-07-01'),
	(54, 54, '2026-08-01'),
	(54, 54, '2026-09-01'),
	(54, 54, '2026-10-01'),
	(54, 54, '2026-11-01'),
	(55, 55, '2026-04-01'),
	(55, 55, '2026-05-01'),
	(55, 55, '2026-06-01'),
	(55, 55, '2026-07-01'),
	(55, 55, '2026-08-01'),
	(55, 55, '2026-09-01'),
	(55, 55, '2026-10-01'),
	(55, 55, '2026-11-01'),
	(55, 55, '2026-12-01'),
	(56, 56, '2026-04-01'),
	(56, 56, '2026-05-01'),
	(56, 56, '2026-06-01'),
	(56, 56, '2026-07-01'),
	(56, 56, '2026-08-01'),
	(56, 56, '2026-09-01'),
	(56, 56, '2026-10-01'),
	(56, 56, '2026-11-01'),
	(56, 56, '2026-12-01'),
	(57, 57, '2026-04-01'),
	(57, 57, '2026-05-01'),
	(57, 57, '2026-06-01'),
	(57, 57, '2026-07-01'),
	(57, 57, '2026-08-01');
INSERT INTO public.receipt_months VALUES
	(57, 57, '2026-09-01'),
	(57, 57, '2026-10-01'),
	(57, 57, '2026-11-01'),
	(57, 57, '2026-12-01'),
	(58, 58, '2026-04-01'),
	(58, 58, '2026-05-01'),
	(58, 58, '2026-06-01'),
	(58, 58, '2026-07-01'),
	(58, 58, '2026-08-01'),
	(58, 58, '2026-09-01'),
	(58, 58, '2026-10-01'),
	(58, 58, '2026-11-01'),
	(58, 58, '2026-12-01'),
	(59, 59, '2026-04-01'),
	(59, 59, '2026-05-01'),
	(59, 59, '2026-06-01'),
	(59, 59, '2026-07-01'),
	(59, 59, '2026-08-01'),
	(59, 59, '2026-09-01'),
	(59, 59, '2026-10-01'),
	(59, 59, '2026-11-01'),
	(59, 59, '2026-12-01'),
	(60, 60, '2026-04-01'),
	(60, 60, '2026-05-01'),
	(60, 60, '2026-06-01'),
	(60, 60, '2026-07-01'),
	(60, 60, '2026-08-01'),
	(60, 60, '2026-09-01'),
	(60, 60, '2026-10-01'),
	(60, 60, '2026-11-01'),
	(60, 60, '2026-12-01'),
	(61, 61, '2026-04-01'),
	(61, 61, '2026-05-01'),
	(61, 61, '2026-06-01'),
	(61, 61, '2026-07-01'),
	(61, 61, '2026-08-01'),
	(61, 61, '2026-09-01'),
	(61, 61, '2026-10-01'),
	(61, 61, '2026-11-01'),
	(61, 61, '2026-12-01'),
	(62, 62, '2026-04-01'),
	(62, 62, '2026-05-01'),
	(62, 62, '2026-06-01'),
	(62, 62, '2026-07-01'),
	(62, 62, '2026-08-01'),
	(62, 62, '2026-09-01'),
	(62, 62, '2026-10-01'),
	(62, 62, '2026-11-01'),
	(62, 62, '2026-12-01'),
	(63, 63, '2026-04-01');
INSERT INTO public.receipt_months VALUES
	(63, 63, '2026-05-01'),
	(63, 63, '2026-06-01'),
	(63, 63, '2026-07-01'),
	(63, 63, '2026-08-01'),
	(63, 63, '2026-09-01'),
	(63, 63, '2026-10-01'),
	(63, 63, '2026-11-01'),
	(64, 64, '2026-04-01'),
	(64, 64, '2026-05-01'),
	(64, 64, '2026-06-01'),
	(64, 64, '2026-07-01'),
	(64, 64, '2026-08-01'),
	(64, 64, '2026-09-01'),
	(64, 64, '2026-10-01'),
	(64, 64, '2026-11-01'),
	(65, 65, '2026-04-01'),
	(65, 65, '2026-05-01'),
	(65, 65, '2026-06-01'),
	(65, 65, '2026-07-01'),
	(65, 65, '2026-08-01'),
	(65, 65, '2026-09-01'),
	(65, 65, '2026-10-01'),
	(65, 65, '2026-11-01'),
	(66, 66, '2026-04-01'),
	(66, 66, '2026-05-01'),
	(66, 66, '2026-06-01'),
	(66, 66, '2026-07-01'),
	(66, 66, '2026-08-01'),
	(66, 66, '2026-09-01'),
	(66, 66, '2026-10-01'),
	(66, 66, '2026-11-01'),
	(66, 66, '2026-12-01'),
	(67, 67, '2026-04-01'),
	(67, 67, '2026-05-01'),
	(67, 67, '2026-06-01'),
	(67, 67, '2026-07-01'),
	(67, 67, '2026-08-01'),
	(67, 67, '2026-09-01'),
	(67, 67, '2026-10-01'),
	(68, 68, '2026-04-01'),
	(68, 68, '2026-05-01'),
	(68, 68, '2026-06-01'),
	(68, 68, '2026-07-01'),
	(68, 68, '2026-08-01'),
	(68, 68, '2026-09-01'),
	(68, 68, '2026-10-01'),
	(68, 68, '2026-11-01'),
	(68, 68, '2026-12-01'),
	(69, 69, '2026-04-01'),
	(69, 69, '2026-05-01');
INSERT INTO public.receipt_months VALUES
	(69, 69, '2026-06-01'),
	(69, 69, '2026-07-01'),
	(69, 69, '2026-08-01'),
	(69, 69, '2026-09-01'),
	(69, 69, '2026-10-01'),
	(69, 69, '2026-11-01'),
	(70, 70, '2026-04-01'),
	(70, 70, '2026-05-01'),
	(70, 70, '2026-06-01'),
	(70, 70, '2026-07-01'),
	(70, 70, '2026-08-01'),
	(70, 70, '2026-09-01'),
	(70, 70, '2026-10-01'),
	(70, 70, '2026-11-01'),
	(71, 71, '2026-04-01'),
	(71, 71, '2026-05-01'),
	(71, 71, '2026-06-01'),
	(71, 71, '2026-07-01'),
	(71, 71, '2026-08-01'),
	(72, 72, '2026-04-01'),
	(72, 72, '2026-05-01'),
	(72, 72, '2026-06-01'),
	(72, 72, '2026-07-01'),
	(72, 72, '2026-08-01'),
	(72, 72, '2026-09-01'),
	(72, 72, '2026-10-01'),
	(72, 72, '2026-11-01'),
	(72, 72, '2026-12-01'),
	(73, 73, '2026-04-01'),
	(73, 73, '2026-05-01'),
	(73, 73, '2026-06-01'),
	(73, 73, '2026-07-01'),
	(73, 73, '2026-08-01'),
	(73, 73, '2026-09-01'),
	(73, 73, '2026-10-01'),
	(73, 73, '2026-11-01'),
	(74, 74, '2026-04-01'),
	(74, 74, '2026-05-01'),
	(74, 74, '2026-06-01'),
	(74, 74, '2026-07-01'),
	(74, 74, '2026-08-01'),
	(74, 74, '2026-09-01'),
	(74, 74, '2026-10-01'),
	(74, 74, '2026-11-01'),
	(74, 74, '2026-12-01'),
	(75, 75, '2026-04-01'),
	(75, 75, '2026-05-01'),
	(75, 75, '2026-06-01'),
	(75, 75, '2026-07-01'),
	(75, 75, '2026-08-01');
INSERT INTO public.receipt_months VALUES
	(75, 75, '2026-09-01'),
	(75, 75, '2026-10-01'),
	(75, 75, '2026-11-01'),
	(75, 75, '2026-12-01'),
	(76, 76, '2026-04-01'),
	(76, 76, '2026-05-01'),
	(76, 76, '2026-06-01'),
	(76, 76, '2026-07-01'),
	(76, 76, '2026-08-01'),
	(76, 76, '2026-09-01'),
	(76, 76, '2026-10-01'),
	(76, 76, '2026-11-01'),
	(77, 77, '2026-04-01'),
	(77, 77, '2026-05-01'),
	(77, 77, '2026-06-01'),
	(77, 77, '2026-07-01'),
	(77, 77, '2026-08-01'),
	(77, 77, '2026-09-01'),
	(77, 77, '2026-10-01'),
	(77, 77, '2026-11-01'),
	(77, 77, '2026-12-01'),
	(78, 78, '2026-04-01'),
	(78, 78, '2026-05-01'),
	(78, 78, '2026-06-01'),
	(78, 78, '2026-07-01'),
	(78, 78, '2026-08-01'),
	(78, 78, '2026-09-01'),
	(78, 78, '2026-10-01'),
	(78, 78, '2026-11-01'),
	(78, 78, '2026-12-01'),
	(79, 79, '2026-04-01'),
	(79, 79, '2026-05-01'),
	(79, 79, '2026-06-01'),
	(79, 79, '2026-07-01'),
	(79, 79, '2026-08-01'),
	(79, 79, '2026-09-01'),
	(79, 79, '2026-10-01'),
	(79, 79, '2026-11-01'),
	(80, 80, '2026-04-01'),
	(80, 80, '2026-05-01'),
	(80, 80, '2026-06-01'),
	(80, 80, '2026-07-01'),
	(80, 80, '2026-08-01'),
	(80, 80, '2026-09-01'),
	(81, 81, '2026-04-01'),
	(81, 81, '2026-05-01'),
	(81, 81, '2026-06-01'),
	(81, 81, '2026-07-01'),
	(81, 81, '2026-08-01'),
	(81, 81, '2026-09-01');
INSERT INTO public.receipt_months VALUES
	(81, 81, '2026-10-01'),
	(81, 81, '2026-11-01'),
	(82, 82, '2026-04-01'),
	(82, 82, '2026-05-01'),
	(82, 82, '2026-06-01'),
	(82, 82, '2026-07-01'),
	(82, 82, '2026-08-01'),
	(82, 82, '2026-09-01'),
	(82, 82, '2026-10-01'),
	(82, 82, '2026-11-01'),
	(82, 82, '2026-12-01'),
	(83, 83, '2026-04-01'),
	(83, 83, '2026-05-01'),
	(83, 83, '2026-06-01'),
	(83, 83, '2026-07-01'),
	(83, 83, '2026-08-01'),
	(83, 83, '2026-09-01'),
	(83, 83, '2026-10-01'),
	(83, 83, '2026-11-01'),
	(83, 83, '2026-12-01'),
	(84, 84, '2026-04-01'),
	(84, 84, '2026-05-01'),
	(84, 84, '2026-06-01'),
	(84, 84, '2026-07-01'),
	(84, 84, '2026-08-01'),
	(85, 85, '2026-04-01'),
	(85, 85, '2026-05-01'),
	(85, 85, '2026-06-01'),
	(85, 85, '2026-07-01'),
	(85, 85, '2026-08-01'),
	(85, 85, '2026-09-01'),
	(85, 85, '2026-10-01'),
	(85, 85, '2026-11-01'),
	(85, 85, '2026-12-01'),
	(86, 86, '2026-04-01'),
	(86, 86, '2026-05-01'),
	(86, 86, '2026-06-01'),
	(86, 86, '2026-07-01'),
	(86, 86, '2026-08-01'),
	(86, 86, '2026-09-01'),
	(86, 86, '2026-10-01'),
	(86, 86, '2026-11-01'),
	(86, 86, '2026-12-01'),
	(87, 87, '2026-04-01'),
	(87, 87, '2026-05-01'),
	(87, 87, '2026-06-01'),
	(87, 87, '2026-07-01'),
	(87, 87, '2026-08-01'),
	(87, 87, '2026-09-01'),
	(87, 87, '2026-10-01');
INSERT INTO public.receipt_months VALUES
	(87, 87, '2026-11-01'),
	(88, 88, '2026-04-01'),
	(88, 88, '2026-05-01'),
	(88, 88, '2026-06-01'),
	(88, 88, '2026-07-01'),
	(88, 88, '2026-08-01'),
	(88, 88, '2026-09-01'),
	(88, 88, '2026-10-01'),
	(88, 88, '2026-11-01'),
	(88, 88, '2026-12-01'),
	(89, 89, '2026-04-01'),
	(89, 89, '2026-05-01'),
	(89, 89, '2026-06-01'),
	(89, 89, '2026-07-01'),
	(89, 89, '2026-08-01'),
	(89, 89, '2026-09-01'),
	(89, 89, '2026-10-01'),
	(89, 89, '2026-11-01'),
	(90, 90, '2026-04-01'),
	(90, 90, '2026-05-01'),
	(90, 90, '2026-06-01'),
	(90, 90, '2026-07-01'),
	(90, 90, '2026-08-01'),
	(90, 90, '2026-09-01'),
	(90, 90, '2026-10-01'),
	(90, 90, '2026-11-01'),
	(91, 52, '2026-09-01'),
	(91, 52, '2026-10-01'),
	(91, 52, '2026-11-01'),
	(91, 52, '2026-12-01'),
	(92, 71, '2026-09-01'),
	(92, 71, '2026-10-01'),
	(92, 71, '2026-11-01'),
	(92, 71, '2026-12-01'),
	(93, 11, '2026-09-01'),
	(93, 11, '2026-10-01'),
	(93, 11, '2026-11-01'),
	(93, 11, '2026-12-01'),
	(94, 16, '2026-09-01'),
	(94, 16, '2026-10-01'),
	(94, 16, '2026-11-01'),
	(94, 16, '2026-12-01'),
	(95, 84, '2026-09-01'),
	(95, 84, '2026-10-01'),
	(95, 84, '2026-11-01'),
	(95, 84, '2026-12-01'),
	(96, 25, '2026-09-01'),
	(96, 25, '2026-10-01'),
	(96, 25, '2026-11-01'),
	(96, 25, '2026-12-01');
INSERT INTO public.receipt_months VALUES
	(97, 45, '2026-09-01'),
	(97, 45, '2026-10-01'),
	(97, 45, '2026-11-01'),
	(97, 45, '2026-12-01'),
	(98, 80, '2026-10-01'),
	(98, 80, '2026-11-01'),
	(98, 80, '2026-12-01'),
	(99, 26, '2026-10-01'),
	(99, 26, '2026-11-01'),
	(99, 26, '2026-12-01'),
	(100, 19, '2026-10-01'),
	(100, 19, '2026-11-01'),
	(100, 19, '2026-12-01'),
	(101, 46, '2026-10-01'),
	(101, 46, '2026-11-01'),
	(101, 46, '2026-12-01'),
	(102, 105, '2026-06-01'),
	(102, 105, '2026-07-01'),
	(103, 107, '2026-06-01'),
	(103, 107, '2026-07-01'),
	(104, 109, '2026-06-01'),
	(104, 109, '2026-07-01'),
	(105, 110, '2026-06-01'),
	(105, 110, '2026-07-01'),
	(106, 111, '2026-06-01'),
	(106, 111, '2026-07-01'),
	(107, 112, '2026-06-01'),
	(107, 112, '2026-07-01'),
	(108, 113, '2026-06-01'),
	(108, 113, '2026-07-01'),
	(109, 114, '2026-06-01'),
	(109, 114, '2026-07-01'),
	(110, 115, '2026-06-01'),
	(110, 115, '2026-07-01'),
	(111, 117, '2026-06-01'),
	(111, 117, '2026-07-01'),
	(112, 118, '2026-06-01'),
	(112, 118, '2026-07-01'),
	(113, 119, '2026-06-01'),
	(113, 119, '2026-07-01'),
	(114, 120, '2026-06-01'),
	(114, 120, '2026-07-01'),
	(115, 121, '2026-06-01'),
	(115, 121, '2026-07-01'),
	(116, 122, '2026-06-01'),
	(116, 122, '2026-07-01'),
	(117, 123, '2026-06-01'),
	(117, 123, '2026-07-01'),
	(118, 124, '2026-06-01'),
	(118, 124, '2026-07-01');
INSERT INTO public.receipt_months VALUES
	(119, 125, '2026-06-01'),
	(119, 125, '2026-07-01'),
	(120, 127, '2026-06-01'),
	(120, 127, '2026-07-01'),
	(121, 128, '2026-06-01'),
	(121, 128, '2026-07-01'),
	(122, 134, '2026-06-01'),
	(122, 134, '2026-07-01'),
	(123, 138, '2026-06-01'),
	(123, 138, '2026-07-01'),
	(124, 139, '2026-06-01'),
	(124, 139, '2026-07-01'),
	(125, 43, '2026-10-01'),
	(125, 43, '2026-11-01'),
	(125, 43, '2026-12-01'),
	(126, 40, '2026-11-01'),
	(126, 40, '2026-12-01'),
	(127, 33, '2026-11-01'),
	(127, 33, '2026-12-01'),
	(128, 67, '2026-11-01'),
	(128, 67, '2026-12-01'),
	(129, 2, '2026-11-01'),
	(130, 9, '2026-11-01'),
	(130, 9, '2026-12-01'),
	(131, 2, '2026-12-01');


--
-- Data for Name: receipts; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.receipts VALUES
	(1, 1, 'R1001', 1, 8550, 'Cash', '2026-12-23'),
	(2, 1, 'R1002', 2, 8550, 'Cash', '2026-12-16'),
	(3, 1, 'R1003', 3, 8550, 'Cash', '2026-12-09'),
	(4, 1, 'R1004', 4, 7600, 'Cash', '2026-12-02'),
	(5, 1, 'R1005', 5, 8550, 'Cash', '2026-11-25'),
	(6, 1, 'R1006', 6, 8550, 'Cash', '2026-11-18'),
	(7, 1, 'R1007', 7, 7600, 'Cash', '2026-11-11'),
	(8, 1, 'R1008', 8, 8550, 'Cash', '2026-11-04'),
	(9, 1, 'R1009', 9, 6650, 'Cash', '2026-10-28'),
	(10, 1, 'R1010', 10, 9450, 'Cash', '2026-10-21'),
	(11, 1, 'R1011', 11, 5250, 'Cash', '2026-10-14'),
	(12, 1, 'R1012', 12, 9450, 'Cash', '2026-10-07'),
	(13, 1, 'R1013', 13, 9450, 'Cash', '2026-12-29'),
	(14, 1, 'R1014', 14, 8400, 'Cash', '2026-12-22'),
	(15, 1, 'R1015', 15, 8400, 'Cash', '2026-12-15'),
	(16, 1, 'R1016', 16, 5250, 'Cash', '2026-12-08'),
	(17, 1, 'R1017', 17, 8400, 'Cash', '2026-12-01'),
	(18, 1, 'R1018', 18, 9450, 'Cash', '2026-11-24'),
	(19, 1, 'R1019', 19, 6300, 'Cash', '2026-11-17'),
	(20, 1, 'R1020', 20, 9200, 'Cash', '2026-11-10'),
	(21, 1, 'R1021', 21, 10350, 'Cash', '2026-11-03'),
	(22, 1, 'R1022', 22, 10350, 'Cash', '2026-10-27'),
	(23, 1, 'R1023', 23, 9200, 'Cash', '2026-10-20'),
	(24, 1, 'R1024', 24, 10350, 'Cash', '2026-10-13'),
	(25, 1, 'R1025', 25, 5750, 'Cash', '2026-10-06'),
	(26, 1, 'R1026', 26, 6900, 'Cash', '2026-12-28'),
	(27, 1, 'R1027', 27, 9200, 'Cash', '2026-12-21'),
	(28, 1, 'R1028', 28, 9200, 'Cash', '2026-12-14'),
	(29, 1, 'R1029', 29, 10350, 'Cash', '2026-12-07'),
	(30, 1, 'R1030', 30, 9200, 'Cash', '2026-11-30'),
	(31, 1, 'R1031', 31, 12150, 'Cash', '2026-11-23'),
	(32, 1, 'R1032', 32, 12150, 'Cash', '2026-11-16'),
	(33, 1, 'R1033', 33, 9450, 'Cash', '2026-11-09'),
	(34, 1, 'R1034', 34, 10800, 'Cash', '2026-11-02'),
	(35, 1, 'R1035', 35, 10800, 'Cash', '2026-10-26'),
	(36, 1, 'R1036', 36, 10800, 'Cash', '2026-10-19'),
	(37, 1, 'R1037', 37, 10800, 'Cash', '2026-10-12'),
	(38, 1, 'R1038', 38, 12150, 'Cash', '2026-10-05'),
	(39, 1, 'R1039', 39, 12150, 'Cash', '2026-12-27'),
	(40, 1, 'R1040', 40, 10150, 'Cash', '2026-12-20'),
	(41, 1, 'R1041', 41, 11600, 'Cash', '2026-12-13'),
	(42, 1, 'R1042', 42, 11600, 'Cash', '2026-12-06'),
	(43, 1, 'R1043', 43, 8700, 'Cash', '2026-11-29'),
	(44, 1, 'R1044', 44, 13050, 'Cash', '2026-11-22'),
	(45, 1, 'R1045', 45, 7250, 'Cash', '2026-11-15'),
	(46, 1, 'R1046', 46, 8700, 'Cash', '2026-11-08'),
	(47, 1, 'R1047', 47, 13050, 'Cash', '2026-11-01'),
	(48, 1, 'R1048', 48, 13050, 'Cash', '2026-10-25'),
	(49, 1, 'R1049', 49, 11600, 'Cash', '2026-10-18'),
	(50, 1, 'R1050', 50, 13050, 'Cash', '2026-10-11');
INSERT INTO public.receipts VALUES
	(51, 1, 'R1051', 51, 13050, 'Cash', '2026-10-04'),
	(52, 1, 'R1052', 52, 7250, 'Cash', '2026-12-26'),
	(53, 1, 'R1053', 53, 11600, 'Cash', '2026-12-19'),
	(54, 1, 'R1054', 54, 11600, 'Cash', '2026-12-12'),
	(55, 1, 'R1055', 55, 13050, 'Cash', '2026-12-05'),
	(56, 1, 'R1056', 56, 13050, 'Cash', '2026-11-28'),
	(57, 1, 'R1057', 57, 13050, 'Cash', '2026-11-21'),
	(58, 1, 'R1058', 58, 13050, 'Cash', '2026-11-14'),
	(59, 1, 'R1059', 59, 13050, 'Cash', '2026-11-07'),
	(60, 1, 'R1060', 60, 13050, 'Cash', '2026-10-31'),
	(61, 1, 'R1061', 61, 13950, 'Cash', '2026-10-24'),
	(62, 1, 'R1062', 62, 13950, 'Cash', '2026-10-17'),
	(63, 1, 'R1063', 63, 12400, 'Cash', '2026-10-10'),
	(64, 1, 'R1064', 64, 12400, 'Cash', '2026-10-03'),
	(65, 1, 'R1065', 65, 12400, 'Cash', '2026-12-25'),
	(66, 1, 'R1066', 66, 13950, 'Cash', '2026-12-18'),
	(67, 1, 'R1067', 67, 10850, 'Cash', '2026-12-11'),
	(68, 1, 'R1068', 68, 13950, 'Cash', '2026-12-04'),
	(69, 1, 'R1069', 69, 12400, 'Cash', '2026-11-27'),
	(70, 1, 'R1070', 70, 13200, 'Cash', '2026-11-20'),
	(71, 1, 'R1071', 71, 8250, 'Cash', '2026-11-13'),
	(72, 1, 'R1072', 72, 14850, 'Cash', '2026-11-06'),
	(73, 1, 'R1073', 73, 13200, 'Cash', '2026-10-30'),
	(74, 1, 'R1074', 74, 14850, 'Cash', '2026-10-23'),
	(75, 1, 'R1075', 75, 14850, 'Cash', '2026-10-16'),
	(76, 1, 'R1076', 76, 13200, 'Cash', '2026-10-09'),
	(77, 1, 'R1077', 77, 14850, 'Cash', '2026-10-02'),
	(78, 1, 'R1078', 78, 14850, 'Cash', '2026-12-24'),
	(79, 1, 'R1079', 79, 13200, 'Cash', '2026-12-17'),
	(80, 1, 'R1080', 80, 10500, 'Cash', '2026-12-10'),
	(81, 1, 'R1081', 81, 14000, 'Cash', '2026-12-03'),
	(82, 1, 'R1082', 82, 15750, 'Cash', '2026-11-26'),
	(83, 1, 'R1083', 83, 15750, 'Cash', '2026-11-19'),
	(84, 1, 'R1084', 84, 8750, 'Cash', '2026-11-12'),
	(85, 1, 'R1085', 85, 15750, 'Cash', '2026-11-05'),
	(86, 1, 'R1086', 86, 15750, 'Cash', '2026-10-29'),
	(87, 1, 'R1087', 87, 14000, 'Cash', '2026-10-22'),
	(88, 1, 'R1088', 88, 15750, 'Cash', '2026-10-15'),
	(89, 1, 'R1089', 89, 14000, 'Cash', '2026-10-08'),
	(90, 1, 'R1090', 90, 14000, 'Cash', '2026-12-30'),
	(91, 1, 'R1091', 52, 5800, 'UPI', '2026-12-23'),
	(92, 1, 'R1092', 71, 6600, 'UPI', '2026-12-16'),
	(93, 1, 'R1093', 11, 4200, 'UPI', '2026-12-09'),
	(94, 1, 'R1094', 16, 4200, 'UPI', '2026-12-02'),
	(95, 1, 'R1095', 84, 7000, 'UPI', '2026-12-30'),
	(96, 1, 'R1096', 25, 4600, 'UPI', '2026-12-30'),
	(97, 1, 'R1097', 45, 5800, 'UPI', '2026-12-31'),
	(98, 1, 'R1098', 80, 5250, 'UPI', '2026-12-31'),
	(99, 1, 'R1099', 26, 3450, 'UPI', '2026-12-31'),
	(100, 1, 'R1100', 19, 3150, 'UPI', '2026-12-31');
INSERT INTO public.receipts VALUES
	(101, 1, 'R1101', 46, 4350, 'UPI', '2026-12-31'),
	(102, 3, 'G3001', 105, 4200, 'UPI', '2026-12-26'),
	(103, 3, 'G3003', 107, 4200, 'UPI', '2026-12-26'),
	(104, 3, 'G3005', 109, 4200, 'UPI', '2026-12-26'),
	(105, 3, 'G3006', 110, 4200, 'UPI', '2026-12-26'),
	(106, 3, 'G3007', 111, 4600, 'UPI', '2026-12-26'),
	(107, 3, 'G3008', 112, 4600, 'UPI', '2026-12-26'),
	(108, 3, 'G3009', 113, 4600, 'UPI', '2026-12-26'),
	(109, 3, 'G3010', 114, 4600, 'UPI', '2026-12-26'),
	(110, 3, 'G3011', 115, 4600, 'UPI', '2026-12-26'),
	(111, 3, 'G3013', 117, 5000, 'UPI', '2026-12-26'),
	(112, 3, 'G3014', 118, 5000, 'UPI', '2026-12-26'),
	(113, 3, 'G3015', 119, 5000, 'UPI', '2026-12-26'),
	(114, 3, 'G3016', 120, 5000, 'UPI', '2026-12-26'),
	(115, 3, 'G3017', 121, 5000, 'UPI', '2026-12-26'),
	(116, 3, 'G3018', 122, 5000, 'UPI', '2026-12-26'),
	(117, 3, 'G3019', 123, 5800, 'UPI', '2026-12-26'),
	(118, 3, 'G3020', 124, 5800, 'UPI', '2026-12-26'),
	(119, 3, 'G3021', 125, 5800, 'UPI', '2026-12-26'),
	(120, 3, 'G3023', 127, 5800, 'UPI', '2026-12-26'),
	(121, 3, 'G3024', 128, 5800, 'UPI', '2026-12-26'),
	(122, 3, 'G3030', 134, 6200, 'UPI', '2026-12-26'),
	(123, 3, 'G3034', 138, 6600, 'UPI', '2026-12-26'),
	(124, 3, 'G3035', 139, 6600, 'UPI', '2026-12-26'),
	(125, 1, 'R1102', 43, 4350, 'UPI', '2026-12-31'),
	(126, 1, 'R1103', 40, 2900, 'UPI', '2026-12-31'),
	(127, 1, 'R1104', 33, 2700, 'UPI', '2026-12-31'),
	(128, 1, 'R1105', 67, 3100, 'UPI', '2026-12-31'),
	(129, 1, 'R1106', 2, 950, 'Online', '2026-12-31'),
	(130, 1, 'R1107', 9, 1900, 'UPI', '2026-12-31'),
	(131, 1, 'R1108', 2, 950, 'Online', '2026-12-31');


--
-- Data for Name: schema_migrations; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.schema_migrations VALUES
	('001_init.sql', '2026-12-30 23:42:41.421572-08'),
	('002_modules.sql', '2026-12-30 23:54:32.215102-08'),
	('003_parents.sql', '2026-12-30 23:56:51.485318-08'),
	('004_platform.sql', '2026-12-31 00:41:39.304242-08'),
	('005_teachers.sql', '2026-12-31 00:45:57.623816-08'),
	('006_periods_diary.sql', '2026-12-31 00:49:05.441332-08'),
	('007_extras.sql', '2026-12-31 07:24:08.56414-08'),
	('008_calendar_leave.sql', '2026-12-31 13:01:56.797299-08'),
	('040_gate.sql', '2026-12-31 13:04:48.069344-08'),
	('050_staffleave.sql', '2026-12-31 13:04:48.084428-08'),
	('090_health.sql', '2026-12-31 13:04:48.089652-08'),
	('030_reportcard.sql', '2026-12-31 13:04:54.432755-08'),
	('020_concessions.sql', '2026-12-31 13:05:03.114162-08'),
	('060_messages.sql', '2026-12-31 13:05:09.233922-08'),
	('070_learning.sql', '2026-12-31 13:05:09.245091-08');


--
-- Data for Name: schools; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.schools VALUES
	(3, 'Greenfield Academy', '2026-06-01', 10, 3001, 1038, '{"hostel": false, "library": false, "payroll": false, "transport": false}', true, 'Jaipur', '["Enquiry", "Interview", "Admitted"]', '{"days": [0, 1, 2, 3, 4, 5], "periods": [{"end": "09:10", "name": "Period 1", "start": "08:30"}, {"end": "09:50", "name": "Period 2", "start": "09:10"}, {"end": "10:30", "name": "Period 3", "start": "09:50"}, {"end": "10:50", "name": "Break", "break": true, "start": "10:30"}, {"end": "11:30", "name": "Period 4", "start": "10:50"}, {"end": "12:10", "name": "Period 5", "start": "11:30"}, {"end": "12:50", "name": "Period 6", "start": "12:10"}]}'),
	(1, 'Sunrise Public School', '2026-04-01', 7, 1109, 1107, '{}', true, NULL, '["Enquiry", "Applied", "Approved", "Admitted"]', '{"days": [0, 1, 2, 3, 4, 5], "periods": [{"end": "09:10", "name": "Period 1", "start": "08:30"}, {"end": "09:50", "name": "Period 2", "start": "09:10"}, {"end": "10:30", "name": "Period 3", "start": "09:50"}, {"end": "10:50", "name": "Break", "break": true, "start": "10:30"}, {"end": "11:30", "name": "Period 4", "start": "10:50"}, {"end": "12:10", "name": "Period 5", "start": "11:30"}, {"end": "12:50", "name": "Period 6", "start": "12:10"}]}');


--
-- Data for Name: sl_requests; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.sl_requests VALUES
	(12, 1, 1, 8, '2026-12-11', '2026-12-12', 2, 'Fever', 'approved', NULL, '2026-12-31 13:05:41.942611-08'),
	(13, 1, 2, 7, '2026-12-23', '2026-12-23', 1, 'Family function', 'approved', NULL, '2026-12-31 13:05:41.943305-08'),
	(14, 1, 1, 9, '2027-01-01', '2027-01-01', 1, 'Travel to hometown', 'approved', NULL, '2026-12-31 13:05:41.943723-08'),
	(15, 1, 3, 7, '2027-01-06', '2027-01-07', 2, 'Cousin wedding', 'pending', NULL, '2026-12-31 13:05:41.94394-08'),
	(16, 1, 4, 8, '2027-01-10', '2027-01-10', 1, 'Dental visit', 'rejected', NULL, '2026-12-31 13:05:41.944157-08'),
	(17, 3, 13, 11, '2026-12-11', '2026-12-12', 2, 'Fever', 'approved', NULL, '2026-12-31 13:05:41.949314-08'),
	(18, 3, 14, 10, '2026-12-23', '2026-12-23', 1, 'Family function', 'approved', NULL, '2026-12-31 13:05:41.949509-08'),
	(19, 3, 13, 12, '2027-01-01', '2027-01-01', 1, 'Travel to hometown', 'approved', NULL, '2026-12-31 13:05:41.949636-08'),
	(20, 3, 15, 10, '2027-01-06', '2027-01-07', 2, 'Cousin wedding', 'pending', NULL, '2026-12-31 13:05:41.949773-08'),
	(21, 3, 16, 11, '2027-01-10', '2027-01-10', 1, 'Dental visit', 'rejected', NULL, '2026-12-31 13:05:41.949895-08');


--
-- Data for Name: sl_subs; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.sl_subs VALUES
	(1, 1, '2027-01-01', 0, 2, 1, 4);


--
-- Data for Name: sl_types; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.sl_types VALUES
	(7, 1, 'Casual leave', 12),
	(8, 1, 'Sick leave', 10),
	(9, 1, 'Earned leave', 15),
	(10, 3, 'Casual leave', 12),
	(11, 3, 'Sick leave', 10),
	(12, 3, 'Earned leave', 15);


--
-- Data for Name: staff; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.staff VALUES
	(1, 1, 'Mamta Kulkarni', 'Teacher', 'English', '00000 20000', 22000, '{}'),
	(2, 1, 'Pallavi Menon', 'Teacher', 'Hindi', '00000 20053', 24500, '{}'),
	(3, 1, 'Pallavi Reddy', 'Teacher', 'Maths', '00000 20106', 27000, '{}'),
	(4, 1, 'Anita Patil', 'Teacher', 'EVS', '00000 20159', 29500, '{}'),
	(5, 1, 'Kunal Kulkarni', 'Teacher', 'Computer', '00000 20212', 32000, '{}'),
	(6, 1, 'Rahul Tiwari', 'Teacher', 'English', '00000 20265', 22000, '{}'),
	(7, 1, 'Sandeep Saxena', 'Teacher', 'Hindi', '00000 20318', 24500, '{}'),
	(8, 1, 'Sheetal Pandey', 'Teacher', 'Maths', '00000 20371', 27000, '{}'),
	(9, 1, 'Sandeep Thakur', 'Teacher', 'EVS', '00000 20424', 29500, '{}'),
	(10, 1, 'Kunal Rao', 'Teacher', 'Computer', '00000 20477', 32000, '{}'),
	(11, 1, 'Arvind Joshi', 'Teacher', 'English', '00000 20530', 22000, '{}'),
	(12, 1, 'Vikram Chauhan', 'Teacher', 'Hindi', '00000 20583', 24500, '{}'),
	(13, 3, 'Kavita Rao', 'Teacher', 'Maths', '00000 50000', 26000, '{}'),
	(14, 3, 'Imran Ali', 'Teacher', 'Science', '00000 50001', 25000, '{}'),
	(15, 3, 'Sunita Verma', 'Teacher', 'English', '00000 50002', 24000, '{}'),
	(16, 3, 'Rajat Mishra', 'Teacher', 'Hindi', '00000 50003', 23000, '{}'),
	(17, 3, 'Pooja Nair', 'Teacher', 'Maths', '00000 50004', 24500, '{}'),
	(18, 3, 'Manoj Kale', 'Accountant', NULL, '00000 50005', 21000, '{}');


--
-- Data for Name: staff_attendance; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.staff_attendance VALUES
	(1, '2026-12-31', 'P', 1);


--
-- Data for Name: students; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.students VALUES
	(1, 1, 'S1001', 'Ritika Kulkarni', 1, 1, 'Girl', '2012-02-15', 'Madhu Kulkarni', '00000 10037', '2026-04-01', '{}'),
	(2, 1, 'S1002', 'Nitin Pandey', 1, 2, 'Boy', '2012-11-05', 'Gaurav Pandey', '00000 10074', '2026-04-01', '{}'),
	(3, 1, 'S1003', 'Ahana Saxena', 1, 3, 'Girl', '2012-01-11', 'Harish Saxena', '00000 10111', '2026-04-01', '{}'),
	(4, 1, 'S1004', 'Mahi Bhatt', 1, 4, 'Boy', '2012-11-21', 'Naveen Bhatt', '00000 10148', '2026-04-01', '{}'),
	(5, 1, 'S1005', 'Daksh Rao', 1, 5, 'Girl', '2012-01-12', 'Ramesh Rao', '00000 10185', '2026-04-01', '{}'),
	(6, 1, 'S1006', 'Nitin Rao', 1, 6, 'Boy', '2012-09-26', 'Gaurav Rao', '00000 10222', '2026-04-01', '{}'),
	(7, 1, 'S1007', 'Disha Joshi', 1, 7, 'Boy', '2012-09-09', 'Geeta Joshi', '00000 10259', '2026-04-01', '{}'),
	(8, 1, 'S1008', 'Jiya Rao', 1, 8, 'Boy', '2012-06-13', 'Shweta Rao', '00000 10296', '2026-04-01', '{}'),
	(9, 1, 'S1009', 'Tanay Chauhan', 1, 9, 'Girl', '2012-03-18', 'Gaurav Chauhan', '00000 10333', '2026-04-01', '{}'),
	(10, 1, 'S1010', 'Om Kulkarni', 2, 1, 'Girl', '2013-04-22', 'Naveen Kulkarni', '00000 10370', '2026-04-01', '{}'),
	(11, 1, 'S1011', 'Manav Ghosh', 2, 2, 'Girl', '2013-01-23', 'Komal Ghosh', '00000 10407', '2026-04-01', '{}'),
	(12, 1, 'S1012', 'Lakshya Thakur', 2, 3, 'Boy', '2013-01-21', 'Deepak Thakur', '00000 10444', '2026-04-01', '{}'),
	(13, 1, 'S1013', 'Samar Nair', 2, 4, 'Boy', '2013-05-06', 'Deepak Nair', '00000 10481', '2026-04-01', '{}'),
	(14, 1, 'S1014', 'Parth Bhatt', 2, 5, 'Boy', '2013-02-17', 'Deepak Bhatt', '00000 10518', '2026-04-01', '{}'),
	(15, 1, 'S1015', 'Om Tiwari', 2, 6, 'Boy', '2013-04-10', 'Komal Tiwari', '00000 10555', '2026-04-01', '{}'),
	(16, 1, 'S1016', 'Sia Joshi', 2, 7, 'Girl', '2013-02-04', 'Lata Joshi', '00000 10592', '2026-04-01', '{}'),
	(17, 1, 'S1017', 'Samar Tiwari', 2, 8, 'Girl', '2013-07-10', 'Harish Tiwari', '00000 10629', '2026-04-01', '{}'),
	(18, 1, 'S1018', 'Rudra Joshi', 2, 9, 'Boy', '2013-01-14', 'Geeta Joshi', '00000 10666', '2026-04-01', '{}'),
	(19, 1, 'S1019', 'Daksh Ghosh', 2, 10, 'Boy', '2013-02-17', 'Naveen Ghosh', '00000 10703', '2026-04-01', '{}'),
	(20, 1, 'S1020', 'Shaurya Kulkarni', 3, 1, 'Girl', '2014-12-25', 'Naveen Kulkarni', '00000 10740', '2026-04-01', '{}'),
	(21, 1, 'S1021', 'Ritika Bhatt', 3, 2, 'Boy', '2014-05-04', 'Harish Bhatt', '00000 10777', '2026-04-01', '{}'),
	(22, 1, 'S1022', 'Om Iyer', 3, 3, 'Boy', '2014-11-16', 'Harish Iyer', '00000 10814', '2026-04-01', '{}'),
	(23, 1, 'S1023', 'Daksh Reddy', 3, 4, 'Girl', '2014-12-02', 'Alok Reddy', '00000 10851', '2026-04-01', '{}'),
	(24, 1, 'S1024', 'Daksh Pandey', 3, 5, 'Boy', '2014-04-11', 'Gaurav Pandey', '00000 10888', '2026-04-01', '{}'),
	(25, 1, 'S1025', 'Vedika Tiwari', 3, 6, 'Boy', '2014-10-13', 'Seema Tiwari', '00000 10925', '2026-04-01', '{}'),
	(26, 1, 'S1026', 'Atharv Menon', 3, 7, 'Girl', '2014-10-13', 'Lata Menon', '00000 10962', '2026-04-01', '{}'),
	(27, 1, 'S1027', 'Charu Ghosh', 3, 8, 'Boy', '2014-10-02', 'Seema Ghosh', '00000 10999', '2026-04-01', '{}'),
	(28, 1, 'S1028', 'Samar Patil', 3, 9, 'Girl', '2014-10-28', 'Harish Patil', '00000 11036', '2026-04-01', '{}'),
	(29, 1, 'S1029', 'Anvi Mehta', 3, 10, 'Boy', '2014-02-10', 'Deepak Mehta', '00000 11073', '2026-04-01', '{}'),
	(30, 1, 'S1030', 'Veer Thakur', 3, 11, 'Girl', '2014-10-17', 'Harish Thakur', '00000 11110', '2026-04-01', '{}'),
	(31, 1, 'S1031', 'Sia Rao', 4, 1, 'Boy', '2015-01-14', 'Lata Rao', '00000 11147', '2026-04-01', '{}'),
	(32, 1, 'S1032', 'Esha Kulkarni', 4, 2, 'Boy', '2015-03-12', 'Deepak Kulkarni', '00000 11184', '2026-04-01', '{}'),
	(33, 1, 'S1033', 'Ritika Tiwari', 4, 3, 'Boy', '2015-09-25', 'Komal Tiwari', '00000 11221', '2026-04-01', '{}'),
	(34, 1, 'S1034', 'Trisha Joshi', 4, 4, 'Boy', '2015-01-06', 'Deepak Joshi', '00000 11258', '2026-04-01', '{}'),
	(35, 1, 'S1035', 'Mahi Mehta', 4, 5, 'Boy', '2015-10-20', 'Harish Mehta', '00000 11295', '2026-04-01', '{}'),
	(36, 1, 'S1036', 'Manav Rao', 4, 6, 'Boy', '2015-08-03', 'Seema Rao', '00000 11332', '2026-04-01', '{}'),
	(37, 1, 'S1037', 'Shaurya Iyer', 4, 7, 'Girl', '2015-08-27', 'Lata Iyer', '00000 11369', '2026-04-01', '{}'),
	(38, 1, 'S1038', 'Ayaan Joshi', 4, 8, 'Boy', '2015-08-01', 'Suresh Joshi', '00000 11406', '2026-04-01', '{}'),
	(39, 1, 'S1039', 'Anvi Ghosh', 4, 9, 'Girl', '2015-10-14', 'Lata Ghosh', '00000 11443', '2026-04-01', '{}'),
	(40, 1, 'S1040', 'Navika Tiwari', 5, 1, 'Boy', '2016-05-19', 'Rekha Tiwari', '00000 11480', '2026-04-01', '{}'),
	(41, 1, 'S1041', 'Ayaan Kulkarni', 5, 2, 'Girl', '2016-05-15', 'Deepak Kulkarni', '00000 11517', '2026-04-01', '{}'),
	(42, 1, 'S1042', 'Neil Iyer', 5, 3, 'Boy', '2016-10-20', 'Alok Iyer', '00000 11554', '2026-04-01', '{}'),
	(43, 1, 'S1043', 'Parth Reddy', 5, 4, 'Boy', '2016-12-11', 'Rekha Reddy', '00000 11591', '2026-04-01', '{}'),
	(44, 1, 'S1044', 'Tanay Mehta', 5, 5, 'Girl', '2016-08-26', 'Shweta Mehta', '00000 11628', '2026-04-01', '{}'),
	(45, 1, 'S1045', 'Veer Banerjee', 5, 6, 'Boy', '2016-03-25', 'Suresh Banerjee', '00000 11665', '2026-04-01', '{}'),
	(46, 1, 'S1046', 'Manav Pandey', 5, 7, 'Boy', '2016-10-21', 'Deepak Pandey', '00000 11702', '2026-04-01', '{}'),
	(47, 1, 'S1047', 'Atharv Iyer', 5, 8, 'Boy', '2016-04-14', 'Lata Iyer', '00000 11739', '2026-04-01', '{}'),
	(48, 1, 'S1048', 'Lakshya Banerjee', 5, 9, 'Boy', '2016-07-06', 'Naveen Banerjee', '00000 11776', '2026-04-01', '{}'),
	(49, 1, 'S1049', 'Veer Nair', 5, 10, 'Girl', '2016-05-12', 'Seema Nair', '00000 11813', '2026-04-01', '{}'),
	(50, 1, 'S1050', 'Charu Saxena', 6, 1, 'Boy', '2017-10-25', 'Lata Saxena', '00000 11850', '2026-04-01', '{}');
INSERT INTO public.students VALUES
	(51, 1, 'S1051', 'Om Thakur', 6, 2, 'Girl', '2017-03-01', 'Rekha Thakur', '00000 11887', '2026-04-01', '{}'),
	(52, 1, 'S1052', 'Charu Patil', 6, 3, 'Boy', '2017-12-12', 'Shweta Patil', '00000 11924', '2026-04-01', '{}'),
	(53, 1, 'S1053', 'Mahi Iyer', 6, 4, 'Boy', '2017-09-17', 'Madhu Iyer', '00000 11961', '2026-04-01', '{}'),
	(54, 1, 'S1054', 'Ahana Chauhan', 6, 5, 'Girl', '2017-07-25', 'Naveen Chauhan', '00000 11998', '2026-04-01', '{}'),
	(55, 1, 'S1055', 'Daksh Menon', 6, 6, 'Boy', '2017-02-13', 'Lata Menon', '00000 12035', '2026-04-01', '{}'),
	(56, 1, 'S1056', 'Navika Ghosh', 6, 7, 'Boy', '2017-11-12', 'Gaurav Ghosh', '00000 12072', '2026-04-01', '{}'),
	(57, 1, 'S1057', 'Lakshya Nair', 6, 8, 'Girl', '2017-12-03', 'Gaurav Nair', '00000 12109', '2026-04-01', '{}'),
	(58, 1, 'S1058', 'Tanay Reddy', 6, 9, 'Girl', '2017-09-21', 'Shweta Reddy', '00000 12146', '2026-04-01', '{}'),
	(59, 1, 'S1059', 'Navika Menon', 6, 10, 'Boy', '2017-02-26', 'Ramesh Menon', '00000 12183', '2026-04-01', '{}'),
	(60, 1, 'S1060', 'Om Ghosh', 6, 11, 'Girl', '2017-04-16', 'Deepak Ghosh', '00000 12220', '2026-04-01', '{}'),
	(61, 1, 'S1061', 'Samar Menon', 7, 1, 'Boy', '2018-01-12', 'Harish Menon', '00000 12257', '2026-04-01', '{}'),
	(62, 1, 'S1062', 'Anvi Kulkarni', 7, 2, 'Girl', '2018-09-16', 'Alok Kulkarni', '00000 12294', '2026-04-01', '{}'),
	(63, 1, 'S1063', 'Jiya Nair', 7, 3, 'Girl', '2018-01-05', 'Komal Nair', '00000 12331', '2026-04-01', '{}'),
	(64, 1, 'S1064', 'Lakshya Bhatt', 7, 4, 'Girl', '2018-05-09', 'Lata Bhatt', '00000 12368', '2026-04-01', '{}'),
	(65, 1, 'S1065', 'Ritika Saxena', 7, 5, 'Boy', '2018-01-07', 'Naveen Saxena', '00000 12405', '2026-04-01', '{}'),
	(66, 1, 'S1066', 'Daksh Menon', 7, 6, 'Boy', '2018-09-24', 'Rekha Menon', '00000 12442', '2026-04-01', '{}'),
	(67, 1, 'S1067', 'Sia Chauhan', 7, 7, 'Girl', '2018-05-17', 'Suresh Chauhan', '00000 12479', '2026-04-01', '{}'),
	(68, 1, 'S1068', 'Kriti Kulkarni', 7, 8, 'Boy', '2018-06-25', 'Komal Kulkarni', '00000 12516', '2026-04-01', '{}'),
	(69, 1, 'S1069', 'Ayaan Joshi', 7, 9, 'Boy', '2018-12-15', 'Komal Joshi', '00000 12553', '2026-04-01', '{}'),
	(70, 1, 'S1070', 'Tanay Joshi', 8, 1, 'Girl', '2018-07-23', 'Lata Joshi', '00000 12590', '2026-04-01', '{}'),
	(71, 1, 'S1071', 'Daksh Ghosh', 8, 2, 'Boy', '2018-12-28', 'Deepak Ghosh', '00000 12627', '2026-04-01', '{}'),
	(72, 1, 'S1072', 'Veer Ghosh', 8, 3, 'Girl', '2018-01-10', 'Seema Ghosh', '00000 12664', '2026-04-01', '{}'),
	(73, 1, 'S1073', 'Vedika Banerjee', 8, 4, 'Girl', '2018-02-20', 'Geeta Banerjee', '00000 12701', '2026-04-01', '{}'),
	(74, 1, 'S1074', 'Shaurya Ghosh', 8, 5, 'Boy', '2018-08-12', 'Alok Ghosh', '00000 12738', '2026-04-01', '{}'),
	(75, 1, 'S1075', 'Disha Tiwari', 8, 6, 'Girl', '2018-11-17', 'Madhu Tiwari', '00000 12775', '2026-04-01', '{}'),
	(76, 1, 'S1076', 'Parth Mehta', 8, 7, 'Boy', '2018-01-17', 'Lata Mehta', '00000 12812', '2026-04-01', '{}'),
	(77, 1, 'S1077', 'Veer Bhatt', 8, 8, 'Girl', '2018-10-18', 'Lata Bhatt', '00000 12849', '2026-04-01', '{}'),
	(78, 1, 'S1078', 'Atharv Mehta', 8, 9, 'Boy', '2018-12-13', 'Suresh Mehta', '00000 12886', '2026-04-01', '{}'),
	(79, 1, 'S1079', 'Esha Pandey', 8, 10, 'Girl', '2018-08-25', 'Deepak Pandey', '00000 12923', '2026-04-01', '{}'),
	(80, 1, 'S1080', 'Anvi Reddy', 9, 1, 'Boy', '2018-11-16', 'Seema Reddy', '00000 12960', '2026-04-01', '{}'),
	(81, 1, 'S1081', 'Shaurya Chauhan', 9, 2, 'Boy', '2018-02-02', 'Madhu Chauhan', '00000 12997', '2026-04-01', '{}'),
	(82, 1, 'S1082', 'Samar Iyer', 9, 3, 'Girl', '2018-11-19', 'Harish Iyer', '00000 13034', '2026-04-01', '{}'),
	(83, 1, 'S1083', 'Shaurya Joshi', 9, 4, 'Boy', '2018-06-21', 'Naveen Joshi', '00000 13071', '2026-04-01', '{}'),
	(84, 1, 'S1084', 'Sia Rao', 9, 5, 'Girl', '2018-11-05', 'Shweta Rao', '00000 13108', '2026-04-01', '{}'),
	(85, 1, 'S1085', 'Rudra Bhatt', 9, 6, 'Boy', '2018-05-19', 'Suresh Bhatt', '00000 13145', '2026-04-01', '{}'),
	(86, 1, 'S1086', 'Shaurya Bhatt', 9, 7, 'Boy', '2018-04-02', 'Suresh Bhatt', '00000 13182', '2026-04-01', '{}'),
	(87, 1, 'S1087', 'Harsh Thakur', 9, 8, 'Boy', '2018-01-23', 'Harish Thakur', '00000 13219', '2026-04-01', '{}'),
	(88, 1, 'S1088', 'Nitin Banerjee', 9, 9, 'Girl', '2018-02-20', 'Ramesh Banerjee', '00000 13256', '2026-04-01', '{}'),
	(89, 1, 'S1089', 'Harsh Chauhan', 9, 10, 'Boy', '2018-02-18', 'Suresh Chauhan', '00000 13293', '2026-04-01', '{}'),
	(90, 1, 'S1090', 'Lakshya Kulkarni', 9, 11, 'Boy', '2018-08-23', 'Lata Kulkarni', '00000 13330', '2026-04-01', '{}'),
	(105, 3, 'G1001', 'Myra Pillai', 21, 1, 'Boy', '2023-09-15', 'Anil Pillai', '00000 61001', '2026-06-01', '{"house": "Yellow", "blood_group": "O+"}'),
	(106, 3, 'G1002', 'Diya Singh', 21, 2, 'Girl', '2023-03-15', 'Sunil Singh', '00000 61002', '2026-06-01', '{"house": "Green", "blood_group": "AB+"}'),
	(107, 3, 'G1003', 'Tara Bose', 21, 3, 'Girl', '2023-02-15', 'Meena Bose', '00000 61003', '2026-06-01', '{"house": "Red", "blood_group": "A+"}'),
	(108, 3, 'G1004', 'Tara Pillai', 21, 4, 'Boy', '2023-03-15', 'Rita Pillai', '00000 61004', '2026-06-01', '{"house": "Blue", "blood_group": "O+"}'),
	(109, 3, 'G1005', 'Yash Naidu', 21, 5, 'Boy', '2023-01-15', 'Rita Naidu', '00000 61005', '2026-06-01', '{"house": "Green", "blood_group": "B+"}'),
	(110, 3, 'G1006', 'Pari Pillai', 21, 6, 'Boy', '2023-02-15', 'Vijay Pillai', '00000 61006', '2026-06-01', '{"house": "Red", "blood_group": "A+"}'),
	(111, 3, 'G1007', 'Anaya Khan', 22, 1, 'Girl', '2022-01-15', 'Meena Khan', '00000 61007', '2026-06-01', '{"house": "Blue", "blood_group": "O+"}'),
	(112, 3, 'G1008', 'Riya Shetty', 22, 2, 'Boy', '2022-03-15', 'Sunil Shetty', '00000 61008', '2026-06-01', '{"house": "Green", "blood_group": "B+"}'),
	(113, 3, 'G1009', 'Arjun Khan', 22, 3, 'Girl', '2022-06-15', 'Anil Khan', '00000 61009', '2026-06-01', '{"house": "Blue", "blood_group": "B+"}'),
	(114, 3, 'G1010', 'Krish Das', 22, 4, 'Boy', '2022-05-15', 'Vijay Das', '00000 61010', '2026-06-01', '{"house": "Green", "blood_group": "O+"}');
INSERT INTO public.students VALUES
	(115, 3, 'G1011', 'Dev Singh', 22, 5, 'Boy', '2022-09-15', 'Meena Singh', '00000 61011', '2026-06-01', '{"house": "Blue", "blood_group": "AB+"}'),
	(116, 3, 'G1012', 'Tara Das', 22, 6, 'Girl', '2022-03-15', 'Rita Das', '00000 61012', '2026-06-01', '{"house": "Green", "blood_group": "A+"}'),
	(117, 3, 'G1013', 'Arjun Pillai', 23, 1, 'Boy', '2021-01-15', 'Vijay Pillai', '00000 61013', '2026-06-01', '{"house": "Yellow", "blood_group": "A+"}'),
	(118, 3, 'G1014', 'Tara Singh', 23, 2, 'Girl', '2021-07-15', 'Meena Singh', '00000 61014', '2026-06-01', '{"house": "Red", "blood_group": "B+"}'),
	(119, 3, 'G1015', 'Yash Chopra', 23, 3, 'Boy', '2021-04-15', 'Anil Chopra', '00000 61015', '2026-06-01', '{"house": "Blue", "blood_group": "O+"}'),
	(120, 3, 'G1016', 'Rohan Chopra', 23, 4, 'Girl', '2021-03-15', 'Anil Chopra', '00000 61016', '2026-06-01', '{"house": "Green", "blood_group": "O+"}'),
	(121, 3, 'G1017', 'Myra Gupta', 23, 5, 'Boy', '2021-03-15', 'Vijay Gupta', '00000 61017', '2026-06-01', '{"house": "Red", "blood_group": "AB+"}'),
	(122, 3, 'G1018', 'Arjun Kapoor', 23, 6, 'Girl', '2021-05-15', 'Meena Kapoor', '00000 61018', '2026-06-01', '{"house": "Yellow", "blood_group": "A+"}'),
	(123, 3, 'G1019', 'Pari Khan', 24, 1, 'Boy', '2020-04-15', 'Vijay Khan', '00000 61019', '2026-06-01', '{"house": "Green", "blood_group": "A+"}'),
	(124, 3, 'G1020', 'Pari Khan', 24, 2, 'Girl', '2020-04-15', 'Sunil Khan', '00000 61020', '2026-06-01', '{"house": "Red", "blood_group": "AB+"}'),
	(125, 3, 'G1021', 'Vihaan Chopra', 24, 3, 'Boy', '2020-03-15', 'Rita Chopra', '00000 61021', '2026-06-01', '{"house": "Green", "blood_group": "AB+"}'),
	(126, 3, 'G1022', 'Myra Khan', 24, 4, 'Boy', '2020-07-15', 'Meena Khan', '00000 61022', '2026-06-01', '{"house": "Yellow", "blood_group": "A+"}'),
	(127, 3, 'G1023', 'Krish Pillai', 24, 5, 'Boy', '2020-01-15', 'Rita Pillai', '00000 61023', '2026-06-01', '{"house": "Yellow", "blood_group": "AB+"}'),
	(128, 3, 'G1024', 'Tara Gupta', 24, 6, 'Girl', '2020-01-15', 'Rita Gupta', '00000 61024', '2026-06-01', '{"house": "Green", "blood_group": "A+"}'),
	(129, 3, 'G1025', 'Tara Das', 25, 1, 'Girl', '2019-04-15', 'Meena Das', '00000 61025', '2026-06-01', '{"house": "Red", "blood_group": "A+"}'),
	(130, 3, 'G1026', 'Saanvi Khan', 25, 2, 'Boy', '2019-07-15', 'Meena Khan', '00000 61026', '2026-06-01', '{"house": "Green", "blood_group": "A+"}'),
	(131, 3, 'G1027', 'Pari Naidu', 25, 3, 'Girl', '2019-06-15', 'Meena Naidu', '00000 61027', '2026-06-01', '{"house": "Yellow", "blood_group": "A+"}'),
	(132, 3, 'G1028', 'Tara Sharma', 25, 4, 'Boy', '2019-03-15', 'Vijay Sharma', '00000 61028', '2026-06-01', '{"house": "Red", "blood_group": "A+"}'),
	(133, 3, 'G1029', 'Zoya Chopra', 25, 5, 'Boy', '2019-07-15', 'Meena Chopra', '00000 61029', '2026-06-01', '{"house": "Yellow", "blood_group": "B+"}'),
	(134, 3, 'G1030', 'Saanvi Sharma', 25, 6, 'Girl', '2019-01-15', 'Anil Sharma', '00000 61030', '2026-06-01', '{"house": "Blue", "blood_group": "B+"}'),
	(135, 3, 'G1031', 'Ishaan Gupta', 26, 1, 'Boy', '2018-05-15', 'Vijay Gupta', '00000 61031', '2026-06-01', '{"house": "Blue", "blood_group": "AB+"}'),
	(136, 3, 'G1032', 'Rohan Bose', 26, 2, 'Boy', '2018-07-15', 'Sunil Bose', '00000 61032', '2026-06-01', '{"house": "Green", "blood_group": "B+"}'),
	(137, 3, 'G1033', 'Rohan Kapoor', 26, 3, 'Girl', '2018-07-15', 'Vijay Kapoor', '00000 61033', '2026-06-01', '{"house": "Yellow", "blood_group": "B+"}'),
	(138, 3, 'G1034', 'Riya Sharma', 26, 4, 'Girl', '2018-02-15', 'Meena Sharma', '00000 61034', '2026-06-01', '{"house": "Red", "blood_group": "B+"}'),
	(139, 3, 'G1035', 'Zoya Gupta', 26, 5, 'Girl', '2018-09-15', 'Anil Gupta', '00000 61035', '2026-06-01', '{"house": "Yellow", "blood_group": "O+"}'),
	(140, 3, 'G1036', 'Aarav Gupta', 26, 6, 'Girl', '2018-06-15', 'Meena Gupta', '00000 61036', '2026-06-01', '{"house": "Yellow", "blood_group": "O+"}');


--
-- Data for Name: subjects; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.subjects VALUES
	(1, 1, 'English'),
	(2, 1, 'Hindi'),
	(3, 1, 'Maths'),
	(4, 1, 'EVS'),
	(5, 1, 'Computer'),
	(8, 3, 'English'),
	(9, 3, 'Hindi'),
	(10, 3, 'Maths'),
	(11, 3, 'Science');


--
-- Data for Name: teaching; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.teaching VALUES
	(1, 4, 5, 3),
	(1, 10, 4, 3),
	(1, 10, 5, 3),
	(1, 10, 6, 3),
	(1, 10, 7, 3),
	(1, 11, 4, 1),
	(1, 11, 4, 2),
	(1, 11, 5, 1),
	(1, 11, 5, 2),
	(1, 11, 7, 1),
	(1, 11, 7, 2),
	(1, 11, 8, 1),
	(1, 11, 8, 2),
	(3, 14, 24, 11),
	(3, 14, 25, 11),
	(3, 14, 26, 11);


--
-- Data for Name: timetable; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.timetable VALUES
	(1, 1, 0, 1, 'Hindi'),
	(1, 1, 0, 2, 'Maths'),
	(1, 1, 0, 3, 'EVS'),
	(1, 1, 0, 4, 'Computer'),
	(1, 1, 0, 5, 'English'),
	(1, 1, 1, 0, 'Hindi'),
	(1, 1, 1, 1, 'Maths'),
	(1, 1, 1, 2, 'EVS'),
	(1, 1, 1, 3, 'Computer'),
	(1, 1, 1, 4, 'English'),
	(1, 1, 1, 5, 'Hindi'),
	(1, 1, 2, 0, 'Maths'),
	(1, 1, 2, 1, 'EVS'),
	(1, 1, 2, 2, 'Computer'),
	(1, 1, 2, 3, 'English'),
	(1, 1, 2, 4, 'Hindi'),
	(1, 1, 2, 5, 'Maths'),
	(1, 1, 3, 0, 'EVS'),
	(1, 1, 3, 1, 'Computer'),
	(1, 1, 3, 2, 'English'),
	(1, 1, 3, 3, 'Hindi'),
	(1, 1, 3, 4, 'Maths'),
	(1, 1, 3, 5, 'EVS'),
	(1, 1, 4, 0, 'Computer'),
	(1, 1, 4, 1, 'English'),
	(1, 1, 4, 2, 'Hindi'),
	(1, 1, 4, 3, 'Maths'),
	(1, 1, 4, 4, 'EVS'),
	(1, 1, 4, 5, 'Computer'),
	(1, 1, 5, 0, 'English'),
	(1, 1, 5, 1, 'Hindi'),
	(1, 1, 5, 2, 'Maths'),
	(1, 1, 5, 3, 'EVS'),
	(1, 1, 5, 4, 'Computer'),
	(1, 1, 5, 5, 'English'),
	(1, 2, 0, 0, 'Hindi'),
	(1, 2, 0, 1, 'Maths'),
	(1, 2, 0, 2, 'EVS'),
	(1, 2, 0, 3, 'Computer'),
	(1, 2, 0, 4, 'English'),
	(1, 2, 0, 5, 'Hindi'),
	(1, 2, 1, 0, 'Maths'),
	(1, 2, 1, 1, 'EVS'),
	(1, 2, 1, 2, 'Computer'),
	(1, 2, 1, 3, 'English'),
	(1, 2, 1, 4, 'Hindi'),
	(1, 2, 1, 5, 'Maths'),
	(1, 2, 2, 0, 'EVS'),
	(1, 2, 2, 1, 'Computer'),
	(1, 2, 2, 2, 'English');
INSERT INTO public.timetable VALUES
	(1, 2, 2, 3, 'Hindi'),
	(1, 2, 2, 4, 'Maths'),
	(1, 2, 2, 5, 'EVS'),
	(1, 2, 3, 0, 'Computer'),
	(1, 2, 3, 1, 'English'),
	(1, 2, 3, 2, 'Hindi'),
	(1, 2, 3, 3, 'Maths'),
	(1, 2, 3, 4, 'EVS'),
	(1, 2, 3, 5, 'Computer'),
	(1, 2, 4, 0, 'English'),
	(1, 2, 4, 1, 'Hindi'),
	(1, 2, 4, 2, 'Maths'),
	(1, 2, 4, 3, 'EVS'),
	(1, 2, 4, 4, 'Computer'),
	(1, 2, 4, 5, 'English'),
	(1, 2, 5, 0, 'Hindi'),
	(1, 2, 5, 1, 'Maths'),
	(1, 2, 5, 2, 'EVS'),
	(1, 2, 5, 3, 'Computer'),
	(1, 2, 5, 4, 'English'),
	(1, 2, 5, 5, 'Hindi'),
	(1, 3, 0, 0, 'Maths'),
	(1, 3, 0, 1, 'EVS'),
	(1, 3, 0, 2, 'Computer'),
	(1, 3, 0, 3, 'English'),
	(1, 3, 0, 4, 'Hindi'),
	(1, 3, 0, 5, 'Maths'),
	(1, 3, 1, 0, 'EVS'),
	(1, 3, 1, 1, 'Computer'),
	(1, 3, 1, 2, 'English'),
	(1, 3, 1, 3, 'Hindi'),
	(1, 3, 1, 4, 'Maths'),
	(1, 3, 1, 5, 'EVS'),
	(1, 3, 2, 0, 'Computer'),
	(1, 3, 2, 1, 'English'),
	(1, 3, 2, 2, 'Hindi'),
	(1, 3, 2, 3, 'Maths'),
	(1, 3, 2, 4, 'EVS'),
	(1, 3, 2, 5, 'Computer'),
	(1, 3, 3, 0, 'English'),
	(1, 3, 3, 1, 'Hindi'),
	(1, 3, 3, 2, 'Maths'),
	(1, 3, 3, 3, 'EVS'),
	(1, 3, 3, 4, 'Computer'),
	(1, 3, 3, 5, 'English'),
	(1, 3, 4, 0, 'Hindi'),
	(1, 3, 4, 1, 'Maths'),
	(1, 3, 4, 2, 'EVS'),
	(1, 3, 4, 3, 'Computer'),
	(1, 3, 4, 4, 'English');
INSERT INTO public.timetable VALUES
	(1, 3, 4, 5, 'Hindi'),
	(1, 3, 5, 0, 'Maths'),
	(1, 3, 5, 1, 'EVS'),
	(1, 3, 5, 2, 'Computer'),
	(1, 3, 5, 3, 'English'),
	(1, 3, 5, 4, 'Hindi'),
	(1, 3, 5, 5, 'Maths'),
	(1, 4, 0, 1, 'Computer'),
	(1, 4, 0, 2, 'English'),
	(1, 4, 0, 3, 'Hindi'),
	(1, 4, 0, 4, 'Maths'),
	(1, 4, 0, 5, 'EVS'),
	(1, 4, 1, 0, 'Computer'),
	(1, 4, 1, 1, 'English'),
	(1, 4, 1, 2, 'Hindi'),
	(1, 4, 1, 3, 'Maths'),
	(1, 4, 1, 4, 'EVS'),
	(1, 4, 1, 5, 'Computer'),
	(1, 4, 2, 0, 'English'),
	(1, 4, 2, 1, 'Hindi'),
	(1, 4, 2, 2, 'Maths'),
	(1, 4, 2, 3, 'EVS'),
	(1, 4, 2, 4, 'Computer'),
	(1, 4, 2, 5, 'English'),
	(1, 4, 3, 0, 'Hindi'),
	(1, 4, 3, 1, 'Maths'),
	(1, 4, 3, 2, 'EVS'),
	(1, 4, 3, 3, 'Computer'),
	(1, 4, 3, 4, 'English'),
	(1, 4, 3, 5, 'Hindi'),
	(1, 4, 4, 0, 'Maths'),
	(1, 4, 4, 1, 'EVS'),
	(1, 4, 4, 2, 'Computer'),
	(1, 4, 4, 3, 'English'),
	(1, 4, 4, 4, 'Hindi'),
	(1, 4, 4, 5, 'Maths'),
	(1, 4, 5, 0, 'EVS'),
	(1, 4, 5, 1, 'Computer'),
	(1, 4, 5, 2, 'English'),
	(1, 4, 5, 3, 'Hindi'),
	(1, 4, 5, 4, 'Maths'),
	(1, 4, 5, 5, 'EVS'),
	(1, 5, 0, 0, 'Computer'),
	(1, 5, 0, 1, 'English'),
	(1, 5, 0, 2, 'Hindi'),
	(1, 5, 0, 3, 'Maths'),
	(1, 5, 0, 4, 'EVS'),
	(1, 5, 0, 5, 'Computer'),
	(1, 5, 1, 0, 'English'),
	(1, 5, 1, 1, 'Hindi');
INSERT INTO public.timetable VALUES
	(1, 4, 0, 0, 'Hindi'),
	(1, 5, 1, 2, 'Maths'),
	(1, 5, 1, 3, 'EVS'),
	(1, 5, 1, 4, 'Computer'),
	(1, 5, 1, 5, 'English'),
	(1, 5, 2, 0, 'Hindi'),
	(1, 5, 2, 1, 'Maths'),
	(1, 5, 2, 2, 'EVS'),
	(1, 5, 2, 3, 'Computer'),
	(1, 5, 2, 4, 'English'),
	(1, 5, 2, 5, 'Hindi'),
	(1, 5, 3, 0, 'Maths'),
	(1, 5, 3, 1, 'EVS'),
	(1, 5, 3, 2, 'Computer'),
	(1, 5, 3, 3, 'English'),
	(1, 5, 3, 4, 'Hindi'),
	(1, 5, 3, 5, 'Maths'),
	(1, 5, 4, 0, 'EVS'),
	(1, 5, 4, 1, 'Computer'),
	(1, 5, 4, 2, 'English'),
	(1, 5, 4, 3, 'Hindi'),
	(1, 5, 4, 4, 'Maths'),
	(1, 5, 4, 5, 'EVS'),
	(1, 5, 5, 0, 'Computer'),
	(1, 5, 5, 1, 'English'),
	(1, 5, 5, 2, 'Hindi'),
	(1, 5, 5, 3, 'Maths'),
	(1, 5, 5, 4, 'EVS'),
	(1, 5, 5, 5, 'Computer'),
	(1, 6, 0, 0, 'English'),
	(1, 6, 0, 1, 'Hindi'),
	(1, 6, 0, 2, 'Maths'),
	(1, 6, 0, 3, 'EVS'),
	(1, 6, 0, 4, 'Computer'),
	(1, 6, 0, 5, 'English'),
	(1, 6, 1, 0, 'Hindi'),
	(1, 6, 1, 1, 'Maths'),
	(1, 6, 1, 2, 'EVS'),
	(1, 6, 1, 3, 'Computer'),
	(1, 6, 1, 4, 'English'),
	(1, 6, 1, 5, 'Hindi'),
	(1, 6, 2, 0, 'Maths'),
	(1, 6, 2, 1, 'EVS'),
	(1, 6, 2, 2, 'Computer'),
	(1, 6, 2, 3, 'English'),
	(1, 6, 2, 4, 'Hindi'),
	(1, 6, 2, 5, 'Maths'),
	(1, 6, 3, 0, 'EVS'),
	(1, 6, 3, 1, 'Computer'),
	(1, 6, 3, 2, 'English');
INSERT INTO public.timetable VALUES
	(1, 6, 3, 3, 'Hindi'),
	(1, 6, 3, 4, 'Maths'),
	(1, 6, 3, 5, 'EVS'),
	(1, 6, 4, 0, 'Computer'),
	(1, 6, 4, 1, 'English'),
	(1, 6, 4, 2, 'Hindi'),
	(1, 6, 4, 3, 'Maths'),
	(1, 6, 4, 4, 'EVS'),
	(1, 6, 4, 5, 'Computer'),
	(1, 6, 5, 0, 'English'),
	(1, 6, 5, 1, 'Hindi'),
	(1, 6, 5, 2, 'Maths'),
	(1, 6, 5, 3, 'EVS'),
	(1, 6, 5, 4, 'Computer'),
	(1, 6, 5, 5, 'English'),
	(1, 7, 0, 0, 'Hindi'),
	(1, 7, 0, 1, 'Maths'),
	(1, 7, 0, 2, 'EVS'),
	(1, 7, 0, 3, 'Computer'),
	(1, 7, 0, 4, 'English'),
	(1, 7, 0, 5, 'Hindi'),
	(1, 7, 1, 0, 'Maths'),
	(1, 7, 1, 1, 'EVS'),
	(1, 7, 1, 2, 'Computer'),
	(1, 7, 1, 3, 'English'),
	(1, 7, 1, 4, 'Hindi'),
	(1, 7, 1, 5, 'Maths'),
	(1, 7, 2, 0, 'EVS'),
	(1, 7, 2, 1, 'Computer'),
	(1, 7, 2, 2, 'English'),
	(1, 7, 2, 3, 'Hindi'),
	(1, 7, 2, 4, 'Maths'),
	(1, 7, 2, 5, 'EVS'),
	(1, 7, 3, 0, 'Computer'),
	(1, 7, 3, 1, 'English'),
	(1, 7, 3, 2, 'Hindi'),
	(1, 7, 3, 3, 'Maths'),
	(1, 7, 3, 4, 'EVS'),
	(1, 7, 3, 5, 'Computer'),
	(1, 7, 4, 0, 'English'),
	(1, 7, 4, 1, 'Hindi'),
	(1, 7, 4, 2, 'Maths'),
	(1, 7, 4, 3, 'EVS'),
	(1, 7, 4, 4, 'Computer'),
	(1, 7, 4, 5, 'English'),
	(1, 7, 5, 0, 'Hindi'),
	(1, 7, 5, 1, 'Maths'),
	(1, 7, 5, 2, 'EVS'),
	(1, 7, 5, 3, 'Computer'),
	(1, 7, 5, 4, 'English');
INSERT INTO public.timetable VALUES
	(1, 7, 5, 5, 'Hindi'),
	(1, 8, 0, 0, 'Maths'),
	(1, 8, 0, 1, 'EVS'),
	(1, 8, 0, 2, 'Computer'),
	(1, 8, 0, 3, 'English'),
	(1, 8, 0, 4, 'Hindi'),
	(1, 8, 0, 5, 'Maths'),
	(1, 8, 1, 0, 'EVS'),
	(1, 8, 1, 1, 'Computer'),
	(1, 8, 1, 2, 'English'),
	(1, 8, 1, 3, 'Hindi'),
	(1, 8, 1, 4, 'Maths'),
	(1, 8, 1, 5, 'EVS'),
	(1, 8, 2, 0, 'Computer'),
	(1, 8, 2, 1, 'English'),
	(1, 8, 2, 2, 'Hindi'),
	(1, 8, 2, 3, 'Maths'),
	(1, 8, 2, 4, 'EVS'),
	(1, 8, 2, 5, 'Computer'),
	(1, 8, 3, 0, 'English'),
	(1, 8, 3, 1, 'Hindi'),
	(1, 8, 3, 2, 'Maths'),
	(1, 8, 3, 3, 'EVS'),
	(1, 8, 3, 4, 'Computer'),
	(1, 8, 3, 5, 'English'),
	(1, 8, 4, 0, 'Hindi'),
	(1, 8, 4, 1, 'Maths'),
	(1, 8, 4, 2, 'EVS'),
	(1, 8, 4, 3, 'Computer'),
	(1, 8, 4, 4, 'English'),
	(1, 8, 4, 5, 'Hindi'),
	(1, 8, 5, 0, 'Maths'),
	(1, 8, 5, 1, 'EVS'),
	(1, 8, 5, 2, 'Computer'),
	(1, 8, 5, 3, 'English'),
	(1, 8, 5, 4, 'Hindi'),
	(1, 8, 5, 5, 'Maths'),
	(1, 9, 0, 0, 'EVS'),
	(1, 9, 0, 1, 'Computer'),
	(1, 9, 0, 2, 'English'),
	(1, 9, 0, 3, 'Hindi'),
	(1, 9, 0, 4, 'Maths'),
	(1, 9, 0, 5, 'EVS'),
	(1, 9, 1, 0, 'Computer'),
	(1, 9, 1, 1, 'English'),
	(1, 9, 1, 2, 'Hindi'),
	(1, 9, 1, 3, 'Maths'),
	(1, 9, 1, 4, 'EVS'),
	(1, 9, 1, 5, 'Computer'),
	(1, 9, 2, 0, 'English');
INSERT INTO public.timetable VALUES
	(1, 9, 2, 1, 'Hindi'),
	(1, 9, 2, 2, 'Maths'),
	(1, 9, 2, 3, 'EVS'),
	(1, 9, 2, 4, 'Computer'),
	(1, 9, 2, 5, 'English'),
	(1, 9, 3, 0, 'Hindi'),
	(1, 9, 3, 1, 'Maths'),
	(1, 9, 3, 2, 'EVS'),
	(1, 9, 3, 3, 'Computer'),
	(1, 9, 3, 4, 'English'),
	(1, 9, 3, 5, 'Hindi'),
	(1, 9, 4, 0, 'Maths'),
	(1, 9, 4, 1, 'EVS'),
	(1, 9, 4, 2, 'Computer'),
	(1, 9, 4, 3, 'English'),
	(1, 9, 4, 4, 'Hindi'),
	(1, 9, 4, 5, 'Maths'),
	(1, 9, 5, 0, 'EVS'),
	(1, 9, 5, 1, 'Computer'),
	(1, 9, 5, 2, 'English'),
	(1, 9, 5, 3, 'Hindi'),
	(1, 9, 5, 4, 'Maths'),
	(1, 9, 5, 5, 'EVS'),
	(1, 1, 0, 0, 'Hindi');


--
-- Data for Name: transport_assign; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.transport_assign VALUES
	(1, 1),
	(5, 2),
	(9, 3),
	(13, 1),
	(17, 2),
	(21, 3),
	(25, 1),
	(29, 2),
	(33, 3),
	(37, 1),
	(41, 2),
	(45, 3),
	(49, 1),
	(53, 2),
	(57, 3),
	(61, 1),
	(65, 2),
	(69, 3),
	(73, 1),
	(77, 2),
	(81, 3),
	(85, 1),
	(89, 2);


--
-- Data for Name: transport_routes; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.transport_routes VALUES
	(1, 1, 'Route 1: North colony', 'Bus 1', 'Ramesh (sample)', 'Green Park, Lake View, Market Road'),
	(2, 1, 'Route 2: Station side', 'Bus 2', 'Suresh (sample)', 'Station Gate, Civil Lines, Temple Square'),
	(3, 1, 'Route 3: Highway', 'Bus 3', 'Mahesh (sample)', 'Toll Plaza, Industrial Area, New Township');


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.users VALUES
	(1, 1, 'admin@school.local', 'School Admin', '$2b$10$CZfrdU1GGDE./I.BnAep/.gxCBmTSwEHlHHxDouavtUNJ9sQekjp2', 'admin', true, NULL),
	(3, 1, 'parent@school.local', 'Demo Parent', '$2b$10$CZfrdU1GGDE./I.BnAep/.gxCBmTSwEHlHHxDouavtUNJ9sQekjp2', 'parent', true, NULL),
	(5, NULL, 'owner@platform.local', 'Platform Owner', '$2b$10$CZfrdU1GGDE./I.BnAep/.gxCBmTSwEHlHHxDouavtUNJ9sQekjp2', 'owner', true, NULL),
	(2, 1, 'teacher@school.local', 'Class Teacher', '$2b$10$CZfrdU1GGDE./I.BnAep/.gxCBmTSwEHlHHxDouavtUNJ9sQekjp2', 'teacher', true, 4),
	(7, 1, 'maths@school.local', 'Maths Subject Teacher', '$2b$10$CZfrdU1GGDE./I.BnAep/.gxCBmTSwEHlHHxDouavtUNJ9sQekjp2', 'teacher', true, 10),
	(8, 1, 'english@school.local', 'English and Hindi Subject Teacher', '$2b$10$CZfrdU1GGDE./I.BnAep/.gxCBmTSwEHlHHxDouavtUNJ9sQekjp2', 'teacher', true, 11),
	(9, 3, 'admin@greenfield.local', 'Greenfield Admin', '$2b$10$CZfrdU1GGDE./I.BnAep/.gxCBmTSwEHlHHxDouavtUNJ9sQekjp2', 'admin', true, NULL),
	(11, 3, 'science@greenfield.local', 'Imran Ali (subject teacher)', '$2b$10$CZfrdU1GGDE./I.BnAep/.gxCBmTSwEHlHHxDouavtUNJ9sQekjp2', 'teacher', true, 14),
	(10, 3, 'classteacher@greenfield.local', 'Kavita Rao (class teacher, Nursery)', '$2b$10$CZfrdU1GGDE./I.BnAep/.gxCBmTSwEHlHHxDouavtUNJ9sQekjp2', 'teacher', true, 15),
	(12, 3, 'parent@greenfield.local', 'Meena Verma', '$2b$10$CZfrdU1GGDE./I.BnAep/.gxCBmTSwEHlHHxDouavtUNJ9sQekjp2', 'parent', true, NULL);


--
-- Name: admissions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.admissions_id_seq', 15, true);


--
-- Name: bio_devices_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.bio_devices_id_seq', 4, true);


--
-- Name: bio_punches_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.bio_punches_id_seq', 4, true);


--
-- Name: canteen_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.canteen_items_id_seq', 12, true);


--
-- Name: canteen_ledger_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.canteen_ledger_id_seq', 289, true);


--
-- Name: certificates_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.certificates_id_seq', 9, true);


--
-- Name: classes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.classes_id_seq', 30, true);


--
-- Name: concessions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.concessions_id_seq', 10, true);


--
-- Name: custom_fields_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.custom_fields_id_seq', 4, true);


--
-- Name: diary_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.diary_id_seq', 3, true);


--
-- Name: drivers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.drivers_id_seq', 4, true);


--
-- Name: events_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.events_id_seq', 41, true);


--
-- Name: exams_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.exams_id_seq', 7, true);


--
-- Name: fee_heads_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.fee_heads_id_seq', 6, true);


--
-- Name: gate_authorised_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.gate_authorised_id_seq', 41, true);


--
-- Name: gate_passes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.gate_passes_id_seq', 7, true);


--
-- Name: gate_pickups_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.gate_pickups_id_seq', 12, true);


--
-- Name: gate_visitors_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.gate_visitors_id_seq', 17, true);


--
-- Name: health_vaccines_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.health_vaccines_id_seq', 380, true);


--
-- Name: health_visits_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.health_visits_id_seq', 21, true);


--
-- Name: homework_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.homework_id_seq', 1, false);


--
-- Name: hostel_rooms_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.hostel_rooms_id_seq', 6, true);


--
-- Name: inventory_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.inventory_id_seq', 6, true);


--
-- Name: learn_behaviour_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.learn_behaviour_id_seq', 20, true);


--
-- Name: learn_house_points_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.learn_house_points_id_seq', 14, true);


--
-- Name: learn_houses_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.learn_houses_id_seq', 8, true);


--
-- Name: learn_material_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.learn_material_id_seq', 19, true);


--
-- Name: leave_requests_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.leave_requests_id_seq', 10, true);


--
-- Name: library_books_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.library_books_id_seq', 12, true);


--
-- Name: library_issues_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.library_issues_id_seq', 13, true);


--
-- Name: msg_messages_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.msg_messages_id_seq', 14, true);


--
-- Name: msg_threads_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.msg_threads_id_seq', 6, true);


--
-- Name: notices_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.notices_id_seq', 3, true);


--
-- Name: notifications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.notifications_id_seq', 1, false);


--
-- Name: payments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.payments_id_seq', 3, true);


--
-- Name: ptm_days_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.ptm_days_id_seq', 2, true);


--
-- Name: ptm_slots_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.ptm_slots_id_seq', 168, true);


--
-- Name: rc_scale_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.rc_scale_id_seq', 48, true);


--
-- Name: receipts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.receipts_id_seq', 131, true);


--
-- Name: schools_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.schools_id_seq', 3, true);


--
-- Name: sl_requests_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.sl_requests_id_seq', 21, true);


--
-- Name: sl_subs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.sl_subs_id_seq', 1, true);


--
-- Name: sl_types_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.sl_types_id_seq', 12, true);


--
-- Name: staff_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.staff_id_seq', 18, true);


--
-- Name: students_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.students_id_seq', 147, true);


--
-- Name: subjects_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.subjects_id_seq', 11, true);


--
-- Name: transport_routes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.transport_routes_id_seq', 3, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.users_id_seq', 12, true);


--
-- Name: admissions admissions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.admissions
    ADD CONSTRAINT admissions_pkey PRIMARY KEY (id);


--
-- Name: attendance attendance_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.attendance
    ADD CONSTRAINT attendance_pkey PRIMARY KEY (student_id, day);


--
-- Name: bio_devices bio_devices_api_key_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bio_devices
    ADD CONSTRAINT bio_devices_api_key_key UNIQUE (api_key);


--
-- Name: bio_devices bio_devices_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bio_devices
    ADD CONSTRAINT bio_devices_pkey PRIMARY KEY (id);


--
-- Name: bio_punches bio_punches_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bio_punches
    ADD CONSTRAINT bio_punches_pkey PRIMARY KEY (id);


--
-- Name: canteen_items canteen_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.canteen_items
    ADD CONSTRAINT canteen_items_pkey PRIMARY KEY (id);


--
-- Name: canteen_items canteen_items_school_id_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.canteen_items
    ADD CONSTRAINT canteen_items_school_id_name_key UNIQUE (school_id, name);


--
-- Name: canteen_ledger canteen_ledger_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.canteen_ledger
    ADD CONSTRAINT canteen_ledger_pkey PRIMARY KEY (id);


--
-- Name: canteen_wallets canteen_wallets_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.canteen_wallets
    ADD CONSTRAINT canteen_wallets_pkey PRIMARY KEY (student_id);


--
-- Name: certificates certificates_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.certificates
    ADD CONSTRAINT certificates_pkey PRIMARY KEY (id);


--
-- Name: certificates certificates_school_id_no_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.certificates
    ADD CONSTRAINT certificates_school_id_no_key UNIQUE (school_id, no);


--
-- Name: classes classes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.classes
    ADD CONSTRAINT classes_pkey PRIMARY KEY (id);


--
-- Name: classes classes_school_id_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.classes
    ADD CONSTRAINT classes_school_id_name_key UNIQUE (school_id, name);


--
-- Name: concessions concessions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.concessions
    ADD CONSTRAINT concessions_pkey PRIMARY KEY (id);


--
-- Name: custom_fields custom_fields_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.custom_fields
    ADD CONSTRAINT custom_fields_pkey PRIMARY KEY (id);


--
-- Name: custom_fields custom_fields_school_id_entity_key_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.custom_fields
    ADD CONSTRAINT custom_fields_school_id_entity_key_key UNIQUE (school_id, entity, key);


--
-- Name: diary diary_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.diary
    ADD CONSTRAINT diary_pkey PRIMARY KEY (id);


--
-- Name: driver_location driver_location_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.driver_location
    ADD CONSTRAINT driver_location_pkey PRIMARY KEY (driver_id);


--
-- Name: drivers drivers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.drivers
    ADD CONSTRAINT drivers_pkey PRIMARY KEY (id);


--
-- Name: drivers drivers_track_key_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.drivers
    ADD CONSTRAINT drivers_track_key_key UNIQUE (track_key);


--
-- Name: events events_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.events
    ADD CONSTRAINT events_pkey PRIMARY KEY (id);


--
-- Name: exams exams_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exams
    ADD CONSTRAINT exams_pkey PRIMARY KEY (id);


--
-- Name: exams exams_school_id_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exams
    ADD CONSTRAINT exams_school_id_name_key UNIQUE (school_id, name);


--
-- Name: fee_amounts fee_amounts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.fee_amounts
    ADD CONSTRAINT fee_amounts_pkey PRIMARY KEY (head_id, class_id);


--
-- Name: fee_heads fee_heads_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.fee_heads
    ADD CONSTRAINT fee_heads_pkey PRIMARY KEY (id);


--
-- Name: fee_heads fee_heads_school_id_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.fee_heads
    ADD CONSTRAINT fee_heads_school_id_name_key UNIQUE (school_id, name);


--
-- Name: fine_rules fine_rules_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.fine_rules
    ADD CONSTRAINT fine_rules_pkey PRIMARY KEY (school_id);


--
-- Name: gate_authorised gate_authorised_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gate_authorised
    ADD CONSTRAINT gate_authorised_pkey PRIMARY KEY (id);


--
-- Name: gate_passes gate_passes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gate_passes
    ADD CONSTRAINT gate_passes_pkey PRIMARY KEY (id);


--
-- Name: gate_pickups gate_pickups_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gate_pickups
    ADD CONSTRAINT gate_pickups_pkey PRIMARY KEY (id);


--
-- Name: gate_visitors gate_visitors_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gate_visitors
    ADD CONSTRAINT gate_visitors_pkey PRIMARY KEY (id);


--
-- Name: health_records health_records_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.health_records
    ADD CONSTRAINT health_records_pkey PRIMARY KEY (student_id);


--
-- Name: health_vaccines health_vaccines_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.health_vaccines
    ADD CONSTRAINT health_vaccines_pkey PRIMARY KEY (id);


--
-- Name: health_visits health_visits_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.health_visits
    ADD CONSTRAINT health_visits_pkey PRIMARY KEY (id);


--
-- Name: homework homework_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.homework
    ADD CONSTRAINT homework_pkey PRIMARY KEY (id);


--
-- Name: hostel_alloc hostel_alloc_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.hostel_alloc
    ADD CONSTRAINT hostel_alloc_pkey PRIMARY KEY (student_id);


--
-- Name: hostel_rooms hostel_rooms_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.hostel_rooms
    ADD CONSTRAINT hostel_rooms_pkey PRIMARY KEY (id);


--
-- Name: hostel_rooms hostel_rooms_school_id_no_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.hostel_rooms
    ADD CONSTRAINT hostel_rooms_school_id_no_key UNIQUE (school_id, no);


--
-- Name: inventory inventory_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventory
    ADD CONSTRAINT inventory_pkey PRIMARY KEY (id);


--
-- Name: learn_behaviour learn_behaviour_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.learn_behaviour
    ADD CONSTRAINT learn_behaviour_pkey PRIMARY KEY (id);


--
-- Name: learn_house_members learn_house_members_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.learn_house_members
    ADD CONSTRAINT learn_house_members_pkey PRIMARY KEY (student_id);


--
-- Name: learn_house_points learn_house_points_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.learn_house_points
    ADD CONSTRAINT learn_house_points_pkey PRIMARY KEY (id);


--
-- Name: learn_houses learn_houses_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.learn_houses
    ADD CONSTRAINT learn_houses_pkey PRIMARY KEY (id);


--
-- Name: learn_houses learn_houses_school_id_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.learn_houses
    ADD CONSTRAINT learn_houses_school_id_name_key UNIQUE (school_id, name);


--
-- Name: learn_material learn_material_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.learn_material
    ADD CONSTRAINT learn_material_pkey PRIMARY KEY (id);


--
-- Name: leave_requests leave_requests_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.leave_requests
    ADD CONSTRAINT leave_requests_pkey PRIMARY KEY (id);


--
-- Name: library_books library_books_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.library_books
    ADD CONSTRAINT library_books_pkey PRIMARY KEY (id);


--
-- Name: library_issues library_issues_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.library_issues
    ADD CONSTRAINT library_issues_pkey PRIMARY KEY (id);


--
-- Name: marks marks_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.marks
    ADD CONSTRAINT marks_pkey PRIMARY KEY (exam_id, student_id, subject_id);


--
-- Name: msg_messages msg_messages_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.msg_messages
    ADD CONSTRAINT msg_messages_pkey PRIMARY KEY (id);


--
-- Name: msg_threads msg_threads_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.msg_threads
    ADD CONSTRAINT msg_threads_pkey PRIMARY KEY (id);


--
-- Name: notices notices_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notices
    ADD CONSTRAINT notices_pkey PRIMARY KEY (id);


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


--
-- Name: parent_students parent_students_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.parent_students
    ADD CONSTRAINT parent_students_pkey PRIMARY KEY (user_id, student_id);


--
-- Name: payments payments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_pkey PRIMARY KEY (id);


--
-- Name: payroll payroll_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payroll
    ADD CONSTRAINT payroll_pkey PRIMARY KEY (staff_id, month);


--
-- Name: photos photos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.photos
    ADD CONSTRAINT photos_pkey PRIMARY KEY (school_id, entity, ref_id);


--
-- Name: ptm_days ptm_days_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ptm_days
    ADD CONSTRAINT ptm_days_pkey PRIMARY KEY (id);


--
-- Name: ptm_slots ptm_slots_day_id_staff_id_starts_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ptm_slots
    ADD CONSTRAINT ptm_slots_day_id_staff_id_starts_key UNIQUE (day_id, staff_id, starts);


--
-- Name: ptm_slots ptm_slots_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ptm_slots
    ADD CONSTRAINT ptm_slots_pkey PRIMARY KEY (id);


--
-- Name: rc_remarks rc_remarks_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rc_remarks
    ADD CONSTRAINT rc_remarks_pkey PRIMARY KEY (exam_id, student_id);


--
-- Name: rc_scale rc_scale_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rc_scale
    ADD CONSTRAINT rc_scale_pkey PRIMARY KEY (id);


--
-- Name: rc_scale rc_scale_school_id_grade_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rc_scale
    ADD CONSTRAINT rc_scale_school_id_grade_key UNIQUE (school_id, grade);


--
-- Name: rc_settings rc_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rc_settings
    ADD CONSTRAINT rc_settings_pkey PRIMARY KEY (school_id);


--
-- Name: receipt_months receipt_months_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.receipt_months
    ADD CONSTRAINT receipt_months_pkey PRIMARY KEY (student_id, month);


--
-- Name: receipts receipts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.receipts
    ADD CONSTRAINT receipts_pkey PRIMARY KEY (id);


--
-- Name: receipts receipts_school_id_no_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.receipts
    ADD CONSTRAINT receipts_school_id_no_key UNIQUE (school_id, no);


--
-- Name: schema_migrations schema_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.schema_migrations
    ADD CONSTRAINT schema_migrations_pkey PRIMARY KEY (name);


--
-- Name: schools schools_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.schools
    ADD CONSTRAINT schools_pkey PRIMARY KEY (id);


--
-- Name: sl_requests sl_requests_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sl_requests
    ADD CONSTRAINT sl_requests_pkey PRIMARY KEY (id);


--
-- Name: sl_subs sl_subs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sl_subs
    ADD CONSTRAINT sl_subs_pkey PRIMARY KEY (id);


--
-- Name: sl_subs sl_subs_school_id_day_period_class_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sl_subs
    ADD CONSTRAINT sl_subs_school_id_day_period_class_id_key UNIQUE (school_id, day, period, class_id);


--
-- Name: sl_types sl_types_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sl_types
    ADD CONSTRAINT sl_types_pkey PRIMARY KEY (id);


--
-- Name: sl_types sl_types_school_id_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sl_types
    ADD CONSTRAINT sl_types_school_id_name_key UNIQUE (school_id, name);


--
-- Name: staff_attendance staff_attendance_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.staff_attendance
    ADD CONSTRAINT staff_attendance_pkey PRIMARY KEY (staff_id, day);


--
-- Name: staff staff_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.staff
    ADD CONSTRAINT staff_pkey PRIMARY KEY (id);


--
-- Name: students students_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.students
    ADD CONSTRAINT students_pkey PRIMARY KEY (id);


--
-- Name: students students_school_id_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.students
    ADD CONSTRAINT students_school_id_code_key UNIQUE (school_id, code);


--
-- Name: subjects subjects_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.subjects
    ADD CONSTRAINT subjects_pkey PRIMARY KEY (id);


--
-- Name: subjects subjects_school_id_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.subjects
    ADD CONSTRAINT subjects_school_id_name_key UNIQUE (school_id, name);


--
-- Name: teaching teaching_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.teaching
    ADD CONSTRAINT teaching_pkey PRIMARY KEY (staff_id, class_id, subject_id);


--
-- Name: timetable timetable_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.timetable
    ADD CONSTRAINT timetable_pkey PRIMARY KEY (class_id, day, period);


--
-- Name: transport_assign transport_assign_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.transport_assign
    ADD CONSTRAINT transport_assign_pkey PRIMARY KEY (student_id);


--
-- Name: transport_routes transport_routes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.transport_routes
    ADD CONSTRAINT transport_routes_pkey PRIMARY KEY (id);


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
-- Name: canteen_ledger_st; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX canteen_ledger_st ON public.canteen_ledger USING btree (school_id, student_id, id);


--
-- Name: concessions_student; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX concessions_student ON public.concessions USING btree (school_id, student_id);


--
-- Name: diary_class; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX diary_class ON public.diary USING btree (school_id, class_id, id DESC);


--
-- Name: events_school_day; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX events_school_day ON public.events USING btree (school_id, start_day);


--
-- Name: gate_authorised_student; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX gate_authorised_student ON public.gate_authorised USING btree (school_id, student_id);


--
-- Name: gate_passes_school; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX gate_passes_school ON public.gate_passes USING btree (school_id, pass_date DESC);


--
-- Name: gate_pickups_school; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX gate_pickups_school ON public.gate_pickups USING btree (school_id, at DESC);


--
-- Name: gate_visitors_school; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX gate_visitors_school ON public.gate_visitors USING btree (school_id, in_time DESC);


--
-- Name: health_vaccines_st; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX health_vaccines_st ON public.health_vaccines USING btree (school_id, student_id);


--
-- Name: health_visits_st; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX health_visits_st ON public.health_visits USING btree (school_id, student_id);


--
-- Name: leave_school_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX leave_school_status ON public.leave_requests USING btree (school_id, status);


--
-- Name: msg_messages_thread; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX msg_messages_thread ON public.msg_messages USING btree (thread_id, id);


--
-- Name: msg_threads_school; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX msg_threads_school ON public.msg_threads USING btree (school_id, last_at);


--
-- Name: notifications_school; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX notifications_school ON public.notifications USING btree (school_id, id DESC);


--
-- Name: sl_requests_school; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX sl_requests_school ON public.sl_requests USING btree (school_id, from_day);


--
-- Name: students_class; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX students_class ON public.students USING btree (school_id, class_id);


--
-- Name: admissions admissions_class_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.admissions
    ADD CONSTRAINT admissions_class_id_fkey FOREIGN KEY (class_id) REFERENCES public.classes(id);


--
-- Name: admissions admissions_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.admissions
    ADD CONSTRAINT admissions_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: admissions admissions_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.admissions
    ADD CONSTRAINT admissions_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id);


--
-- Name: attendance attendance_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.attendance
    ADD CONSTRAINT attendance_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: attendance attendance_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.attendance
    ADD CONSTRAINT attendance_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE CASCADE;


--
-- Name: bio_devices bio_devices_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bio_devices
    ADD CONSTRAINT bio_devices_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: bio_punches bio_punches_device_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bio_punches
    ADD CONSTRAINT bio_punches_device_id_fkey FOREIGN KEY (device_id) REFERENCES public.bio_devices(id) ON DELETE SET NULL;


--
-- Name: bio_punches bio_punches_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bio_punches
    ADD CONSTRAINT bio_punches_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: canteen_items canteen_items_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.canteen_items
    ADD CONSTRAINT canteen_items_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: canteen_ledger canteen_ledger_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.canteen_ledger
    ADD CONSTRAINT canteen_ledger_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: canteen_ledger canteen_ledger_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.canteen_ledger
    ADD CONSTRAINT canteen_ledger_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE CASCADE;


--
-- Name: canteen_wallets canteen_wallets_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.canteen_wallets
    ADD CONSTRAINT canteen_wallets_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: canteen_wallets canteen_wallets_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.canteen_wallets
    ADD CONSTRAINT canteen_wallets_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE CASCADE;


--
-- Name: certificates certificates_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.certificates
    ADD CONSTRAINT certificates_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: certificates certificates_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.certificates
    ADD CONSTRAINT certificates_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id);


--
-- Name: classes classes_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.classes
    ADD CONSTRAINT classes_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: classes classes_teacher_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.classes
    ADD CONSTRAINT classes_teacher_id_fkey FOREIGN KEY (teacher_id) REFERENCES public.staff(id) ON DELETE SET NULL;


--
-- Name: concessions concessions_head_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.concessions
    ADD CONSTRAINT concessions_head_id_fkey FOREIGN KEY (head_id) REFERENCES public.fee_heads(id) ON DELETE CASCADE;


--
-- Name: concessions concessions_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.concessions
    ADD CONSTRAINT concessions_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: concessions concessions_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.concessions
    ADD CONSTRAINT concessions_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE CASCADE;


--
-- Name: custom_fields custom_fields_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.custom_fields
    ADD CONSTRAINT custom_fields_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id) ON DELETE CASCADE;


--
-- Name: diary diary_class_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.diary
    ADD CONSTRAINT diary_class_id_fkey FOREIGN KEY (class_id) REFERENCES public.classes(id) ON DELETE CASCADE;


--
-- Name: diary diary_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.diary
    ADD CONSTRAINT diary_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id) ON DELETE CASCADE;


--
-- Name: diary diary_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.diary
    ADD CONSTRAINT diary_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE CASCADE;


--
-- Name: diary diary_subject_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.diary
    ADD CONSTRAINT diary_subject_id_fkey FOREIGN KEY (subject_id) REFERENCES public.subjects(id) ON DELETE SET NULL;


--
-- Name: diary diary_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.diary
    ADD CONSTRAINT diary_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: driver_location driver_location_driver_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.driver_location
    ADD CONSTRAINT driver_location_driver_id_fkey FOREIGN KEY (driver_id) REFERENCES public.drivers(id) ON DELETE CASCADE;


--
-- Name: drivers drivers_route_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.drivers
    ADD CONSTRAINT drivers_route_id_fkey FOREIGN KEY (route_id) REFERENCES public.transport_routes(id) ON DELETE SET NULL;


--
-- Name: drivers drivers_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.drivers
    ADD CONSTRAINT drivers_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: events events_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.events
    ADD CONSTRAINT events_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: exams exams_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exams
    ADD CONSTRAINT exams_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: fee_amounts fee_amounts_class_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.fee_amounts
    ADD CONSTRAINT fee_amounts_class_id_fkey FOREIGN KEY (class_id) REFERENCES public.classes(id) ON DELETE CASCADE;


--
-- Name: fee_amounts fee_amounts_head_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.fee_amounts
    ADD CONSTRAINT fee_amounts_head_id_fkey FOREIGN KEY (head_id) REFERENCES public.fee_heads(id) ON DELETE CASCADE;


--
-- Name: fee_heads fee_heads_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.fee_heads
    ADD CONSTRAINT fee_heads_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: fine_rules fine_rules_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.fine_rules
    ADD CONSTRAINT fine_rules_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: gate_authorised gate_authorised_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gate_authorised
    ADD CONSTRAINT gate_authorised_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: gate_authorised gate_authorised_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gate_authorised
    ADD CONSTRAINT gate_authorised_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE CASCADE;


--
-- Name: gate_passes gate_passes_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gate_passes
    ADD CONSTRAINT gate_passes_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: gate_passes gate_passes_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gate_passes
    ADD CONSTRAINT gate_passes_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE CASCADE;


--
-- Name: gate_pickups gate_pickups_authorised_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gate_pickups
    ADD CONSTRAINT gate_pickups_authorised_id_fkey FOREIGN KEY (authorised_id) REFERENCES public.gate_authorised(id) ON DELETE SET NULL;


--
-- Name: gate_pickups gate_pickups_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gate_pickups
    ADD CONSTRAINT gate_pickups_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: gate_pickups gate_pickups_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gate_pickups
    ADD CONSTRAINT gate_pickups_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE CASCADE;


--
-- Name: gate_visitors gate_visitors_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gate_visitors
    ADD CONSTRAINT gate_visitors_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: health_records health_records_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.health_records
    ADD CONSTRAINT health_records_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: health_records health_records_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.health_records
    ADD CONSTRAINT health_records_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE CASCADE;


--
-- Name: health_vaccines health_vaccines_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.health_vaccines
    ADD CONSTRAINT health_vaccines_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: health_vaccines health_vaccines_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.health_vaccines
    ADD CONSTRAINT health_vaccines_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE CASCADE;


--
-- Name: health_visits health_visits_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.health_visits
    ADD CONSTRAINT health_visits_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: health_visits health_visits_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.health_visits
    ADD CONSTRAINT health_visits_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE CASCADE;


--
-- Name: homework homework_class_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.homework
    ADD CONSTRAINT homework_class_id_fkey FOREIGN KEY (class_id) REFERENCES public.classes(id) ON DELETE CASCADE;


--
-- Name: homework homework_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.homework
    ADD CONSTRAINT homework_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: hostel_alloc hostel_alloc_room_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.hostel_alloc
    ADD CONSTRAINT hostel_alloc_room_id_fkey FOREIGN KEY (room_id) REFERENCES public.hostel_rooms(id) ON DELETE CASCADE;


--
-- Name: hostel_alloc hostel_alloc_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.hostel_alloc
    ADD CONSTRAINT hostel_alloc_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE CASCADE;


--
-- Name: hostel_rooms hostel_rooms_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.hostel_rooms
    ADD CONSTRAINT hostel_rooms_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: inventory inventory_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventory
    ADD CONSTRAINT inventory_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: learn_behaviour learn_behaviour_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.learn_behaviour
    ADD CONSTRAINT learn_behaviour_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: learn_behaviour learn_behaviour_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.learn_behaviour
    ADD CONSTRAINT learn_behaviour_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE CASCADE;


--
-- Name: learn_house_members learn_house_members_house_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.learn_house_members
    ADD CONSTRAINT learn_house_members_house_id_fkey FOREIGN KEY (house_id) REFERENCES public.learn_houses(id) ON DELETE CASCADE;


--
-- Name: learn_house_members learn_house_members_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.learn_house_members
    ADD CONSTRAINT learn_house_members_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: learn_house_members learn_house_members_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.learn_house_members
    ADD CONSTRAINT learn_house_members_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE CASCADE;


--
-- Name: learn_house_points learn_house_points_house_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.learn_house_points
    ADD CONSTRAINT learn_house_points_house_id_fkey FOREIGN KEY (house_id) REFERENCES public.learn_houses(id) ON DELETE CASCADE;


--
-- Name: learn_house_points learn_house_points_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.learn_house_points
    ADD CONSTRAINT learn_house_points_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: learn_house_points learn_house_points_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.learn_house_points
    ADD CONSTRAINT learn_house_points_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE SET NULL;


--
-- Name: learn_houses learn_houses_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.learn_houses
    ADD CONSTRAINT learn_houses_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: learn_material learn_material_class_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.learn_material
    ADD CONSTRAINT learn_material_class_id_fkey FOREIGN KEY (class_id) REFERENCES public.classes(id) ON DELETE CASCADE;


--
-- Name: learn_material learn_material_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.learn_material
    ADD CONSTRAINT learn_material_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: learn_material learn_material_subject_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.learn_material
    ADD CONSTRAINT learn_material_subject_id_fkey FOREIGN KEY (subject_id) REFERENCES public.subjects(id) ON DELETE SET NULL;


--
-- Name: leave_requests leave_requests_decided_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.leave_requests
    ADD CONSTRAINT leave_requests_decided_by_fkey FOREIGN KEY (decided_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: leave_requests leave_requests_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.leave_requests
    ADD CONSTRAINT leave_requests_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: leave_requests leave_requests_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.leave_requests
    ADD CONSTRAINT leave_requests_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE CASCADE;


--
-- Name: leave_requests leave_requests_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.leave_requests
    ADD CONSTRAINT leave_requests_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: library_books library_books_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.library_books
    ADD CONSTRAINT library_books_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: library_issues library_issues_book_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.library_issues
    ADD CONSTRAINT library_issues_book_id_fkey FOREIGN KEY (book_id) REFERENCES public.library_books(id);


--
-- Name: library_issues library_issues_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.library_issues
    ADD CONSTRAINT library_issues_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: library_issues library_issues_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.library_issues
    ADD CONSTRAINT library_issues_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id);


--
-- Name: marks marks_exam_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.marks
    ADD CONSTRAINT marks_exam_id_fkey FOREIGN KEY (exam_id) REFERENCES public.exams(id) ON DELETE CASCADE;


--
-- Name: marks marks_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.marks
    ADD CONSTRAINT marks_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE CASCADE;


--
-- Name: marks marks_subject_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.marks
    ADD CONSTRAINT marks_subject_id_fkey FOREIGN KEY (subject_id) REFERENCES public.subjects(id) ON DELETE CASCADE;


--
-- Name: msg_messages msg_messages_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.msg_messages
    ADD CONSTRAINT msg_messages_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: msg_messages msg_messages_thread_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.msg_messages
    ADD CONSTRAINT msg_messages_thread_id_fkey FOREIGN KEY (thread_id) REFERENCES public.msg_threads(id) ON DELETE CASCADE;


--
-- Name: msg_threads msg_threads_parent_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.msg_threads
    ADD CONSTRAINT msg_threads_parent_user_id_fkey FOREIGN KEY (parent_user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: msg_threads msg_threads_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.msg_threads
    ADD CONSTRAINT msg_threads_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: msg_threads msg_threads_staff_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.msg_threads
    ADD CONSTRAINT msg_threads_staff_id_fkey FOREIGN KEY (staff_id) REFERENCES public.staff(id) ON DELETE SET NULL;


--
-- Name: msg_threads msg_threads_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.msg_threads
    ADD CONSTRAINT msg_threads_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE CASCADE;


--
-- Name: notices notices_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notices
    ADD CONSTRAINT notices_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: notifications notifications_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id) ON DELETE CASCADE;


--
-- Name: notifications notifications_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE SET NULL;


--
-- Name: parent_students parent_students_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.parent_students
    ADD CONSTRAINT parent_students_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE CASCADE;


--
-- Name: parent_students parent_students_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.parent_students
    ADD CONSTRAINT parent_students_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: payments payments_receipt_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_receipt_id_fkey FOREIGN KEY (receipt_id) REFERENCES public.receipts(id);


--
-- Name: payments payments_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: payments payments_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id);


--
-- Name: payments payments_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: payroll payroll_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payroll
    ADD CONSTRAINT payroll_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: payroll payroll_staff_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payroll
    ADD CONSTRAINT payroll_staff_id_fkey FOREIGN KEY (staff_id) REFERENCES public.staff(id) ON DELETE CASCADE;


--
-- Name: photos photos_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.photos
    ADD CONSTRAINT photos_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: ptm_days ptm_days_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ptm_days
    ADD CONSTRAINT ptm_days_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: ptm_slots ptm_slots_day_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ptm_slots
    ADD CONSTRAINT ptm_slots_day_id_fkey FOREIGN KEY (day_id) REFERENCES public.ptm_days(id) ON DELETE CASCADE;


--
-- Name: ptm_slots ptm_slots_parent_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ptm_slots
    ADD CONSTRAINT ptm_slots_parent_user_id_fkey FOREIGN KEY (parent_user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: ptm_slots ptm_slots_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ptm_slots
    ADD CONSTRAINT ptm_slots_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: ptm_slots ptm_slots_staff_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ptm_slots
    ADD CONSTRAINT ptm_slots_staff_id_fkey FOREIGN KEY (staff_id) REFERENCES public.staff(id) ON DELETE CASCADE;


--
-- Name: ptm_slots ptm_slots_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ptm_slots
    ADD CONSTRAINT ptm_slots_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE SET NULL;


--
-- Name: rc_remarks rc_remarks_exam_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rc_remarks
    ADD CONSTRAINT rc_remarks_exam_id_fkey FOREIGN KEY (exam_id) REFERENCES public.exams(id) ON DELETE CASCADE;


--
-- Name: rc_remarks rc_remarks_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rc_remarks
    ADD CONSTRAINT rc_remarks_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: rc_remarks rc_remarks_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rc_remarks
    ADD CONSTRAINT rc_remarks_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE CASCADE;


--
-- Name: rc_scale rc_scale_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rc_scale
    ADD CONSTRAINT rc_scale_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: rc_settings rc_settings_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rc_settings
    ADD CONSTRAINT rc_settings_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: receipt_months receipt_months_receipt_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.receipt_months
    ADD CONSTRAINT receipt_months_receipt_id_fkey FOREIGN KEY (receipt_id) REFERENCES public.receipts(id) ON DELETE CASCADE;


--
-- Name: receipt_months receipt_months_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.receipt_months
    ADD CONSTRAINT receipt_months_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id);


--
-- Name: receipts receipts_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.receipts
    ADD CONSTRAINT receipts_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: receipts receipts_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.receipts
    ADD CONSTRAINT receipts_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id);


--
-- Name: sl_requests sl_requests_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sl_requests
    ADD CONSTRAINT sl_requests_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: sl_requests sl_requests_staff_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sl_requests
    ADD CONSTRAINT sl_requests_staff_id_fkey FOREIGN KEY (staff_id) REFERENCES public.staff(id) ON DELETE CASCADE;


--
-- Name: sl_requests sl_requests_type_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sl_requests
    ADD CONSTRAINT sl_requests_type_id_fkey FOREIGN KEY (type_id) REFERENCES public.sl_types(id) ON DELETE CASCADE;


--
-- Name: sl_subs sl_subs_absent_staff_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sl_subs
    ADD CONSTRAINT sl_subs_absent_staff_id_fkey FOREIGN KEY (absent_staff_id) REFERENCES public.staff(id) ON DELETE CASCADE;


--
-- Name: sl_subs sl_subs_class_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sl_subs
    ADD CONSTRAINT sl_subs_class_id_fkey FOREIGN KEY (class_id) REFERENCES public.classes(id) ON DELETE CASCADE;


--
-- Name: sl_subs sl_subs_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sl_subs
    ADD CONSTRAINT sl_subs_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: sl_subs sl_subs_sub_staff_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sl_subs
    ADD CONSTRAINT sl_subs_sub_staff_id_fkey FOREIGN KEY (sub_staff_id) REFERENCES public.staff(id) ON DELETE CASCADE;


--
-- Name: sl_types sl_types_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sl_types
    ADD CONSTRAINT sl_types_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: staff_attendance staff_attendance_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.staff_attendance
    ADD CONSTRAINT staff_attendance_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: staff_attendance staff_attendance_staff_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.staff_attendance
    ADD CONSTRAINT staff_attendance_staff_id_fkey FOREIGN KEY (staff_id) REFERENCES public.staff(id) ON DELETE CASCADE;


--
-- Name: staff staff_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.staff
    ADD CONSTRAINT staff_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: students students_class_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.students
    ADD CONSTRAINT students_class_id_fkey FOREIGN KEY (class_id) REFERENCES public.classes(id);


--
-- Name: students students_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.students
    ADD CONSTRAINT students_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: subjects subjects_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.subjects
    ADD CONSTRAINT subjects_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: teaching teaching_class_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.teaching
    ADD CONSTRAINT teaching_class_id_fkey FOREIGN KEY (class_id) REFERENCES public.classes(id) ON DELETE CASCADE;


--
-- Name: teaching teaching_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.teaching
    ADD CONSTRAINT teaching_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id) ON DELETE CASCADE;


--
-- Name: teaching teaching_staff_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.teaching
    ADD CONSTRAINT teaching_staff_id_fkey FOREIGN KEY (staff_id) REFERENCES public.staff(id) ON DELETE CASCADE;


--
-- Name: teaching teaching_subject_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.teaching
    ADD CONSTRAINT teaching_subject_id_fkey FOREIGN KEY (subject_id) REFERENCES public.subjects(id) ON DELETE CASCADE;


--
-- Name: timetable timetable_class_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.timetable
    ADD CONSTRAINT timetable_class_id_fkey FOREIGN KEY (class_id) REFERENCES public.classes(id) ON DELETE CASCADE;


--
-- Name: timetable timetable_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.timetable
    ADD CONSTRAINT timetable_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: transport_assign transport_assign_route_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.transport_assign
    ADD CONSTRAINT transport_assign_route_id_fkey FOREIGN KEY (route_id) REFERENCES public.transport_routes(id) ON DELETE CASCADE;


--
-- Name: transport_assign transport_assign_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.transport_assign
    ADD CONSTRAINT transport_assign_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE CASCADE;


--
-- Name: transport_routes transport_routes_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.transport_routes
    ADD CONSTRAINT transport_routes_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: users users_school_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.schools(id);


--
-- Name: users users_staff_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_staff_id_fkey FOREIGN KEY (staff_id) REFERENCES public.staff(id) ON DELETE SET NULL;


--
-- PostgreSQL database dump complete
--


