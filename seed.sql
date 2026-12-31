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
-- Name: certificates id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.certificates ALTER COLUMN id SET DEFAULT nextval('public.certificates_id_seq'::regclass);


--
-- Name: classes id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.classes ALTER COLUMN id SET DEFAULT nextval('public.classes_id_seq'::regclass);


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
-- Name: exams id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exams ALTER COLUMN id SET DEFAULT nextval('public.exams_id_seq'::regclass);


--
-- Name: fee_heads id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.fee_heads ALTER COLUMN id SET DEFAULT nextval('public.fee_heads_id_seq'::regclass);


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
-- Name: library_books id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.library_books ALTER COLUMN id SET DEFAULT nextval('public.library_books_id_seq'::regclass);


--
-- Name: library_issues id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.library_issues ALTER COLUMN id SET DEFAULT nextval('public.library_issues_id_seq'::regclass);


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
-- Name: receipts id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.receipts ALTER COLUMN id SET DEFAULT nextval('public.receipts_id_seq'::regclass);


--
-- Name: schools id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.schools ALTER COLUMN id SET DEFAULT nextval('public.schools_id_seq'::regclass);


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
	(1, '2026-12-31', 'P', 1),
	(32, '2026-12-31', 'P', 1),
	(33, '2026-12-31', 'P', 1),
	(34, '2026-12-31', 'P', 1),
	(35, '2026-12-31', 'P', 1),
	(36, '2026-12-31', 'P', 1),
	(37, '2026-12-31', 'P', 1),
	(38, '2026-12-31', 'P', 1),
	(39, '2026-12-31', 'P', 1),
	(31, '2026-12-31', 'P', 1);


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
	(1, 31, 1, 87);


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
	(3, 2);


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
	('007_extras.sql', '2026-12-31 07:24:08.56414-08');


--
-- Data for Name: schools; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.schools VALUES
	(3, 'Greenfield Academy', '2026-06-01', 10, 3001, 1038, '{"hostel": false, "library": false, "payroll": false, "transport": false}', true, 'Jaipur', '["Enquiry", "Interview", "Admitted"]', '{"days": [0, 1, 2, 3, 4, 5], "periods": [{"end": "09:10", "name": "Period 1", "start": "08:30"}, {"end": "09:50", "name": "Period 2", "start": "09:10"}, {"end": "10:30", "name": "Period 3", "start": "09:50"}, {"end": "10:50", "name": "Break", "break": true, "start": "10:30"}, {"end": "11:30", "name": "Period 4", "start": "10:50"}, {"end": "12:10", "name": "Period 5", "start": "11:30"}, {"end": "12:50", "name": "Period 6", "start": "12:10"}]}'),
	(1, 'Sunrise Public School', '2026-04-01', 7, 1109, 1107, '{}', true, NULL, '["Enquiry", "Applied", "Approved", "Admitted"]', '{"days": [0, 1, 2, 3, 4, 5], "periods": [{"end": "09:10", "name": "Period 1", "start": "08:30"}, {"end": "09:50", "name": "Period 2", "start": "09:10"}, {"end": "10:30", "name": "Period 3", "start": "09:50"}, {"end": "10:50", "name": "Break", "break": true, "start": "10:30"}, {"end": "11:30", "name": "Period 4", "start": "10:50"}, {"end": "12:10", "name": "Period 5", "start": "11:30"}, {"end": "12:50", "name": "Period 6", "start": "12:10"}]}');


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
	(1, 1, 'admin@school.local', 'School Admin', '$2b$10$wm.oJz7PfGut8LGDLIk9WeUzCvyH0cOMg1gkdIdhxhcAumKpJHewu', 'admin', true, NULL),
	(3, 1, 'parent@school.local', 'Demo Parent', '$2b$10$wm.oJz7PfGut8LGDLIk9WeUzCvyH0cOMg1gkdIdhxhcAumKpJHewu', 'parent', true, NULL),
	(5, NULL, 'owner@platform.local', 'Platform Owner', '$2b$10$wm.oJz7PfGut8LGDLIk9WeUzCvyH0cOMg1gkdIdhxhcAumKpJHewu', 'owner', true, NULL),
	(2, 1, 'teacher@school.local', 'Class Teacher', '$2b$10$wm.oJz7PfGut8LGDLIk9WeUzCvyH0cOMg1gkdIdhxhcAumKpJHewu', 'teacher', true, 4),
	(7, 1, 'maths@school.local', 'Maths Subject Teacher', '$2b$10$wm.oJz7PfGut8LGDLIk9WeUzCvyH0cOMg1gkdIdhxhcAumKpJHewu', 'teacher', true, 10),
	(8, 1, 'english@school.local', 'English and Hindi Subject Teacher', '$2b$10$wm.oJz7PfGut8LGDLIk9WeUzCvyH0cOMg1gkdIdhxhcAumKpJHewu', 'teacher', true, 11),
	(9, 3, 'admin@greenfield.local', 'Greenfield Admin', '$2b$10$wm.oJz7PfGut8LGDLIk9WeUzCvyH0cOMg1gkdIdhxhcAumKpJHewu', 'admin', true, NULL),
	(11, 3, 'science@greenfield.local', 'Imran Ali (subject teacher)', '$2b$10$wm.oJz7PfGut8LGDLIk9WeUzCvyH0cOMg1gkdIdhxhcAumKpJHewu', 'teacher', true, 14),
	(10, 3, 'classteacher@greenfield.local', 'Kavita Rao (class teacher, Nursery)', '$2b$10$wm.oJz7PfGut8LGDLIk9WeUzCvyH0cOMg1gkdIdhxhcAumKpJHewu', 'teacher', true, 15);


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
-- Name: certificates_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.certificates_id_seq', 9, true);


--
-- Name: classes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.classes_id_seq', 30, true);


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
-- Name: exams_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.exams_id_seq', 7, true);


--
-- Name: fee_heads_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.fee_heads_id_seq', 6, true);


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
-- Name: library_books_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.library_books_id_seq', 12, true);


--
-- Name: library_issues_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.library_issues_id_seq', 13, true);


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
-- Name: receipts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.receipts_id_seq', 131, true);


--
-- Name: schools_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.schools_id_seq', 3, true);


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

SELECT pg_catalog.setval('public.users_id_seq', 11, true);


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
-- Name: diary_class; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX diary_class ON public.diary USING btree (school_id, class_id, id DESC);


--
-- Name: notifications_school; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX notifications_school ON public.notifications USING btree (school_id, id DESC);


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


