import { store } from '../services/storeService.js';

export const getRaffles = async (req, res) => {
  try {
    const raffles = await store.getRaffles();
    res.json({ success: true, data: raffles });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getRaffleById = async (req, res) => {
  try {
    const { id } = req.params;
    const raffle = await store.getRaffleById(id);
    if (!raffle) {
      return res.status(404).json({ success: false, message: 'Rifa no encontrada' });
    }
    res.json({ success: true, data: raffle });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createRaffle = async (req, res) => {
  try {
    const { title, description, prize, ticket_price, total_numbers, draw_date, image_url, admin_whatsapp } = req.body;
    
    if (!title || !prize || !ticket_price) {
      return res.status(400).json({ 
        success: false, 
        message: 'Título, premio y precio por boleto son obligatorios.' 
      });
    }

    const newRaffle = await store.createRaffle({
      title,
      description,
      prize,
      ticket_price,
      total_numbers: total_numbers || 100,
      draw_date,
      image_url,
      admin_whatsapp,
    });

    res.status(201).json({ 
      success: true, 
      message: 'Rifa creada exitosamente con todos sus boletos generados.', 
      data: newRaffle 
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteRaffle = async (req, res) => {
  try {
    const { id } = req.params;
    await store.deleteRaffle(id);
    res.json({ success: true, message: `Rifa #${id} eliminada correctamente.` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const resetRaffle = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await store.resetRaffleTickets(id);
    res.json({ success: true, message: result.message });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
