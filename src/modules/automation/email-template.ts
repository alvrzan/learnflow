import { formatIdr, getLevelLabel } from "@/lib/format";

export interface NewCourseEmailData {
  title: string;
  summary: string;
  category: string;
  level: string;
  priceIdr: number;
  durationLabel: string;
  thumbnailUrl?: string | null;
  courseUrl: string;
  studentName?: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export function buildNewCourseEmailSubject(title: string): string {
  return `Kelas Baru di LearnFlow: ${title}`;
}

export function buildNewCourseEmailText(course: NewCourseEmailData): string {
  const greeting = course.studentName ? `Halo ${course.studentName}!` : "Halo Teman Belajar!";
  return [
    greeting,
    "",
    `Ada kelas baru yang seru di LearnFlow Sunny LMS: "${course.title}"`,
    "",
    course.summary,
    "",
    `Kategori : ${course.category}`,
    `Level    : ${getLevelLabel(course.level)}`,
    `Durasi   : ${course.durationLabel}`,
    `Harga    : ${formatIdr(course.priceIdr)}`,
    "",
    `Lihat detail kelas: ${course.courseUrl}`,
    "",
    "Salam hangat,",
    "Tim LearnFlow Sunny LMS",
  ].join("\n");
}

export function buildNewCourseEmailHtml(course: NewCourseEmailData): string {
  const greeting = course.studentName
    ? `Halo, ${escapeHtml(course.studentName)}!`
    : "Halo, Teman Belajar!";
  const title = escapeHtml(course.title);
  const summary = escapeHtml(course.summary);
  const category = escapeHtml(course.category);
  const level = escapeHtml(getLevelLabel(course.level));
  const duration = escapeHtml(course.durationLabel);
  const price = escapeHtml(formatIdr(course.priceIdr));
  const url = escapeHtml(course.courseUrl);
  const thumbBlock = course.thumbnailUrl
    ? `<img src="${escapeHtml(course.thumbnailUrl)}" alt="${title}" width="520" style="display:block;width:100%;max-height:240px;object-fit:cover;border-radius:18px;border:2px solid #fde68a;margin-bottom:20px;" />`
    : "";

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
  <title>${escapeHtml(buildNewCourseEmailSubject(course.title))}</title>
</head>
<body style="margin:0;padding:0;background-color:#fffbeb;font-family:'Nunito',Arial,Helvetica,sans-serif;color:#292524;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#fffbeb;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;background-color:#ffffff;border:2px solid #fcd34d;border-radius:28px;overflow:hidden;box-shadow:0 8px 24px rgba(217,119,6,0.12);">
          <!-- Header Sunny Yellow -->
          <tr>
            <td align="center" style="background:linear-gradient(135deg,#fde047 0%,#fbbf24 60%,#f59e0b 100%);padding:28px 24px;">
              <div style="display:inline-block;background-color:#ffffff;border-radius:999px;padding:6px 16px;font-size:11px;font-weight:800;letter-spacing:0.8px;color:#b45309;text-transform:uppercase;margin-bottom:10px;">
                LearnFlow Sunny LMS
              </div>
              <h1 style="margin:0;font-size:24px;line-height:1.3;font-weight:800;color:#451a03;">
                &#9728;&#65039; Kelas Baru Sudah Terbit!
              </h1>
              <p style="margin:8px 0 0;font-size:13px;font-weight:600;color:#78350f;">
                Info eksklusif untuk Student LearnFlow
              </p>
            </td>
          </tr>

          <!-- Content -->
          <tr>
            <td style="padding:28px 28px 20px;">
              <p style="margin:0 0 12px;font-size:15px;font-weight:700;color:#292524;">
                ${greeting}
              </p>
              <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#57534e;">
                Ada petualangan belajar baru yang baru saja dipublikasikan di LearnFlow Sunny LMS. Yuk intip materinya!
              </p>

              ${thumbBlock}

              <!-- Course Info Card -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#fffdf5;border:2px solid #fde68a;border-radius:20px;padding:20px;margin-bottom:24px;">
                <tr>
                  <td>
                    <span style="display:inline-block;background-color:#f59e0b;color:#ffffff;font-size:11px;font-weight:800;padding:4px 12px;border-radius:999px;margin-bottom:10px;">
                      ${category}
                    </span>
                    <h2 style="margin:6px 0 8px;font-size:20px;line-height:1.3;font-weight:800;color:#1c1917;">
                      ${title}
                    </h2>
                    <p style="margin:0 0 16px;font-size:13px;line-height:1.6;color:#57534e;">
                      ${summary}
                    </p>
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-top:2px dashed #fde68a;padding-top:12px;font-size:12px;color:#44403c;">
                      <tr>
                        <td style="padding:4px 0;"><strong>Level:</strong> ${level}</td>
                        <td style="padding:4px 0;" align="right"><strong>Durasi:</strong> ${duration}</td>
                      </tr>
                      <tr>
                        <td colspan="2" style="padding:8px 0 0;font-size:16px;font-weight:800;color:#b45309;">
                          Harga: ${price}
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- CTA Button -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td align="center" style="padding:4px 0 12px;">
                    <a href="${url}" target="_blank" style="display:inline-block;background-color:#facc15;color:#451a03;text-decoration:none;font-size:14px;font-weight:800;padding:14px 32px;border-radius:999px;border-bottom:4px solid #d97706;">
                      Lihat Kelas Sekarang &rarr;
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="background-color:#fef9c3;border-top:2px solid #fde68a;padding:18px 24px;font-size:12px;color:#78350f;">
              <p style="margin:0 0 4px;font-weight:700;">Salam hangat &amp; semangat belajar!</p>
              <p style="margin:0;font-size:11px;color:#92400e;">
                Email ini dikirim otomatis melalui n8n khusus untuk akun Student LearnFlow Sunny LMS.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
