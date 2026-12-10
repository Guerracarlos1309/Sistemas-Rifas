import { store } from '../services/storeService.js';

export const getCustomers = async (req, res) => {
  try {
    const { search } = req.query;
    const customers = await store.getCustomers(search);
    res.json({ success: true, count: customers.length, data: customers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createCustomer = async (req, res) => {
  try {
    const { full_name, phone, email, notes } = req.body;
    const customer = await store.createCustomer({ full_name, phone, email, notes });
    res.status(201).json({
      success: true,
      message: `Persona "${customer.full_name}" guardada correctamente.`,
      data: customer,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const { full_name, phone, email, notes } = req.body;
    const customer = await store.updateCustomer(id, { full_name, phone, email, notes });
    res.json({
      success: true,
      message: `Datos de "${customer.full_name}" actualizados.`,
      data: customer,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    await store.deleteCustomer(id);
    res.json({ success: true, message: 'Persona eliminada del directorio.' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
