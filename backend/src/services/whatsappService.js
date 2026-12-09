/**
 * Servicio de Notificaciones por WhatsApp
 * Soporta enlace directo (wa.me / api.whatsapp.com) y ganchos para APIs de mensajería (Meta Cloud API, Twilio, etc.)
 */

export const generateWhatsAppNotification = ({
  adminPhone,
  raffleTitle,
  rafflePrice,
  numbers,
  buyerName,
  buyerPhone,
  buyerEmail,
  notes,
}) => {
  const total = (numbers.length * parseFloat(rafflePrice || 0)).toFixed(2);
  const formattedNumbers = numbers.map(n => `#${n}`).join(', ');
  const dateStr = new Date().toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' });

  // Formato elegante y profesional para el mensaje de WhatsApp
  const message = 
`🔔 *¡NUEVA SELECCIÓN DE BOLETOS!* 🎟️
━━━━━━━━━━━━━━━━━━
🏆 *Rifa:* ${raffleTitle}
🔢 *Número(s):* ${formattedNumbers}
💵 *Valor por boleto:* $${parseFloat(rafflePrice || 0).toFixed(2)}
💰 *Total a Liquidar:* $${total}
━━━━━━━━━━━━━━━━━━
👤 *Datos del Comprador:*
• *Nombre:* ${buyerName}
• *Teléfono:* ${buyerPhone || 'No especificado'}
• *Correo:* ${buyerEmail || 'No especificado'}
${notes ? `• *Nota:* ${notes}\n` : ''}📅 *Fecha:* ${dateStr}
━━━━━━━━━━━━━━━━━━
⚡ *Estado:* Pendiente de confirmación de pago.`;

  // Limpiar número telefónico (solo dígitos)
  const cleanPhone = String(adminPhone || '').replace(/\D/g, '');

  // Enlaces de WhatsApp
  const directUrl = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(message)}`;
  const waMeUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;

  return {
    recipient: cleanPhone,
    message,
    directUrl,
    waMeUrl,
    total,
  };
};

/**
 * Enviar notificación al administrador
 * En desarrollo, genera y registra el enlace; si hay API configurada, hace la petición HTTP
 */
export const notifyAdminWhatsApp = async (notificationData) => {
  const details = generateWhatsAppNotification(notificationData);

  console.log('\n================== 📱 NOTIFICACIÓN WHATSAPP ==================');
  console.log(`Destinatario (Admin): +${details.recipient}`);
  console.log('Mensaje:\n' + details.message);
  console.log(`Enlace directo para abrir chat: ${details.directUrl}`);
  console.log('==============================================================\n');

  // Si en el futuro se configura una API como Meta Cloud API o Twilio:
  if (process.env.WHATSAPP_PROVIDER === 'cloud_api' && process.env.WHATSAPP_TOKEN) {
    try {
      // Llamada opcional a Meta Cloud API
      console.log('Enviando vía Meta Cloud API...');
    } catch (err) {
      console.error('Error al enviar mediante Cloud API:', err.message);
    }
  }

  return details;
};
