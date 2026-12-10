import { pool, isDatabaseConnected, query } from '../config/db.js';
import { hashPassword, verifyPassword } from './authService.js';

/**
 * Almacén en memoria inicial (Fallback si PostgreSQL aún no está configurado)
 */
let inMemoryRaffles = [
  {
    id: 1,
    title: 'Gran Rifa Tecnológica 2026',
    description: '¡Participa por un iPhone 16 Pro Max 256GB o $1,200 USD en efectivo! Sorteo en vivo por Instagram.',
    prize: 'iPhone 16 Pro Max 256GB',
    ticket_price: 10.00,
    total_numbers: 100,
    draw_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    image_url: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=800&q=80',
    status: 'active',
    admin_whatsapp: process.env.ADMIN_WHATSAPP || '573001234567',
    created_at: new Date().toISOString(),
  },
  {
    id: 2,
    title: 'Sorteo Moto Yamaha MT-03',
    description: 'Moto 0 Km modelo 2026 con papeles al día o $4,500 USD de premio directo.',
    prize: 'Moto Yamaha MT-03 2026',
    ticket_price: 25.00,
    total_numbers: 100,
    draw_date: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString(),
    image_url: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80',
    status: 'active',
    admin_whatsapp: process.env.ADMIN_WHATSAPP || '573001234567',
    created_at: new Date().toISOString(),
  }
];

const normalizeBuyerPayload = ({ buyers, buyer_name, buyer_phone } = {}) => {
  let cleanBuyers = [];

  if (Array.isArray(buyers)) {
    cleanBuyers = buyers
      .map(b => ({
        name: String(b?.name || '').trim(),
        phone: b?.phone ? String(b.phone).trim() : null,
      }))
      .filter(b => b.name.length > 0);
  }

  if (cleanBuyers.length === 0 && buyer_name && String(buyer_name).trim().length > 0) {
    cleanBuyers = [{
      name: String(buyer_name).trim(),
      phone: buyer_phone ? String(buyer_phone).trim() : null,
    }];
  }

  const summaryName = cleanBuyers.length > 0
    ? cleanBuyers.map(b => b.name).join(', ')
    : (buyer_name ? String(buyer_name).trim() : null);

  const primaryPhone = cleanBuyers.find(b => b.phone)?.phone
    || (buyer_phone ? String(buyer_phone).trim() : null);

  return {
    buyers: cleanBuyers,
    buyer_name: summaryName || null,
    buyer_phone: primaryPhone || null,
  };
};

// Generador de números para la rifa (ej. 100 números: "00", "01", ..., "99")
const generateInitialTickets = (raffleId, totalNumbers = 100) => {
  const padLength = totalNumbers > 100 ? 3 : 2;
  const tickets = [];
  for (let i = 0; i < totalNumbers; i++) {
    const numStr = String(i).padStart(padLength, '0');
    // Marcamos algunos de ejemplo para demostración visual
    let status = 'available';
    let buyer_name = null;
    let buyer_phone = null;

    if (raffleId === 1 && (i === 7 || i === 23)) {
      status = 'paid';
      buyer_name = i === 7 ? 'Carlos Gómez' : 'María Rodríguez';
      buyer_phone = '573110002233';
    } else if (raffleId === 1 && (i === 15 || i === 44)) {
      status = 'reserved';
      buyer_name = 'Juan Pérez';
      buyer_phone = '573229998877';
    } else if (raffleId === 1 && i === 50) {
      status = 'blocked';
    }

    tickets.push({
      id: `${raffleId}-${numStr}`,
      raffle_id: raffleId,
      number: numStr,
      status,
      buyer_name,
      buyer_phone,
      buyer_email: buyer_name ? `${buyer_name.toLowerCase().replace(/\s+/g, '')}@ejemplo.com` : null,
      buyers: buyer_name ? [{ name: buyer_name, phone: buyer_phone }] : [],
      notes: null,
      reserved_at: status !== 'available' ? new Date().toISOString() : null,
      created_at: new Date().toISOString(),
    });
  }
  return tickets;
};

let inMemoryTickets = {
  1: generateInitialTickets(1, 100),
  2: generateInitialTickets(2, 100),
};

let inMemoryCustomers = [
  {
    id: 1,
    full_name: 'Carlos Gómez',
    phone: '573110002233',
    email: null,
    notes: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 2,
    full_name: 'María Rodríguez',
    phone: '573110002233',
    email: null,
    notes: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 3,
    full_name: 'Juan Pérez',
    phone: '573229998877',
    email: null,
    notes: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

let inMemoryAdmins = [
  {
    id: 1,
    username: 'admin',
    full_name: 'Administrador Principal',
    password_hash: hashPassword(process.env.ADMIN_SECRET_KEY || 'admin12345'),
    role: 'admin',
    created_at: new Date().toISOString(),
  },
];

export const store = {
  // ------------------- RIFAS -------------------
  async getRaffles() {
    if (isDatabaseConnected) {
      try {
        const res = await query('SELECT * FROM raffles ORDER BY id ASC');
        return res.rows;
      } catch (err) {
        console.error('Error al obtener rifas de PostgreSQL:', err.message);
      }
    }
    return inMemoryRaffles;
  },

  async getRaffleById(id) {
    const numId = parseInt(id, 10);
    if (isDatabaseConnected) {
      try {
        const res = await query('SELECT * FROM raffles WHERE id = $1', [numId]);
        return res.rows[0] || null;
      } catch (err) {
        console.error('Error al obtener rifa de PostgreSQL:', err.message);
      }
    }
    return inMemoryRaffles.find(r => r.id === numId) || null;
  },

  async createRaffle(data) {
    const totalNumbers = parseInt(data.total_numbers || 100, 10);
    const adminPhone = data.admin_whatsapp || process.env.ADMIN_WHATSAPP || '573001234567';

    if (isDatabaseConnected) {
      try {
        const insertRes = await query(
          `INSERT INTO raffles (title, description, prize, ticket_price, total_numbers, draw_date, image_url, status, admin_whatsapp)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
           RETURNING *`,
          [
            data.title,
            data.description || '',
            data.prize,
            parseFloat(data.ticket_price),
            totalNumbers,
            data.draw_date || null,
            data.image_url || null,
            data.status || 'active',
            adminPhone,
          ]
        );
        const newRaffle = insertRes.rows[0];

        // Crear boletos en PostgreSQL
        const padLength = totalNumbers > 100 ? 3 : 2;
        for (let i = 0; i < totalNumbers; i++) {
          const numStr = String(i).padStart(padLength, '0');
          await query(
            'INSERT INTO tickets (raffle_id, number, status) VALUES ($1, $2, $3)',
            [newRaffle.id, numStr, 'available']
          );
        }

        return newRaffle;
      } catch (err) {
        console.error('Error al crear rifa en PostgreSQL:', err.message);
      }
    }

    // Fallback en memoria
    const newId = inMemoryRaffles.length > 0 ? Math.max(...inMemoryRaffles.map(r => r.id)) + 1 : 1;
    const newRaffle = {
      id: newId,
      title: data.title,
      description: data.description || '',
      prize: data.prize,
      ticket_price: parseFloat(data.ticket_price),
      total_numbers: totalNumbers,
      draw_date: data.draw_date || null,
      image_url: data.image_url || 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80',
      status: data.status || 'active',
      admin_whatsapp: adminPhone,
      created_at: new Date().toISOString(),
    };

    inMemoryRaffles.push(newRaffle);
    inMemoryTickets[newId] = generateInitialTickets(newId, totalNumbers);
    return newRaffle;
  },

  async deleteRaffle(id) {
    const numId = parseInt(id, 10);
    if (isDatabaseConnected) {
      try {
        await query('DELETE FROM raffles WHERE id = $1', [numId]);
        return true;
      } catch (err) {
        console.error('Error al eliminar rifa en PostgreSQL:', err.message);
      }
    }

    inMemoryRaffles = inMemoryRaffles.filter(r => r.id !== numId);
    delete inMemoryTickets[numId];
    return true;
  },

  // ------------------- BOLETOS / NÚMEROS -------------------
  async getTickets(raffleId) {
    const numId = parseInt(raffleId, 10);
    if (isDatabaseConnected) {
      try {
        const res = await query('SELECT * FROM tickets WHERE raffle_id = $1 ORDER BY number ASC', [numId]);
        return res.rows;
      } catch (err) {
        console.error('Error al obtener boletos de PostgreSQL:', err.message);
      }
    }

    if (!inMemoryTickets[numId]) {
      const raffle = inMemoryRaffles.find(r => r.id === numId);
      inMemoryTickets[numId] = generateInitialTickets(numId, raffle ? raffle.total_numbers : 100);
    }
    return inMemoryTickets[numId];
  },

  // Reservar boletos (cliente final)
  async reserveTickets(raffleId, { numbers, buyer_name, buyer_phone, buyer_email, notes }) {
    const numId = parseInt(raffleId, 10);
    const normalized = normalizeBuyerPayload({ buyer_name, buyer_phone });

    if (isDatabaseConnected) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        // Validar disponibilidad
        const checkQuery = `
          SELECT number, status FROM tickets 
          WHERE raffle_id = $1 AND number = ANY($2::text[])
        `;
        const checkRes = await client.query(checkQuery, [numId, numbers]);
        const unavailable = checkRes.rows.filter(t => t.status !== 'available');

        if (unavailable.length > 0) {
          await client.query('ROLLBACK');
          const numbersTaken = unavailable.map(t => `#${t.number}`).join(', ');
          throw new Error(`Los siguientes números ya no están disponibles: ${numbersTaken}`);
        }

        const updateQuery = `
          UPDATE tickets 
          SET status = 'reserved', 
              buyer_name = $1, 
              buyer_phone = $2, 
              buyer_email = $3, 
              buyers = $4::jsonb,
              notes = $5, 
              reserved_at = NOW(),
              updated_at = NOW()
          WHERE raffle_id = $6 AND number = ANY($7::text[])
          RETURNING *
        `;
        const updated = await client.query(updateQuery, [
          normalized.buyer_name,
          normalized.buyer_phone,
          buyer_email,
          JSON.stringify(normalized.buyers),
          notes,
          numId,
          numbers,
        ]);
        await client.query('COMMIT');
        return updated.rows;
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
    }

    // Fallback en memoria
    if (!inMemoryTickets[numId]) {
      throw new Error('La rifa solicitada no existe.');
    }

    const ticketsList = inMemoryTickets[numId];
    const unavailable = ticketsList.filter(t => numbers.includes(t.number) && t.status !== 'available');
    if (unavailable.length > 0) {
      const numbersTaken = unavailable.map(t => `#${t.number}`).join(', ');
      throw new Error(`Los siguientes números ya no están disponibles: ${numbersTaken}`);
    }

    const updated = [];
    ticketsList.forEach(t => {
      if (numbers.includes(t.number)) {
        t.status = 'reserved';
        t.buyer_name = normalized.buyer_name;
        t.buyer_phone = normalized.buyer_phone;
        t.buyer_email = buyer_email;
        t.buyers = normalized.buyers;
        t.notes = notes;
        t.reserved_at = new Date().toISOString();
        updated.push({ ...t });
      }
    });

    return updated;
  },

  // Actualizar estado de boleto por el administrador (bloquear, pagar, liberar, asignar comprador)
  async updateTicketStatus(raffleId, number, status, extraData = {}) {
    const numId = parseInt(raffleId, 10);
    const validStatuses = ['available', 'reserved', 'paid', 'blocked'];
    if (!validStatuses.includes(status)) {
      throw new Error(`Estado inválido. Opciones válidas: ${validStatuses.join(', ')}`);
    }

    const hasBuyerUpdate = extraData.buyers !== undefined || extraData.buyer_name !== undefined || extraData.buyer_phone !== undefined;
    const normalized = hasBuyerUpdate ? normalizeBuyerPayload(extraData) : null;

    if (isDatabaseConnected) {
      try {
        let updateSql = `
          UPDATE tickets 
          SET status = $1, updated_at = NOW()
        `;
        const params = [status];
        let paramIndex = 2;

        if (status === 'available') {
          updateSql += `, buyer_name = NULL, buyer_phone = NULL, buyer_email = NULL, buyers = '[]'::jsonb, notes = NULL, reserved_at = NULL `;
        } else {
          if (normalized) {
            updateSql += `, buyer_name = $${paramIndex++}, buyer_phone = $${paramIndex++}, buyers = $${paramIndex++}::jsonb `;
            params.push(normalized.buyer_name, normalized.buyer_phone, JSON.stringify(normalized.buyers));
          }
          if (extraData.buyer_email !== undefined) {
            updateSql += `, buyer_email = $${paramIndex++} `;
            params.push(extraData.buyer_email);
          }
          if (extraData.notes !== undefined) {
            updateSql += `, notes = $${paramIndex++} `;
            params.push(extraData.notes);
          }
          updateSql += `, reserved_at = COALESCE(reserved_at, NOW()) `;
        }

        updateSql += ` WHERE raffle_id = $${paramIndex++} AND number = $${paramIndex++} RETURNING *`;
        params.push(numId, number);

        const res = await query(updateSql, params);
        if (status !== 'available' && normalized?.buyers?.length > 0) {
          await this.syncCustomersFromBuyers(normalized.buyers);
        }
        return res.rows[0];
      } catch (err) {
        console.error('Error al actualizar boleto en PostgreSQL:', err.message);
      }
    }

    // Memoria
    const tickets = inMemoryTickets[numId] || [];
    const ticket = tickets.find(t => t.number === number);
    if (!ticket) {
      throw new Error(`El boleto #${number} no existe en esta rifa.`);
    }

    ticket.status = status;
    if (status === 'available') {
      ticket.buyer_name = null;
      ticket.buyer_phone = null;
      ticket.buyer_email = null;
      ticket.buyers = [];
      ticket.notes = null;
      ticket.reserved_at = null;
    } else {
      if (normalized) {
        ticket.buyer_name = normalized.buyer_name;
        ticket.buyer_phone = normalized.buyer_phone;
        ticket.buyers = normalized.buyers;
        if (normalized.buyers.length > 0) {
          await this.syncCustomersFromBuyers(normalized.buyers);
        }
      }
      if (extraData.buyer_email !== undefined) ticket.buyer_email = extraData.buyer_email;
      if (extraData.notes !== undefined) ticket.notes = extraData.notes;
      if (!ticket.reserved_at) ticket.reserved_at = new Date().toISOString();
    }

    return ticket;
  },

  // Asignar comprador(es) a números por parte del administrador (soporta compras individuales o en sociedad)
  async assignBuyerToTickets(raffleId, { numbers, buyers, buyer_name, buyer_phone, buyer_email, status = 'paid', notes }) {
    const numId = parseInt(raffleId, 10);
    const validStatuses = ['available', 'reserved', 'paid', 'blocked'];
    const finalStatus = validStatuses.includes(status) ? status : 'paid';
    const normalized = normalizeBuyerPayload({ buyers, buyer_name, buyer_phone });

    if (isDatabaseConnected) {
      const reservedAtSql = finalStatus === 'available' ? 'NULL' : 'COALESCE(reserved_at, NOW())';
      const updateQuery = `
        UPDATE tickets 
        SET status = $1, 
            buyer_name = $2, 
            buyer_phone = $3, 
            buyer_email = $4, 
            buyers = $5::jsonb,
            notes = $6, 
            reserved_at = ${reservedAtSql},
            updated_at = NOW()
        WHERE raffle_id = $7 AND number = ANY($8::text[])
        RETURNING *
      `;
      const res = await query(updateQuery, [
        finalStatus,
        finalStatus === 'available' ? null : normalized.buyer_name,
        finalStatus === 'available' ? null : normalized.buyer_phone,
        finalStatus === 'available' ? null : (buyer_email || null),
        finalStatus === 'available' ? '[]' : JSON.stringify(normalized.buyers),
        finalStatus === 'available' ? null : (notes || null),
        numId,
        numbers
      ]);
      if (finalStatus !== 'available' && normalized.buyers.length > 0) {
        await this.syncCustomersFromBuyers(normalized.buyers);
      }
      return res.rows;
    }

    // Memoria
    const ticketsList = inMemoryTickets[numId] || [];
    const updated = [];
    ticketsList.forEach(t => {
      if (numbers.includes(t.number)) {
        t.status = finalStatus;
        if (finalStatus === 'available') {
          t.buyer_name = null;
          t.buyer_phone = null;
          t.buyer_email = null;
          t.buyers = [];
          t.notes = null;
          t.reserved_at = null;
        } else {
          t.buyer_name = normalized.buyer_name;
          t.buyer_phone = normalized.buyer_phone;
          t.buyer_email = buyer_email !== undefined ? buyer_email : t.buyer_email;
          t.buyers = normalized.buyers;
          t.notes = notes !== undefined ? notes : t.notes;
          t.reserved_at = t.reserved_at || new Date().toISOString();
        }
        updated.push({ ...t });
      }
    });
    if (finalStatus !== 'available' && normalized.buyers.length > 0) {
      await this.syncCustomersFromBuyers(normalized.buyers);
    }
    return updated;
  },

  // Bloqueo masivo de números
  async bulkUpdateTickets(raffleId, numbers, status) {
    const numId = parseInt(raffleId, 10);
    if (isDatabaseConnected) {
      try {
        const updateSql = status === 'available'
          ? `
            UPDATE tickets
            SET status = $1, buyer_name = NULL, buyer_phone = NULL, buyer_email = NULL, buyers = '[]'::jsonb, notes = NULL, reserved_at = NULL, updated_at = NOW()
            WHERE raffle_id = $2 AND number = ANY($3::text[])
            RETURNING *
          `
          : `
            UPDATE tickets 
            SET status = $1, updated_at = NOW()
            WHERE raffle_id = $2 AND number = ANY($3::text[])
            RETURNING *
          `;
        const res = await query(updateSql, [status, numId, numbers]);
        return res.rows;
      } catch (err) {
        console.error('Error en bulkUpdateTickets de PostgreSQL:', err.message);
      }
    }

    const tickets = inMemoryTickets[numId] || [];
    const updated = [];
    tickets.forEach(t => {
      if (numbers.includes(t.number)) {
        t.status = status;
        if (status === 'available') {
          t.buyer_name = null;
          t.buyer_phone = null;
          t.buyer_email = null;
          t.buyers = [];
          t.notes = null;
          t.reserved_at = null;
        }
        updated.push({ ...t });
      }
    });
    return updated;
  },

  // Limpiar / Reiniciar todos los números de una rifa a disponibles
  async resetRaffleTickets(raffleId) {
    const numId = parseInt(raffleId, 10);

    if (isDatabaseConnected) {
      try {
        await query(
          `UPDATE tickets 
           SET status = 'available', 
               buyer_name = NULL, 
               buyer_phone = NULL, 
               buyer_email = NULL, 
               buyers = '[]'::jsonb,
               notes = NULL, 
               reserved_at = NULL, 
               updated_at = NOW()
           WHERE raffle_id = $1`,
          [numId]
        );
        return { success: true, message: `Todos los números de la rifa ${numId} han sido liberados.` };
      } catch (err) {
        console.error('Error al resetear boletos en PostgreSQL:', err.message);
      }
    }

    // Memoria
    const raffle = inMemoryRaffles.find(r => r.id === numId);
    if (!raffle) {
      throw new Error('Rifa no encontrada.');
    }

    inMemoryTickets[numId] = generateInitialTickets(numId, raffle.total_numbers);
    // Asegurar que todos estén en 'available'
    inMemoryTickets[numId].forEach(t => {
      t.status = 'available';
      t.buyer_name = null;
      t.buyer_phone = null;
      t.buyer_email = null;
      t.buyers = [];
      t.notes = null;
      t.reserved_at = null;
    });

    return { success: true, message: `Todos los números de la rifa #${numId} han sido liberados y están disponibles.` };
  },

  // ------------------- PERSONAS / CLIENTES FRECUENTES (ADMIN) -------------------
  async getCustomers(search = '') {
    const term = String(search || '').trim();

    if (isDatabaseConnected) {
      try {
        if (term) {
          const like = `%${term}%`;
          const res = await query(
            `SELECT * FROM customers
             WHERE full_name ILIKE $1 OR COALESCE(phone, '') ILIKE $1
             ORDER BY LOWER(full_name) ASC`,
            [like]
          );
          return res.rows;
        }
        const res = await query('SELECT * FROM customers ORDER BY LOWER(full_name) ASC');
        return res.rows;
      } catch (err) {
        console.error('Error al obtener personas de PostgreSQL:', err.message);
      }
    }

    const lower = term.toLowerCase();
    return [...inMemoryCustomers]
      .filter(c => {
        if (!lower) return true;
        return (
          c.full_name.toLowerCase().includes(lower) ||
          (c.phone && c.phone.toLowerCase().includes(lower))
        );
      })
      .sort((a, b) => a.full_name.localeCompare(b.full_name, 'es'));
  },

  async createCustomer({ full_name, phone, email, notes }) {
    const cleanName = String(full_name || '').trim();
    const cleanPhone = phone ? String(phone).trim() : null;
    const cleanEmail = email ? String(email).trim() : null;
    const cleanNotes = notes ? String(notes).trim() : null;

    if (!cleanName) {
      throw new Error('El nombre completo de la persona es obligatorio.');
    }

    if (isDatabaseConnected) {
      try {
        const dupCheck = await query(
          `SELECT id FROM customers
           WHERE LOWER(full_name) = LOWER($1) AND COALESCE(phone, '') = COALESCE($2, '')`,
          [cleanName, cleanPhone || '']
        );
        if (dupCheck.rowCount > 0) {
          throw new Error('Ya existe una persona registrada con ese nombre y teléfono.');
        }

        const res = await query(
          `INSERT INTO customers (full_name, phone, email, notes)
           VALUES ($1, $2, $3, $4)
           RETURNING *`,
          [cleanName, cleanPhone, cleanEmail, cleanNotes]
        );
        return res.rows[0];
      } catch (err) {
        if (err.message.includes('Ya existe')) throw err;
        console.error('Error al crear persona en PostgreSQL:', err.message);
      }
    }

    const exists = inMemoryCustomers.some(
      c => c.full_name.toLowerCase() === cleanName.toLowerCase() && (c.phone || '') === (cleanPhone || '')
    );
    if (exists) {
      throw new Error('Ya existe una persona registrada con ese nombre y teléfono.');
    }

    const newId = inMemoryCustomers.length > 0 ? Math.max(...inMemoryCustomers.map(c => c.id)) + 1 : 1;
    const newCustomer = {
      id: newId,
      full_name: cleanName,
      phone: cleanPhone,
      email: cleanEmail,
      notes: cleanNotes,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    inMemoryCustomers.push(newCustomer);
    return newCustomer;
  },

  async updateCustomer(id, { full_name, phone, email, notes }) {
    const numId = parseInt(id, 10);
    const cleanName = String(full_name || '').trim();
    const cleanPhone = phone !== undefined ? (String(phone || '').trim() || null) : undefined;
    const cleanEmail = email !== undefined ? (String(email || '').trim() || null) : undefined;
    const cleanNotes = notes !== undefined ? (String(notes || '').trim() || null) : undefined;

    if (!cleanName) {
      throw new Error('El nombre completo de la persona es obligatorio.');
    }

    if (isDatabaseConnected) {
      try {
        const res = await query(
          `UPDATE customers
           SET full_name = $1,
               phone = CASE WHEN $2::boolean THEN $3 ELSE phone END,
               email = CASE WHEN $4::boolean THEN $5 ELSE email END,
               notes = CASE WHEN $6::boolean THEN $7 ELSE notes END,
               updated_at = NOW()
           WHERE id = $8
           RETURNING *`,
          [
            cleanName,
            cleanPhone !== undefined,
            cleanPhone ?? null,
            cleanEmail !== undefined,
            cleanEmail ?? null,
            cleanNotes !== undefined,
            cleanNotes ?? null,
            numId,
          ]
        );
        if (res.rowCount === 0) throw new Error('Persona no encontrada.');
        return res.rows[0];
      } catch (err) {
        if (err.message === 'Persona no encontrada.') throw err;
        console.error('Error al actualizar persona en PostgreSQL:', err.message);
      }
    }

    const customer = inMemoryCustomers.find(c => c.id === numId);
    if (!customer) throw new Error('Persona no encontrada.');

    customer.full_name = cleanName;
    if (cleanPhone !== undefined) customer.phone = cleanPhone;
    if (cleanEmail !== undefined) customer.email = cleanEmail;
    if (cleanNotes !== undefined) customer.notes = cleanNotes;
    customer.updated_at = new Date().toISOString();
    return { ...customer };
  },

  async deleteCustomer(id) {
    const numId = parseInt(id, 10);

    if (isDatabaseConnected) {
      try {
        const res = await query('DELETE FROM customers WHERE id = $1 RETURNING id', [numId]);
        if (res.rowCount === 0) throw new Error('Persona no encontrada.');
        return true;
      } catch (err) {
        if (err.message === 'Persona no encontrada.') throw err;
        console.error('Error al eliminar persona en PostgreSQL:', err.message);
      }
    }

    const beforeLen = inMemoryCustomers.length;
    inMemoryCustomers = inMemoryCustomers.filter(c => c.id !== numId);
    if (inMemoryCustomers.length === beforeLen) throw new Error('Persona no encontrada.');
    return true;
  },

  // Guarda automáticamente compradores nuevos en el directorio interno del administrador
  async syncCustomersFromBuyers(buyers = []) {
    if (!Array.isArray(buyers) || buyers.length === 0) return;

    for (const b of buyers) {
      const cleanName = String(b?.name || '').trim();
      const cleanPhone = b?.phone ? String(b.phone).trim() : null;
      if (!cleanName) continue;

      if (isDatabaseConnected) {
        try {
          const existing = await query(
            `SELECT id, phone FROM customers WHERE LOWER(full_name) = LOWER($1) LIMIT 1`,
            [cleanName]
          );
          if (existing.rowCount === 0) {
            await query(
              'INSERT INTO customers (full_name, phone) VALUES ($1, $2)',
              [cleanName, cleanPhone]
            );
          } else if (cleanPhone && !existing.rows[0].phone) {
            await query(
              'UPDATE customers SET phone = $1, updated_at = NOW() WHERE id = $2',
              [cleanPhone, existing.rows[0].id]
            );
          }
          continue;
        } catch (err) {
          console.error('Error al sincronizar persona en PostgreSQL:', err.message);
        }
      }

      const existingMem = inMemoryCustomers.find(
        c => c.full_name.toLowerCase() === cleanName.toLowerCase()
      );
      if (!existingMem) {
        const newId = inMemoryCustomers.length > 0 ? Math.max(...inMemoryCustomers.map(c => c.id)) + 1 : 1;
        inMemoryCustomers.push({
          id: newId,
          full_name: cleanName,
          phone: cleanPhone,
          email: null,
          notes: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });
      } else if (cleanPhone && !existingMem.phone) {
        existingMem.phone = cleanPhone;
        existingMem.updated_at = new Date().toISOString();
      }
    }
  },

  // ------------------- AUTENTICACIÓN DE ADMINISTRADOR -------------------
  async ensureDefaultAdmin() {
    const defaultUsername = process.env.ADMIN_USERNAME || 'admin';
    const defaultPassword = process.env.ADMIN_SECRET_KEY || 'admin12345';

    if (isDatabaseConnected) {
      try {
        const existing = await query('SELECT id FROM admins WHERE LOWER(username) = LOWER($1)', [defaultUsername]);
        if (existing.rowCount === 0) {
          await query(
            'INSERT INTO admins (username, full_name, password_hash, role) VALUES ($1, $2, $3, $4)',
            [defaultUsername, 'Administrador Principal', hashPassword(defaultPassword), 'admin']
          );
          console.log(`✅ [Auth] Usuario administrador inicial "${defaultUsername}" creado en PostgreSQL.`);
        }
      } catch (err) {
        console.error('Error al inicializar administrador en PostgreSQL:', err.message);
      }
    }
  },

  async authenticateAdmin(username, password) {
    const cleanUser = String(username || '').trim().toLowerCase();
    const cleanPass = String(password || '');
    if (!cleanUser || !cleanPass) return null;

    if (isDatabaseConnected) {
      try {
        await this.ensureDefaultAdmin();
        const res = await query(
          'SELECT id, username, full_name, password_hash, role FROM admins WHERE LOWER(username) = $1 LIMIT 1',
          [cleanUser]
        );
        if (res.rowCount > 0) {
          const admin = res.rows[0];
          if (!verifyPassword(cleanPass, admin.password_hash)) return null;
          return {
            id: admin.id,
            username: admin.username,
            full_name: admin.full_name,
            role: admin.role,
          };
        }
        return null;
      } catch (err) {
        console.error('Error al autenticar administrador en PostgreSQL:', err.message);
      }
    }

    const memAdmin = inMemoryAdmins.find(a => a.username.toLowerCase() === cleanUser);
    if (!memAdmin || !verifyPassword(cleanPass, memAdmin.password_hash)) return null;
    return {
      id: memAdmin.id,
      username: memAdmin.username,
      full_name: memAdmin.full_name,
      role: memAdmin.role,
    };
  }
};
