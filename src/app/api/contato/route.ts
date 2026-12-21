import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: Request) {
  try {
    const { nome, email, mensagem } = await req.json();

    if (!nome || !email || !mensagem) {
      return Response.json({ error: "Campos obrigatórios" }, { status: 400 });
    }

    const { data, error } = await resend.emails.send({
      from: "Caixalike <suporte@caixalike.com.br>",
      to: [process.env.CONTACT_EMAIL!],
      replyTo: email,
      subject: `Nova mensagem de ${nome}`,
      text: `Nome: ${nome}\nE-mail: ${email}\n\n${mensagem}`,
    });

    if (error) {
      console.error("Resend error:", error);
      return Response.json({ error: error.message }, { status: 400 });
    }

    return Response.json({ ok: true, id: data?.id });
  } catch (e) {
    console.error(e);
    return Response.json({ error: "Erro interno" }, { status: 500 });
  }
}