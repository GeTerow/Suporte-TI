import nodemailer from 'nodemailer';
import { User, Ticket } from '../types.js';


const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587', 10),
  secure: false, 
  auth: {
    user: process.env.BREVO_API_USER,
    pass: process.env.BREVO_API_PASS,
  },
});


export const sendNewTicketNotificationToAdmins = async (ticket: Ticket, adminEmails: string[]) => {
  if (!adminEmails || adminEmails.length === 0) {
    console.log("Nenhum email de administrador encontrado para notificação de novo chamado.");
    return;
  }

  const fromEmail = process.env.VALIDATED_SENDER_EMAIL;
  if (!fromEmail) {
    console.error("VALIDATED_SENDER_EMAIL não está definido no .env. Não é possível enviar o e-mail.");
    return;
  }

  const mailOptions = {
    from: `"Chemisch Suporte" <${fromEmail}>`,
    to: adminEmails.join(', '), // Envia para todos os admins
    subject: `Novo Chamado Aberto: #${ticket.ticketNumber} - ${ticket.title}`,
    html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <div style="max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
                <h2 style="color: #0056b3;">Novo Chamado Criado</h2>
                <p>Um novo chamado foi aberto no sistema Chemisch Suporte e precisa de atenção.</p>
                
                <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />

                <h3 style="color: #333;">Detalhes do Chamado</h3>
                <ul style="list-style: none; padding: 0;">
                    <li><strong>Número:</strong> #${ticket.ticketNumber}</li>
                    <li><strong>Título:</strong> ${ticket.title}</li>
                    <li><strong>Solicitante:</strong> ${ticket.requester.name} (${ticket.requester.email})</li>
                    <li><strong>Categoria:</strong> ${ticket.category}</li>
                    <li><strong>Prioridade:</strong> ${ticket.priority}</li>
                </ul>

                <h4 style="color: #333;">Descrição:</h4>
                <div style="background-color: #f8f9fa; border-left: 4px solid #0056b3; padding: 15px; margin-top: 10px;">
                    <p style="margin: 0;">${ticket.description}</p>
                </div>
                
                <p style="margin-top: 25px;">Para ver o histórico completo e interagir com o chamado, por favor, acesse o sistema Chemisch Suporte.</p>
            </div>
        </div>
    `,
  };

  try {
    // Usando o mesmo transporter já configurado no arquivo
    const info = await transporter.sendMail(mailOptions);
    console.log('Email de notificação de novo chamado enviado com sucesso:', info.messageId);
    return info;
  } catch (error) {
    console.error('Erro ao enviar email de notificação de novo chamado:', error);
    // Não lançamos um erro para não quebrar a criação do chamado se o e-mail falhar
  }
};

export const sendEmailToAdmins = async (ticket: Ticket, fromUser: User, message: string, adminEmails: string[]) => {
  if (!adminEmails || adminEmails.length === 0) {
    console.log("Nenhum email de administrador encontrado para notificação.");
    return;
  }

  const mailOptions = {
    from: `"${fromUser.name} - Chemisch Suporte" <${process.env.VALIDATED_SENDER_EMAIL}>`,
    to: adminEmails.join(', '),
    subject: `[${ticket.ticketNumber}] Mensagem sobre o chamado: ${ticket.title}`,
    html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <div style="max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
                <h2 style="color: #c75a00;">Notificação de Chamado</h2>
                <p>O usuário <strong>${fromUser.name}</strong> enviou uma mensagem sobre o chamado de <strong>${ticket.requester.name}</strong>.</p>
                <p><strong>Mensagem do Usuário:</strong></p>
                <div style="background-color: #fff8f0; border-left: 4px solid #ffae00; padding: 15px; margin: 20px 0;">
                    <p style="margin: 0; font-style: italic;">"${message}"</p>
                </div>
                <p>Para ver o histórico completo e responder, por favor, acesse o sistema Chemisch Suporte.</p>
                <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
                <div style="font-size: 0.9em; color: #777;">
                    <p><strong>ID do Chamado:</strong> ${ticket.ticketNumber}</p>
                    <p><strong>Título:</strong> ${ticket.title}</p>
                    <p><strong>Solicitante Original:</strong> ${ticket.requester.name} (${ticket.requester.email})</p>
                </div>
            </div>
        </div>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('Email para administradores enviado com sucesso:', info.messageId);
    return info;
  } catch (error) {
    console.error('Erro ao enviar email para administradores:', error);
    throw new Error('O serviço de email falhou ao enviar a notificação para os administradores.');
  }
};