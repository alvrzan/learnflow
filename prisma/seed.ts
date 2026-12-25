import { PrismaClient } from "@prisma/client";
import crypto from "crypto";

const prisma = new PrismaClient();

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

async function main() {
  console.log("Seeding LearnFlow LMS database...");

  // 1. Users (ADMIN, INSTRUCTOR, STUDENT)
  const admin = await prisma.user.upsert({
    where: { email: "admin@learnflow.id" },
    update: {},
    create: {
      name: "Budi Santoso",
      email: "admin@learnflow.id",
      passwordHash: hashPassword("admin123"),
      role: "ADMIN",
      title: "Platform Architect & Admin",
      bio: "Mengelola kurikulum, CMS, integrasi payment gateway, dan otomasi n8n di LearnFlow.",
      avatarUrl: "https://api.dicebear.com/9.x/notionists/svg?seed=Budi",
    },
  });

  const instructor = await prisma.user.upsert({
    where: { email: "instructor@learnflow.id" },
    update: {},
    create: {
      name: "Rina Kusuma",
      email: "instructor@learnflow.id",
      passwordHash: hashPassword("instructor123"),
      role: "INSTRUCTOR",
      title: "Principal Full-Stack Engineer",
      bio: "Praktisi arsitektur web modern, Next.js, distributed systems, dan workflow automation.",
      avatarUrl: "https://api.dicebear.com/9.x/notionists/svg?seed=Rina",
    },
  });

  const student = await prisma.user.upsert({
    where: { email: "student@learnflow.id" },
    update: {},
    create: {
      name: "Andi Pratama",
      email: "student@learnflow.id",
      passwordHash: hashPassword("student123"),
      role: "STUDENT",
      title: "Software Developer",
      bio: "Belajar membangun sistem LMS & automasi modern.",
      avatarUrl: "https://api.dicebear.com/9.x/notionists/svg?seed=Andi",
    },
  });

  // 2. Categories
  const categoryData = [
    {
      name: "Web Engineering",
      slug: "web-engineering",
      description: "Frontend modern, Next.js App Router, React, dan TypeScript.",
      color: "#4f46e5",
    },
    {
      name: "Backend & Architecture",
      slug: "backend-architecture",
      description: "Clean architecture, REST API, Prisma ORM, dan PostgreSQL.",
      color: "#0ea5e9",
    },
    {
      name: "Workflow Automation",
      slug: "workflow-automation",
      description: "Otomasi proses bisnis, webhook, dan integrasi menggunakan n8n.",
      color: "#10b981",
    },
    {
      name: "Product & UI Design",
      slug: "product-ui-design",
      description: "Design system, UX research, dan prototyping aplikasi SaaS.",
      color: "#f59e0b",
    },
  ];

  const categories: Record<string, string> = {};
  for (const cat of categoryData) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description, color: cat.color },
      create: cat,
    });
    categories[cat.slug] = saved.id;
  }

  // 3. Courses + Modules + Lessons
  const coursesSeed = [
    {
      title: "Next.js App Router & Modular Architecture",
      slug: "nextjs-app-router-modular-architecture",
      summary:
        "Pelajari arsitektur modular modern dengan Next.js App Router, Server Components, TypeScript, dan Prisma ORM untuk skala produksi.",
      description:
        "Kelas komprehensif ini membahas bagaimana merancang aplikasi full-stack menggunakan Next.js App Router dengan pemisahan modul yang rapi (domain/service layer), validasi input menggunakan Zod, manajemen sesi tanpa Firebase, hingga integrasi API eksternal dan internal.",
      priceIdr: 349000,
      level: "INTERMEDIATE",
      status: "PUBLISHED",
      thumbnailUrl:
        "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80",
      topicKeyword: "nextjs react web architecture",
      durationLabel: "6 jam 20 mnt",
      featured: true,
      instructorId: instructor.id,
      categoryId: categories["web-engineering"],
      publishedAt: new Date("2026-12-01T08:00:00Z"),
      modules: [
        {
          title: "Fondasi Arsitektur Modular",
          position: 1,
          lessons: [
            {
              title: "Memahami Struktur Domain & Feature Modules",
              type: "ARTICLE",
              durationMinutes: 15,
              isPreview: true,
              content:
                "Dalam aplikasi skala menengah hingga besar, memisahkan kode berdasarkan domain bisnis (seperti auth, catalog, cms, payments, automation) jauh lebih mudah dirawat dibandingkan menumpuk semua logika di dalam Route Handler.\n\n### Prinsip Utama:\n1. **Thin Controllers / Route Handlers**: File di `src/app/api/**` hanya menangani parsing request, validasi Zod, memanggil service, dan mengembalikan response.\n2. **Service Layer**: Berisi aturan bisnis, transaksi database Prisma, dan event dispatching.\n3. **Adapter Pattern**: Memisahkan integrasi eksternal (Payment Gateway, Exchange Rate API, n8n Webhook) agar mudah diganti tanpa mengubah core logic.",
            },
            {
              title: "Server Components vs Client Components",
              type: "VIDEO",
              videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
              durationMinutes: 20,
              isPreview: true,
              content:
                "Gunakan Server Components sebagai default untuk mengambil data langsung dari database atau service layer dengan keamanan maksimal dan ukuran bundle minimal.\n\nGunakan `'use client'` hanya pada komponen interaktif seperti form, filter dinamis, modal, atau course player.",
            },
          ],
        },
        {
          title: "API Layer, Security & Database",
          position: 2,
          lessons: [
            {
              title: "Membangun Autentikasi HttpOnly Tanpa Firebase",
              type: "ARTICLE",
              durationMinutes: 25,
              isPreview: false,
              content:
                "Dengan Node.js `crypto`, kita dapat membuat hashing password menggunakan `scryptSync` + random salt per pengguna serta menandatangani session token dengan HMAC-SHA256.\n\nCookie disimpan dengan flag `HttpOnly`, `SameSite=Lax`, dan `Secure` di production untuk mencegah serangan XSS.",
            },
            {
              title: "Optimasi Query Prisma & Indeksasi Relasi",
              type: "ARTICLE",
              durationMinutes: 18,
              isPreview: false,
              content:
                "Selalu gunakan `select` atau `include` yang spesifik agar tidak mengambil kolom sensitif seperti `passwordHash`. Tambahkan `@@index` pada kolom filter utama seperti `status`, `categoryId`, dan foreign key.",
            },
            {
              title: "Quiz Pilihan Ganda: Arsitektur Modular",
              type: "QUIZ",
              durationMinutes: 10,
              isPreview: false,
              content: JSON.stringify(
                {
                  passingScore: 70,
                  questions: [
                    {
                      question: "Apa tujuan utama folder src/modules/ pada arsitektur ini?",
                      options: [
                        "Memisahkan logika bisnis per domain/fitur",
                        "Menyimpan gambar thumbnail saja",
                        "Menggantikan fungsi database",
                      ],
                      answerIndex: 0,
                    },
                    {
                      question: "Header keamanan apa yang dipakai DOKU Checkout saat mengirim request POST?",
                      options: [
                        "X-Firebase-Token",
                        "Digest dan Signature HMACSHA256",
                        "Basic-Auth-Only",
                      ],
                      answerIndex: 1,
                    },
                    {
                      question: "Mengapa n8n webhook dispatcher dirancang non-blocking?",
                      options: [
                        "Agar alur pembayaran/belajar tetap jalan walau n8n offline",
                        "Agar database tidak menyimpan log",
                        "Agar tidak memerlukan internet",
                      ],
                      answerIndex: 0,
                    },
                  ],
                },
                null,
                2
              ),
            },
          ],
        },
      ],
    },
    {
      title: "Otomasi Bisnis & Webhook dengan n8n",
      slug: "otomasi-bisnis-webhook-n8n",
      summary:
        "Bangun pipeline otomasi real-time dari aplikasi web ke n8n untuk notifikasi pembayaran, onboarding siswa, dan broadcast kelas baru.",
      description:
        "Pelajari cara mengintegrasikan aplikasi Next.js dengan n8n menggunakan arsitektur Event-Driven Webhook lengkap dengan HMAC signature verification, delivery logging, retry mechanism, serta callback inbound API.",
      priceIdr: 279000,
      level: "BEGINNER",
      status: "PUBLISHED",
      thumbnailUrl:
        "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
      topicKeyword: "workflow automation api webhook",
      durationLabel: "4 jam 45 mnt",
      featured: true,
      instructorId: admin.id,
      categoryId: categories["workflow-automation"],
      publishedAt: new Date("2026-12-05T08:00:00Z"),
      modules: [
        {
          title: "Konsep Event-Driven & n8n Setup",
          position: 1,
          lessons: [
            {
              title: "Menjalankan n8n Secara Lokal dengan Docker Compose",
              type: "ARTICLE",
              durationMinutes: 12,
              isPreview: true,
              content:
                "Jalankan `docker compose up -d` dari root project untuk menyalakan n8n di `http://localhost:5678`.\n\nSetelah aktif, import file workflow JSON yang berada di folder `n8n/workflows/` lalu aktifkan toggle **Active** agar endpoint webhook siap menerima event dari LearnFlow LMS.",
            },
            {
              title: "Keamanan Webhook dengan HMAC-SHA256",
              type: "ARTICLE",
              durationMinutes: 20,
              isPreview: false,
              content:
                "Setiap outbound webhook dari LearnFlow menyertakan header `X-LearnFlow-Signature` yang dihitung dari HMAC-SHA256 payload menggunakan `N8N_WEBHOOK_SECRET`.\n\nDi sisi inbound callback (`/api/webhooks/n8n`), aplikasi memverifikasi header `X-N8N-Secret` menggunakan `crypto.timingSafeEqual` untuk mencegah timing attack.",
            },
          ],
        },
        {
          title: "Workflow Production & Retry",
          position: 2,
          lessons: [
            {
              title: "Logging Pengiriman & Strategi Retry di CMS",
              type: "ARTICLE",
              durationMinutes: 16,
              isPreview: false,
              content:
                "Ketika endpoint n8n sedang offline atau timeout, LearnFlow tetap menyelesaikan transaksi pembayaran siswa dan mencatat status `FAILED` pada tabel `WebhookDelivery`.\n\nAdmin dapat menekan tombol **Retry** langsung dari halaman `/cms/automation` kapan pun n8n kembali aktif.",
            },
          ],
        },
      ],
    },
    {
      title: "Integrasi Payment Gateway & Sistem Billing",
      slug: "integrasi-payment-gateway-sistem-billing",
      summary:
        "Implementasi Payment Gateway menggunakan Adapter Pattern, sandbox simulator, idempotent webhook, dan rekonsiliasi transaksi.",
      description:
        "Bongkar tuntas arsitektur pembayaran digital modern: pembuatan invoice unik, metode pembayaran QRIS/VA/E-Wallet, verifikasi tanda tangan webhook, penanganan status PENDING/PAID/FAILED/EXPIRED, serta aktivasi akses kelas secara otomatis.",
      priceIdr: 399000,
      level: "INTERMEDIATE",
      status: "PUBLISHED",
      thumbnailUrl:
        "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&q=80",
      topicKeyword: "software architecture payment api",
      durationLabel: "5 jam 10 mnt",
      featured: true,
      instructorId: instructor.id,
      categoryId: categories["backend-architecture"],
      publishedAt: new Date("2026-12-08T08:00:00Z"),
      modules: [
        {
          title: "Payment Provider Abstraction",
          position: 1,
          lessons: [
            {
              title: "Merancang PaymentGatewayProvider Interface",
              type: "ARTICLE",
              durationMinutes: 20,
              isPreview: true,
              content:
                "Dengan mendefinisikan interface `PaymentGatewayProvider`, aplikasi dapat berjalan menggunakan **Mock Sandbox Gateway** saat evaluasi lokal dan beralih ke **Midtrans Snap Sandbox** hanya dengan mengubah environment variable `PAYMENT_PROVIDER=midtrans`.",
            },
            {
              title: "Menjaga Idempotensi pada Webhook Callback",
              type: "ARTICLE",
              durationMinutes: 22,
              isPreview: false,
              content:
                "Payment gateway sering mengirim webhook lebih dari satu kali. Pastikan handler memeriksa apakah order sudah berstatus `PAID` sebelum membuat enrollment ulang atau mengirim event duplikat ke n8n.",
            },
          ],
        },
      ],
    },
    {
      title: "Clean REST API & Integrasi Layanan Eksternal",
      slug: "clean-rest-api-integrasi-eksternal",
      summary:
        "Teknik konsumsi API publik secara resilien dengan TTL cache, timeout control, dan fallback data agar UX selalu cepat dan andal.",
      description:
        "Bangun lapisan integrasi API eksternal seperti konversi mata uang real-time (Frankfurter API) dan rekomendasi buku referensi (Open Library API) lengkap dengan caching in-memory dan monitoring kesehatan API di dashboard CMS.",
      priceIdr: 0,
      level: "BEGINNER",
      status: "PUBLISHED",
      thumbnailUrl:
        "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
      topicKeyword: "rest api design software",
      durationLabel: "3 jam 15 mnt",
      featured: false,
      instructorId: admin.id,
      categoryId: categories["backend-architecture"],
      publishedAt: new Date("2026-12-10T08:00:00Z"),
      modules: [
        {
          title: "Resilient External API Client",
          position: 1,
          lessons: [
            {
              title: "Timeout, TTL Cache, dan Graceful Fallback",
              type: "ARTICLE",
              durationMinutes: 14,
              isPreview: true,
              content:
                "Jangan biarkan halaman utama error hanya karena API pihak ketiga sedang lambat atau down. Gunakan `AbortSignal.timeout(4000)`, cache TTL di server, serta fallback data terkurasi yang transparan ke pengguna melalui badge status (`LIVE` / `FALLBACK`).",
            },
          ],
        },
      ],
    },
    {
      title: "Design System Modern untuk Aplikasi SaaS & CMS",
      slug: "design-system-modern-saas-cms",
      summary:
        "Rancang antarmuka web dan dashboard CMS yang bersih, konsisten, dan responsif menggunakan Tailwind CSS v4 dan komponen reusable.",
      description:
        "Mulai dari pemilihan hirarki tipografi, skala warna semantik, status badge, kartu KPI, hingga layout sidebar responsif untuk CMS modern.",
      priceIdr: 199000,
      level: "BEGINNER",
      status: "PUBLISHED",
      thumbnailUrl:
        "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1200&q=80",
      topicKeyword: "ui ux design system",
      durationLabel: "3 jam 40 mnt",
      featured: false,
      instructorId: instructor.id,
      categoryId: categories["product-ui-design"],
      publishedAt: new Date("2026-12-12T08:00:00Z"),
      modules: [
        {
          title: "Fondasi Visual & Token Warna",
          position: 1,
          lessons: [
            {
              title: "Membangun Dashboard yang Mudah Dipindai",
              type: "ARTICLE",
              durationMinutes: 18,
              isPreview: true,
              content:
                "Gunakan ruang kosong (whitespace) secara disiplin, batasi warna aksen untuk CTA utama dan indikator status, serta sajikan angka KPI dengan hirarki visual yang jelas.",
            },
          ],
        },
      ],
    },
    {
      title: "Observability & Production Deployment Checklist",
      slug: "observability-production-deployment-checklist",
      summary:
        "Draft kurikulum internal: strategi migrasi SQLite ke PostgreSQL, Docker containerization, dan monitoring webhook.",
      description:
        "Kelas lanjutan yang masih dalam tahap penyusunan di CMS. Anda dapat mempublikasikan kelas ini dari halaman /cms/courses untuk menguji event `course.published` ke n8n.",
      priceIdr: 449000,
      level: "ADVANCED",
      status: "DRAFT",
      thumbnailUrl:
        "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80",
      topicKeyword: "devops cloud observability",
      durationLabel: "5 jam 00 mnt",
      featured: false,
      instructorId: admin.id,
      categoryId: categories["backend-architecture"],
      publishedAt: null,
      modules: [
        {
          title: "Persiapan Production",
          position: 1,
          lessons: [
            {
              title: "Checklist Migrasi Database ke PostgreSQL",
              type: "ARTICLE",
              durationMinutes: 15,
              isPreview: false,
              content:
                "Ubah `provider = \"postgresql\"` pada `prisma/schema.prisma`, sesuaikan `DATABASE_URL`, lalu jalankan migrasi Prisma.",
            },
          ],
        },
      ],
    },
  ];

  const createdCourses: Record<string, { id: string; lessonIds: string[] }> = {};

  for (const c of coursesSeed) {
    const existing = await prisma.course.findUnique({
      where: { slug: c.slug },
      include: { modules: { include: { lessons: true } } },
    });

    if (existing) {
      createdCourses[c.slug] = {
        id: existing.id,
        lessonIds: existing.modules.flatMap((m) => m.lessons.map((l) => l.id)),
      };
      continue;
    }

    const course = await prisma.course.create({
      data: {
        title: c.title,
        slug: c.slug,
        summary: c.summary,
        description: c.description,
        priceIdr: c.priceIdr,
        level: c.level,
        status: c.status,
        thumbnailUrl: c.thumbnailUrl,
        topicKeyword: c.topicKeyword,
        durationLabel: c.durationLabel,
        featured: c.featured,
        instructorId: c.instructorId,
        categoryId: c.categoryId,
        publishedAt: c.publishedAt,
        modules: {
          create: c.modules.map((m) => ({
            title: m.title,
            position: m.position,
            lessons: {
              create: m.lessons.map((l, idx) => ({
                title: l.title,
                type: l.type,
                content: l.content,
                videoUrl: "videoUrl" in l ? l.videoUrl : null,
                durationMinutes: l.durationMinutes,
                position: idx + 1,
                isPreview: l.isPreview,
              })),
            },
          })),
        },
      },
      include: { modules: { include: { lessons: true } } },
    });

    createdCourses[c.slug] = {
      id: course.id,
      lessonIds: course.modules.flatMap((m) => m.lessons.map((l) => l.id)),
    };
  }

  // 4. Sample Order, Enrollment & Certificate for Demo Student
  const firstCourse = createdCourses["nextjs-app-router-modular-architecture"];
  const freeCourse = createdCourses["clean-rest-api-integrasi-eksternal"];

  if (firstCourse) {
    const order = await prisma.order.upsert({
      where: { orderCode: "ORD-DEMO-0001" },
      update: {},
      create: {
        orderCode: "ORD-DEMO-0001",
        userId: student.id,
        courseId: firstCourse.id,
        amountIdr: 349000,
        currency: "IDR",
        displayAmount: "Rp 349.000",
        status: "PAID",
        provider: "mock",
        paymentMethod: "QRIS",
        externalRef: "MOCK-TX-DEMO-0001",
        paidAt: new Date("2026-12-18T10:15:00Z"),
        expiresAt: new Date("2026-12-19T10:15:00Z"),
        transactions: {
          create: [
            {
              provider: "mock",
              eventType: "charge.created",
              status: "PENDING",
              payloadJson: JSON.stringify({ orderCode: "ORD-DEMO-0001", amountIdr: 349000 }),
            },
            {
              provider: "mock",
              eventType: "webhook.paid",
              status: "PAID",
              signature: "demo-hmac-verified",
              payloadJson: JSON.stringify({
                orderCode: "ORD-DEMO-0001",
                status: "PAID",
                externalRef: "MOCK-TX-DEMO-0001",
              }),
            },
          ],
        },
      },
    });

    await prisma.enrollment.upsert({
      where: { userId_courseId: { userId: student.id, courseId: firstCourse.id } },
      update: {},
      create: {
        userId: student.id,
        courseId: firstCourse.id,
        orderId: order.id,
        status: "ACTIVE",
        progressPercent: firstCourse.lessonIds.length > 0 ? 25 : 0,
      },
    });

    if (firstCourse.lessonIds[0]) {
      await prisma.lessonProgress.upsert({
        where: {
          userId_lessonId: {
            userId: student.id,
            lessonId: firstCourse.lessonIds[0],
          },
        },
        update: {},
        create: {
          userId: student.id,
          lessonId: firstCourse.lessonIds[0],
        },
      });
    }
  }

  if (freeCourse) {
    await prisma.enrollment.upsert({
      where: { userId_courseId: { userId: student.id, courseId: freeCourse.id } },
      update: {},
      create: {
        userId: student.id,
        courseId: freeCourse.id,
        status: "COMPLETED",
        progressPercent: 100,
        completedAt: new Date("2026-12-20T14:30:00Z"),
      },
    });

    for (const lid of freeCourse.lessonIds) {
      await prisma.lessonProgress.upsert({
        where: { userId_lessonId: { userId: student.id, lessonId: lid } },
        update: {},
        create: { userId: student.id, lessonId: lid },
      });
    }

    await prisma.certificate.upsert({
      where: { userId_courseId: { userId: student.id, courseId: freeCourse.id } },
      update: {},
      create: {
        certificateCode: "CERT-261220-DEMO01",
        userId: student.id,
        courseId: freeCourse.id,
      },
    });
  }

  // 5. Initial Webhook Delivery Logs (so CMS Automation Hub looks informative right away)
  const existingLogs = await prisma.webhookDelivery.count();
  if (existingLogs === 0) {
    await prisma.webhookDelivery.createMany({
      data: [
        {
          eventName: "payment.paid",
          targetUrl: "http://localhost:5678/webhook/learnflow-events",
          status: "DELIVERED",
          httpStatus: 200,
          attempts: 1,
          payloadJson: JSON.stringify({
            event: "payment.paid",
            data: { orderCode: "ORD-DEMO-0001", amountIdr: 349000, studentEmail: student.email },
          }),
          responseSnippet: '{"message":"Workflow was started"}',
        },
        {
          eventName: "certificate.issued",
          targetUrl: "http://localhost:5678/webhook/learnflow-events",
          status: "DELIVERED",
          httpStatus: 200,
          attempts: 1,
          payloadJson: JSON.stringify({
            event: "certificate.issued",
            data: { certificateCode: "CERT-261220-DEMO01", studentEmail: student.email },
          }),
          responseSnippet: '{"message":"Workflow was started"}',
        },
      ],
    });
  }

  console.log("Seed completed successfully!");
  console.log("Demo Accounts:");
  console.log("  Admin      : admin@learnflow.id / admin123");
  console.log("  Instructor : instructor@learnflow.id / instructor123");
  console.log("  Student    : student@learnflow.id / student123");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
