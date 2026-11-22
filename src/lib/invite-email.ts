/** Welcome email for teacher invitations, sent manually by the admin from Gmail. */
export const INVITE_SUBJECT = "Welcome to LA TEACHER CLUB! ☕";
const LOGO_URL =
  "https://lateacherclub.lovable.app/__l5e/assets-v1/a0942224-c9be-4253-b1fa-f397c4a7794b/la-teacher-club-logo.jpg";

const PARAGRAPHS = [
  "Estoy poniendo en marcha un proyecto que me hace especial ilusión y me encantaría contar contigo.",
  "LA TEACHER CLUB es una comunidad privada de profesores de inglés donde compartir materiales, actividades, proyectos, recursos e ideas que nos ayuden en nuestro día a día.",
  "Queremos crear una biblioteca colaborativa en la que todos podamos aportar, descubrir y reutilizar recursos a nuestra manera, sin obligaciones ni compromisos.",
  "¿Te gustaría formar parte?",
];

export function inviteEmailText(link: string): string {
  return [
    "¡Hola!",
    ...PARAGRAPHS,
    `I'M IN! 👉 ${link}`,
    "Completa tu registro para unirte a la comunidad y acceder a nuestro espacio privado.",
    "¡Espero que te animes!",
    "ONE CLUB. MANY TEACHERS.\nSHARED IDEAS. ENDLESS POSSIBILITIES.",
    "LA TEACHER CLUB\nEnglish Teachers Collective",
  ].join("\n\n");
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function inviteEmailHtml(link: string): string {
  const b = "#7A1F2B";
  const p = (t: string) => `<p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#2B2320;">${esc(t)}</p>`;
  return `<div style="background:#FAF5EC;padding:32px 12px;font-family:Georgia,'Times New Roman',serif;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #E7D9D2;border-radius:16px;">
<tr><td style="padding:32px 32px 8px;text-align:center;"><img src="${LOGO_URL}" width="140" height="140" alt="La Teacher Club · English Teachers Collective" style="display:block;margin:0 auto;width:140px;height:140px;border:0;" /></td></tr>
<tr><td style="padding:16px 32px 0;"><div style="border-top:1px solid ${b};"></div></td></tr>
<tr><td style="padding:24px 32px 8px;">
<h1 style="margin:0 0 20px;text-align:center;font-size:24px;letter-spacing:1px;color:${b};">WELCOME TO LA TEACHER CLUB!</h1>
${p("¡Hola!")}${PARAGRAPHS.map(p).join("")}
<div style="text-align:center;margin:28px 0;"><a href="${esc(link)}" style="display:inline-block;background:${b};color:#FFFFFF;text-decoration:none;font-weight:bold;font-size:17px;letter-spacing:1px;padding:14px 36px;border-radius:999px;">I'M IN!</a></div>
${p("Completa tu registro para unirte a la comunidad y acceder a nuestro espacio privado.")}${p("¡Espero que te animes!")}
</td></tr>
<tr><td style="padding:0 32px;"><div style="border-top:1px solid ${b};"></div></td></tr>
<tr><td style="padding:20px 32px 32px;text-align:center;">
<p style="margin:0 0 16px;font-size:13px;letter-spacing:2px;line-height:1.7;color:${b};font-weight:bold;">ONE CLUB. MANY TEACHERS.<br/>SHARED IDEAS. ENDLESS POSSIBILITIES.</p>
<p style="margin:0;font-size:15px;color:#2B2320;font-weight:bold;">LA TEACHER CLUB</p>
<p style="margin:4px 0 0;font-size:14px;font-style:italic;color:#6B5E58;">English Teachers Collective</p>
</td></tr></table></div>`;
}

export function gmailComposeUrl(to: string, link: string): string {
  const q = new URLSearchParams({ view: "cm", fs: "1", to, su: INVITE_SUBJECT, body: inviteEmailText(link) });
  return `https://mail.google.com/mail/?${q.toString()}`;
}
