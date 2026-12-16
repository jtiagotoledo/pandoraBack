import 'dotenv/config'
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    }
});

export async function enviarEmail(listaTrends) {

    const textoFormatado = listaTrends
    .map((item, i) => `${i + 1}. Termo: ${item.keyword} | Link: ${item.url}`)
    .join('\n');

    const linhasHtml = listaTrends
        .map((item, i) => `
            <tr>
                <td>${i+1}<td>
                <td>${item.keyword}<td>
                <td style="width:110px; white-space:nowrap;">
                    <a href="${item.url}" target="_blank" >Ver no ML</a>
                <td>
            </tr>
        `).join('');

    try {
        const res = await transporter.sendMail({
            from: `Projeto Pandora <${process.env.EMAIL_USER}>`,
            to: process.env.EMAIL_DESTINO,
            subject: `Relatório diário ${new Date().toISOString().slice(0, 10)} | trends ML`,
            text: textoFormatado,
            html: linhasHtml,
        });
        console.log('Email enviado com sucesso!', res.messageId);
    } catch (erro) {
        console.log('Erro ao enviar e-mail', erro);
    }
}
