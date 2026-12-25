export type AutomationEventName =
  | "course.published"
  | "order.created"
  | "payment.paid"
  | "payment.failed"
  | "enrollment.created"
  | "certificate.issued"
  | "system.ping";

export interface AutomationEventPayload<T = Record<string, unknown>> {
  id: string;
  event: AutomationEventName;
  timestamp: string;
  source: "learnflow-lms";
  data: T;
}

export const AUTOMATION_EVENT_CATALOG: Array<{
  event: AutomationEventName;
  title: string;
  description: string;
  target: "default" | "broadcast";
}> = [
  {
    event: "course.published",
    title: "Kelas Dipublikasikan",
    description: "Memicu workflow broadcast promosi/newsletter ke channel Telegram, Discord, atau Email.",
    target: "broadcast",
  },
  {
    event: "order.created",
    title: "Order Baru Dibuat",
    description: "Mengirim pengingat pembayaran otomatis ke siswa bila status masih PENDING.",
    target: "default",
  },
  {
    event: "payment.paid",
    title: "Pembayaran Berhasil",
    description: "Mengirim invoice & notifikasi ke tim finance/admin serta memulai onboarding siswa.",
    target: "default",
  },
  {
    event: "payment.failed",
    title: "Pembayaran Gagal / Kadaluarsa",
    description: "Menjalankan follow-up otomatis agar siswa dapat mengulang checkout.",
    target: "default",
  },
  {
    event: "enrollment.created",
    title: "Pendaftaran Kelas Aktif",
    description: "Mengirim email sambutan beserta tautan mulai belajar di dashboard.",
    target: "default",
  },
  {
    event: "certificate.issued",
    title: "Sertifikat Diterbitkan",
    description: "Mengirim ucapan selamat dan arsip kode sertifikat ke Google Sheets/Email.",
    target: "default",
  },
  {
    event: "system.ping",
    title: "Test Ping Koneksi",
    description: "Digunakan dari CMS Automation Hub untuk memverifikasi konektivitas n8n.",
    target: "default",
  },
];
