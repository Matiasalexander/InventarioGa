import api from "../api/axios";
import ENDPOINTS from "../config/endpoints";

export const obtenerInventario = async (unidad = null) => {
  const params = {};

  if (unidad) {
    params.unidad = unidad;
  }

  const { data } = await api.get(ENDPOINTS.INVENTARIO, { params });
  return data;
};

export const obtenerInventarioPorId = async (id) => {
  const { data } = await api.get(`${ENDPOINTS.INVENTARIO}/${id}`);
  return data;
};
export const crearInventario = async (formData) => {
    const { data } = await api.post(
        "/inventario",
        formData,
        {
            headers: {
                "Content-Type": "multipart/form-data"
            }
        }
    );

    return data;
};

export const actualizarInventario = async (id, formData) => {
    const { data } = await api.put(
        `/inventario/${id}`,
        formData,
        {
            headers: {
                "Content-Type": "multipart/form-data"
            }
        }
    );

    return data;
};

export const eliminarInventario = async (id) => {
  const { data } = await api.delete(`${ENDPOINTS.INVENTARIO}/${id}`);
  return data;
};

export const exportarInventarioExcel = async (parametros = {}) => {
  const {
    unidad,
    restaurante,
    busqueda,
    filtros = {}
  } = parametros;

  const params = {};

  if (unidad) params.unidad = unidad;
  if (restaurante) params.restaurante = restaurante;
  if (busqueda?.trim()) params.busqueda = busqueda.trim();

  // Enviar los filtros individualmente como query params
  Object.entries(filtros).forEach(([key, value]) => {
    if (value !== "" && value !== null && value !== undefined) {
      params[key] = value;
    }
  });

  const response = await api.get(
    `${ENDPOINTS.INVENTARIO}/exportar-excel`,
    {
      params,
      responseType: "blob",
      timeout: 120000
    }
  );

  return response.data;
};
