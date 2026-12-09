import { store } from '../services/storeService.js';
import { notifyAdminWhatsApp } from '../services/whatsappService.js';

export const getTickets = async (req, res) => {
  try {
    const { raffleId } = req.params;
    const tickets = await store.getTickets(raffleId);
    res.json({ success: true, count: tickets.length, data: tickets });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Reservar boletos por parte del comprador
 * Genera de inmediato la notificación de WhatsApp para el administrador
 */
export const reserveTickets = async (req, res) => {
  try {
    const { raffleId } = req.params;
    const { numbers, buyer_name, buyer_phone, buyer_email, notes } = req.body;

    if (!numbers || !Array.isArray(numbers) || numbers.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'Debes seleccionar al menos un número para reservar.' 
      });
    }

    if (!buyer_name || !buyer_phone) {
      return res.status(400).json({ 
        success: false, 
        message: 'El nombre y teléfono del comprador son obligatorios.' 
      });
    }

    // 1. Obtener detalles de la rifa
    const raffle = await store.getRaffleById(raffleId);
    if (!raffle) {
      return res.status(404).json({ success: false, message: 'La rifa especificada no existe.' });
    }

    if (raffle.status !== 'active') {
      return res.status(400).json({ success: false, message: 'Esta rifa no está activa en este momento.' });
    }

    // 2. Realizar la reserva en base de datos / almacén
    const updatedTickets = await store.reserveTickets(raffleId, {
      numbers,
      buyer_name,
      buyer_phone,
      buyer_email,
      notes,
    });

    // 3. Generar y disparar notificación de WhatsApp para el administrador
    const notification = await notifyAdminWhatsApp({
      adminPhone: raffle.admin_whatsapp || process.env.ADMIN_WHATSAPP,
      raffleTitle: raffle.title,
      rafflePrice: raffle.ticket_price,
      numbers,
      buyerName: buyer_name,
      buyerPhone: buyer_phone,
      buyerEmail: buyer_email,
      notes,
    });

    res.status(200).json({
      success: true,
      message: `¡Número(s) ${numbers.map(n => `#${n}`).join(', ')} reservado(s) con éxito!`,
      tickets: updatedTickets,
      whatsapp: notification,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

/**
 * Modificar estado de un boleto (Panel de Administración)
 * Permite bloquear, marcar como pagado, disponible, reservado y actualizar datos de comprador
 */
export const updateTicketStatus = async (req, res) => {
  try {
    const { raffleId, number } = req.params;
    const { status, buyers, buyer_name, buyer_phone, buyer_email, notes } = req.body;

    if (!status) {
      return res.status(400).json({ success: false, message: 'El campo status es requerido.' });
    }

    const updated = await store.updateTicketStatus(raffleId, number, status, {
      buyers,
      buyer_name,
      buyer_phone,
      buyer_email,
      notes,
    });

    res.json({
      success: true,
      message: `Boleto #${number} actualizado a estado "${status}".`,
      data: updated,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

/**
 * Asignar comprador(es) directamente desde el Panel de Administración (Venta Administrativa / En Sociedad)
 */
export const assignTickets = async (req, res) => {
  try {
    const { raffleId } = req.params;
    const { numbers, buyers, buyer_name, buyer_phone, buyer_email, status, notes } = req.body;

    if (!numbers || !Array.isArray(numbers) || numbers.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'Debes seleccionar al menos un número para asignar.' 
      });
    }

    const validBuyers = Array.isArray(buyers)
      ? buyers.filter(b => b && String(b.name || '').trim().length > 0)
      : [];
    const hasName = validBuyers.length > 0 || (buyer_name && String(buyer_name).trim().length > 0);

    if (!hasName && status !== 'available') {
      return res.status(400).json({ 
        success: false, 
        message: 'El nombre de al menos un comprador es requerido para registrar la venta.' 
      });
    }

    const updated = await store.assignBuyerToTickets(raffleId, {
      numbers,
      buyers: validBuyers.length > 0 ? validBuyers : undefined,
      buyer_name,
      buyer_phone,
      buyer_email,
      status: status || 'paid',
      notes,
    });

    const displayBuyer = validBuyers.length > 1
      ? `${validBuyers.map(b => b.name.trim()).join(', ')} (en sociedad)`
      : (validBuyers[0]?.name?.trim() || buyer_name || 'disponibles');

    res.json({
      success: true,
      message: `Número(s) ${numbers.map(n => `#${n}`).join(', ')} asignado(s) exitosamente a ${displayBuyer}.`,
      data: updated,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

/**
 * Actualización masiva de números (por ejemplo, bloquear una lista de números en bloque)
 */
export const bulkUpdateTickets = async (req, res) => {
  try {
    const { raffleId } = req.params;
    const { numbers, status } = req.body;

    if (!numbers || !Array.isArray(numbers) || numbers.length === 0 || !status) {
      return res.status(400).json({ 
        success: false, 
        message: 'Debes proporcionar una lista de números y el estado deseado.' 
      });
    }

    const updated = await store.bulkUpdateTickets(raffleId, numbers, status);
    res.json({
      success: true,
      message: `${updated.length} boletos actualizados a "${status}".`,
      data: updated,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
