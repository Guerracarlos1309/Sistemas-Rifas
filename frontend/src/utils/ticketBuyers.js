/**
 * Extrae de forma uniforme la lista de compradores (individual o en sociedad) de un boleto.
 */
export function getTicketBuyers(ticket) {
  if (!ticket) return [];

  if (Array.isArray(ticket.buyers) && ticket.buyers.length > 0) {
    const valid = ticket.buyers
      .map((b) => ({
        name: String(b?.name || '').trim(),
        phone: b?.phone ? String(b.phone).trim() : '',
      }))
      .filter((b) => b.name.length > 0);
    if (valid.length > 0) return valid;
  }

  if (ticket.buyer_name && String(ticket.buyer_name).trim().length > 0) {
    return [
      {
        name: String(ticket.buyer_name).trim(),
        phone: ticket.buyer_phone ? String(ticket.buyer_phone).trim() : '',
      },
    ];
  }

  return [];
}

/**
 * Devuelve un texto resumido con todos los nombres de los compradores de un boleto.
 */
export function formatTicketBuyersSummary(ticket) {
  const buyers = getTicketBuyers(ticket);
  if (buyers.length === 0) return '';
  return buyers.map((b) => b.name).join(', ');
}

