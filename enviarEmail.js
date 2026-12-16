import 'dotenv/config'
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
    service:'gmail',
    auth:{
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    }
});

export async function enviarEmail(listaTrends){
    try{
        const res = await transporter.sendMail({
            from: `Projeto Pandora <${process.env.EMAIL_USER}>`,
            to: process.env.EMAIL_DESTINO,
            subject:`Relatório diário ${new Date().toISOString().slice(0,10)} | trends ML`,
            text: `Relatório diário`,
            html: `<h3>Relatório diário</h3><p>Teste de execução>`,
        });
        console.log('Email enviado com sucesso!', res.messageId);
    }catch(erro){
        console.log('Erro ao enviar e-mail',erro);
    }
}

enviarEmail();