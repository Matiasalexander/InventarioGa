import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "react-toastify";
import MensajeModal from "../components/MensajeModal";
//componente del qr
import EquipoQRModal from "../components/EquipoModal";
import {
  crearInventario,
  actualizarInventario,
  obtenerInventarioPorId
} from "../services/inventarioService";

import LicenciaDetalleModal from "../components/LicenciaDetalleModal";


import { obtenerCatalogos } from "../services/catalogosService";

import { obtenerMisUnidades } from "../services/usuariosService";

import {
  obtenerLicenciasDisponibles,
  asignarLicenciaAEquipo, obtenerLicenciasPorEquipo, liberarLicenciaDeEquipo
} from "../services/licenciasService";

const codigosDisponibles = [
  "BC1", //pearl cove
  "CABANAS", // lit cabanas
  "FB1-1", // Food Hall
  "FB1-2", // Mingos, long necks
  "FB2-1", //Calypso Lagoon Bar & Grill
  "FB2-2", //Starfish lagoon bar and grill
  "FB3.1", //snack bar 1 blue
  "FB3.2", //snack bar 2 red
  "FB3.3",
  "FB4.1", //snack bar starfish
  "FB4.2", //snack bar calypso
  "FB6", //sunshine wings
  "FB7.1", //surf and sauce
  "FB7.2", //gills grill
  "FB12", //snack shack
  "RESPALDO", //sin codigo de unidad específico
  "SITE CK" //sin código de unidad específico
];

const codigoRevenueCenters = {
  "BC1": [14],
  "FB1-1": [16],
  "FB1-2": [17, 18],
  "FB2-1": [19],
  "FB2-2": [20],
  "FB3.1": [21],
  "FB3.2": [22],
  "FB4.1": [23],
  "FB4.2": [24],
  "FB6": [25],
  "FB7.1": [26],
  "FB7.2": [27],
  "FB12": [28]
};

import {
  obtenerConfigEquipo,
  tieneEspecificacionesTecnicas,
  tieneCampoEquipo,
  requiereIP,
  permiteAccesosRemotos,
  permiteOmitirAccesosRemotos, permiteOmitirFechaGarantia
} from "../config/equiposConfig";

import "../styles/InventarioFormPage.css";

function InventarioFormPage({
  id = null,
  setLoading,
  onClose,
  onSuccess
}) {
  const esEdicion = Boolean(id);
  const [restaurantesPermitidos, setRestaurantesPermitidos] = useState([]);
  const [sinSerial, setSinSerial] = useState(false);
  const [guardadoExitoso, setGuardadoExitoso] = useState(false);
  const [guardandoEquipo, setGuardandoEquipo] = useState(false);

  //ESTADOS LICENCIA
  // =========================================================
  // LICENCIAS DEL EQUIPO — SPRINT L4.4-B
  // =========================================================

  const [idLicenciaDetalle, setIdLicenciaDetalle] = useState(null);
  const [licenciasDisponibles, setLicenciasDisponibles] =
    useState([]);

  const [licenciasSeleccionadas, setLicenciasSeleccionadas] =
    useState([]);

  const [cargandoLicencias, setCargandoLicencias] =
    useState(false);

  const [mostrarSelectorLicencias, setMostrarSelectorLicencias] =
    useState(false);

  const [licenciasDesplegadas, setLicenciasDesplegadas] = useState(false);

  const obtenerIdLicencia = (licencia) =>
    Number(licencia.ID_LICENCIA);

  const [errorLicencias, setErrorLicencias] =
    useState("");

  const [licenciasAsignadas, setLicenciasAsignadas] =
    useState([]);

  const [errorLicenciasAsignadas, setErrorLicenciasAsignadas] =
    useState("");

  const [puedeAgregarLicencias, setPuedeAgregarLicencias] =
    useState(false);

  const [licenciaDesvinculando, setLicenciaDesvinculando] = useState(null);

  //función para abrir detalle
  const abrirDetalleLicencia = (idLicencia) => {
    if (!idLicencia) return;
    setIdLicenciaDetalle(idLicencia);
  };
  //ESTADOS DEL QR
  const [mostrarQR, setMostrarQR] = useState(false);
  const [nombreEquipoQR, setNombreEquipoQR] = useState("");
  const [idEquipoQR, setIdEquipoQR] = useState(null);

  // =========================================================
  // CONFIGURACIÓN DEL WIZARD
  // =========================================================

  const [pasoInventario, setPasoInventario] = useState(1);
  const [omitirAccesosRemotos, setOmitirAccesosRemotos] = useState(false);

  const totalPasos = 5;

  // =========================================================
  // CONSTANTES
  // =========================================================

  const estadosFisicos = [
    "Bueno",
    "Regular",
    "Dañado"
  ];

  const tiposImpresoras = [
    "Impresora térmica",
    "Impresora de impacto",
    "Impresora en general"
  ];

  const tiposConexiones = [
    "wifi",
    "Bluetooth",
    "Ethernet",
    "Serial",
    "Serial y Ethernet"
  ];

  // =========================================================
  // ESTADOS
  // =========================================================

  const [errorSerial, setErrorSerial] = useState("");

  const [foto, setFoto] = useState(null);

  const [preview, setPreview] = useState("");

  const [correo, setCorreo] = useState("");

  const [catalogos, setCatalogos] = useState({
    restaurantes: [],
    unidades: [],
    tiposEquipo: [],
    marcas: [],
    modelos: [],
    estatus: [],
    departamentos: [],
    procesadores: [],
    modelosProcesador: [],
    memoriasRam: [],
    discoDuro: [],
    sistemasOperativos: [],
    revenueCenters: []
  });

  const [modelosFiltrados, setModelosFiltrados] =
    useState([]);

  const [localidadesFiltradas, setLocalidadesFiltradas] =
    useState([]);

  const [modelosProcesadorFiltrados, setModelosProcesadorFiltrados] =
    useState([]);

  const [modelosRamFiltrados, setModelosRamFiltrados] =
    useState([]);

  const [modelosDiscoFiltrados, setModeloDiscoFiltrados] =
    useState([]);

  const [formulario, setFormulario] = useState({
    ID_RESTAURANTE: "",
    ID_UNIDAD: "",
    LOCALIDAD: "",
    UBICACION: "",
    CODIGO_UNIDAD: "",
    ID_REVENUE_CENTER: "",

    ID_TIPO_EQUIPO: "",
    NOMBRE_EQUIPO: "",

    ID_DEPARTAMENTO: "",
    PUESTO: "",

    SERIAL: "",

    FECHA_FABRICACION: "",
    FECHA_GARANTIA: "",
    FECHA_INICIO: "",
    FECHA_REGISTRO: "",

    Grestante: "",
    Auso: "",

    ID_DISCO: "",
    ID_RAM: "",
    ID_PROCESADOR: "",
    MODELO_PROCESADOR: "",
    ID_SISTEMA_OPERATIVO: "",

    TIPO_IMPRESORA: "",
    CONEXION: "",

    ID_MARCA: "",
    MODELO: "",

    IP: "",
    PUERTO: "",

    ID_ESTATUS: "",
    ESTADO_FISICO: "",

    CORREO: "",

    ACCESO_TEAM_VIEWER: "",
    CONTRASEÑA_TEAM_VIEWER: "",

    ACCESO_ANYDESK: "",
    CONTRASEÑA_ANYDESK: "",

    FOTO: null,

    COMENTARIO: ""
  });

  // =========================================================
  // UTILIDADES
  // =========================================================

  const normalizarTexto = (valor) => {
    return (valor || "")
      .toString()
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toUpperCase();
  };

  const esLicenciaGratuita = (licencia) =>
    normalizarTexto(licencia.TIPO_LICENCIA) === "GRATUITA" ||
    licencia.ES_COMPARTIDA === true ||
    licencia.ES_COMPARTIDA === 1;

  const formatearFecha = (fecha) => {
    if (!fecha) return "";

    return String(fecha).split("T")[0];
  };

  // =========================================================
  // RESTAURANTE SELECCIONADO
  // =========================================================

  const restauranteSeleccionado =
    catalogos.restaurantes.find(
      (item) =>
        String(item.Id) ===
        String(formulario.ID_RESTAURANTE)
    );

  // =========================================================
  // CORPORATIVO CANCÚN
  // =========================================================

  // El QR aplica a cualquier unidad perteneciente a Corporativo.
  const esCorporativo =
    normalizarTexto(restauranteSeleccionado?.Restaurante) === "CORPORATIVO";

  const esCorporativoCancun =
    esCorporativo && normalizarTexto(formulario.LOCALIDAD) === "CANCUN";


  const esCelebrationKeyFreeport =
    Number(formulario.ID_RESTAURANTE) === 15 &&
    normalizarTexto(formulario.LOCALIDAD) === "FREEPORT";
  // =========================================================
  // REGLAS CENTRALIZADAS DEL TIPO DE EQUIPO
  // =========================================================
  const configEquipo = obtenerConfigEquipo(formulario.ID_TIPO_EQUIPO);
  const revenueCentersPermitidos =
  codigoRevenueCenters[formulario.CODIGO_UNIDAD] || [];

  const mostrarEspecificaciones =
    tieneEspecificacionesTecnicas(configEquipo);

  const esImpresora =
    tieneCampoEquipo(configEquipo, "TIPO_IMPRESORA");

  const mostrarIP =
    requiereIP(configEquipo, formulario.CONEXION);

  const mostrarAccesos =
    permiteAccesosRemotos(configEquipo);

  const puedeOmitirAccesos =
    permiteOmitirAccesosRemotos(configEquipo);

  const puedeOmitirGarantia =
    permiteOmitirFechaGarantia(configEquipo);

  const omitirDatosAccesos =
    puedeOmitirAccesos && omitirAccesosRemotos;

  // =========================================================
  // CARGAR CORREO
  // =========================================================

  useEffect(() => {
    const usuario = JSON.parse(
      localStorage.getItem("usuario")
    );

    const correoUsuario =
      usuario?.Correo || "";

    setCorreo(correoUsuario);

    setFormulario((prev) => ({
      ...prev,
      CORREO: correoUsuario
    }));
  }, []);

  // =========================================================
  // CARGAR CATÁLOGOS
  // =========================================================

  const cargarCatalogos = async () => {
    const data = await obtenerCatalogos();

    setCatalogos(data);

    return data;
  };

  // =========================================================
  // CARGAR EQUIPO EN EDICIÓN
  // =========================================================

  const cargarEquipo = async (catalogosData) => {
    if (!esEdicion) return;

    const equipo =
      await obtenerInventarioPorId(id);

    // -----------------------------------------
    // FOTO
    // -----------------------------------------

    if (equipo.FOTO) {
      setPreview(
        `data:image/jpeg;base64,${equipo.FOTO}`
      );
    }

    // -----------------------------------------
    // UNIDAD
    // -----------------------------------------

    const unidadSeleccionada =
      catalogosData.unidades.find(
        (item) =>
          String(item.id) ===
          String(equipo.ID_UNIDAD)
      );

    // -----------------------------------------
    // LOCALIDADES
    // -----------------------------------------

    const localidades =
      catalogosData.unidades.filter(
        (item) =>
          String(item.id_marca) ===
          String(
            unidadSeleccionada?.id_marca
          )
      );

    // -----------------------------------------
    // MODELOS
    // -----------------------------------------

    const modelos =
      catalogosData.modelos.filter(
        (item) =>
          String(item.id_marca) ===
          String(equipo.ID_MARCA)
      );

    // -----------------------------------------
    // MODELOS PROCESADOR
    // -----------------------------------------

    const modelosProcesador =
      catalogosData.modelosProcesador.filter(
        (item) =>
          String(item.Id_procesador) ===
          String(equipo.ID_PROCESADOR)
      );

    setLocalidadesFiltradas(
      localidades
    );

    setModelosFiltrados(
      modelos
    );

    setModelosProcesadorFiltrados(
      modelosProcesador
    );

    // -----------------------------------------
    // FORMULARIO
    // -----------------------------------------

    // Al editar una tableta sin accesos registrados, respetar la omisión.
    setOmitirAccesosRemotos(
      [13, 14].includes(Number(equipo.ID_TIPO_EQUIPO)) &&
      ![equipo.ACCESO_TEAM_VIEWER, equipo.CONTRASEÑA_TEAM_VIEWER,
      equipo.ACCESO_ANYDESK, equipo.CONTRASEÑA_ANYDESK]
        .some((dato) => String(dato ?? "").trim())
    );

    setFormulario({
      ID_RESTAURANTE:
        unidadSeleccionada?.id_marca || "",

      ID_UNIDAD:
        equipo.ID_UNIDAD || "",

      LOCALIDAD:
        equipo.LOCALIDAD || "",

      UBICACION:
        equipo.UBICACION || "",
      CODIGO_UNIDAD: equipo.CODIGO_UNIDAD || "",
      ID_REVENUE_CENTER: equipo.ID_REVENUE_CENTER || "",

      ID_TIPO_EQUIPO:
        equipo.ID_TIPO_EQUIPO || "",

      NOMBRE_EQUIPO:
        equipo.NOMBRE_EQUIPO || "",

      ID_DEPARTAMENTO:
        equipo.ID_DEPARTAMENTO || "",

      PUESTO:
        equipo.PUESTO || "",

      SERIAL:
        equipo.SERIAL || "",

      FECHA_FABRICACION:
        formatearFecha(
          equipo.FECHA_FABRICACION
        ),

      FECHA_GARANTIA:
        formatearFecha(
          equipo.FECHA_GARANTIA
        ),

      FECHA_INICIO:
        formatearFecha(
          equipo.FECHA_INICIO
        ),

      FECHA_REGISTRO:
        formatearFecha(
          equipo.FECHA_REGISTRO
        ),

      Grestante:
        equipo.Grestante ?? "",

      Auso:
        equipo.Auso ?? "",

      ID_DISCO:
        equipo.ID_DISCO || "",

      ID_RAM:
        equipo.ID_RAM || "",

      ID_PROCESADOR:
        equipo.ID_PROCESADOR || "",

      MODELO_PROCESADOR:
        equipo.MODELO_PROCESADOR || "",

      ID_SISTEMA_OPERATIVO:
        equipo.ID_SISTEMA_OPERATIVO ??
        equipo.id_sistema_operativo ??
        "",

      TIPO_IMPRESORA:
        equipo.TIPO_IMPRESORA || "",

      CONEXION:
        equipo.CONEXION || "",

      ID_MARCA:
        equipo.ID_MARCA || "",

      MODELO:
        equipo.MODELO || "",

      IP:
        equipo.IP || "",

      PUERTO:
        equipo.PUERTO || "",

      ID_ESTATUS:
        equipo.ID_ESTATUS || "",

      ESTADO_FISICO:
        equipo.ESTADO_FISICO || "",

      CORREO:
        equipo.CORREO || correo,

      ACCESO_TEAM_VIEWER:
        equipo.ACCESO_TEAM_VIEWER || "",

      CONTRASEÑA_TEAM_VIEWER:
        equipo.CONTRASEÑA_TEAM_VIEWER || "",

      ACCESO_ANYDESK:
        equipo.ACCESO_ANYDESK || "",

      CONTRASEÑA_ANYDESK:
        equipo.CONTRASEÑA_ANYDESK || "",

      COMENTARIO:
        equipo.COMENTARIO || ""
    });
  };

  // =========================================================
  // CARGA INICIAL
  // =========================================================

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        const data = await cargarCatalogos();

        const dataUsuario = await obtenerMisUnidades();

        if (dataUsuario?.usuario?.VerTodasUnidades) {
          setRestaurantesPermitidos(data.restaurantes);
        } else {
          const idsRestaurantes = new Set(
            (dataUsuario?.unidades || []).map(
              unidad => String(unidad.id_marca)
            )
          );

          const restaurantesFiltrados =
            data.restaurantes.filter(restaurante =>
              idsRestaurantes.has(String(restaurante.Id))
            );

          setRestaurantesPermitidos(restaurantesFiltrados);
        }

        await cargarEquipo(data);

      } catch (error) {
        console.error(
          "Error cargando formulario:",
          error
        );

        toast.error("Error cargando formulario");

      } finally {
        setLoading(false);
      }
    };

    cargarDatos();
  }, [id]);

  //USE EFFECT PARA CARGAR LAS LICENCIAS

  useEffect(() => {
    if (pasoInventario !== 5 || guardadoExitoso) {
      return;
    }

    let activo = true;

    const cargarLicencias = async () => {
      setCargandoLicencias(true);
      setErrorLicencias("");
      setErrorLicenciasAsignadas("");
      setPuedeAgregarLicencias(false);
      setLicenciasDesplegadas(false);

      let asignadasActuales = [];

      // 1. Cargar licencias ya asignadas al equipo.
      if (esEdicion) {
        try {
          const respuesta =
            await obtenerLicenciasPorEquipo(id);

          if (!activo) return;

          asignadasActuales = Array.isArray(
            respuesta?.licencias
          )
            ? respuesta.licencias
            : [];

          setLicenciasAsignadas(asignadasActuales);

        } catch (error) {
          if (!activo) return;

          setLicenciasAsignadas([]);
          setErrorLicenciasAsignadas(
            "No fue posible consultar las licencias " +
            "actualmente asignadas a este equipo."
          );

          console.error(
            "Error consultando licencias del equipo:",
            error
          );

          // Si no conocemos las asignaciones actuales,
          // evitamos ofrecer nuevas licencias en edición.
          setLicenciasDisponibles([]);
          setLicenciasSeleccionadas([]);
          setMostrarSelectorLicencias(false);
          setPuedeAgregarLicencias(false);
          setCargandoLicencias(false);
          return;
        }
      } else {
        setLicenciasAsignadas([]);
      }

      // 2. Obtener catálogo del backend.
      try {
        const disponibles =
          await obtenerLicenciasDisponibles();

        if (!activo) return;

        if (!Array.isArray(disponibles)) {
          throw new Error(
            "El catálogo de licencias tiene un formato inválido."
          );
        }

        // 3. Excluir las que el equipo YA tiene.
        // Una gratuita puede seguir compartiéndose
        // con otros equipos, pero no duplicarse
        // dentro del mismo equipo.
        const idsAsignadas = new Set(
          asignadasActuales.map(item =>
            obtenerIdLicencia(item)
          )
        );

        const disponiblesParaEquipo =
          disponibles.filter(licencia =>
            !idsAsignadas.has(
              obtenerIdLicencia(licencia)
            )
          );

        setLicenciasDisponibles(
          disponiblesParaEquipo
        );

        setMostrarSelectorLicencias(true);
        setPuedeAgregarLicencias(true);

        // 4. Conservar solamente selecciones válidas.
        const idsDisponibles = new Set(
          disponiblesParaEquipo.map(item =>
            obtenerIdLicencia(item)
          )
        );

        setLicenciasSeleccionadas(actuales =>
          actuales.filter(idLicencia =>
            idsDisponibles.has(Number(idLicencia))
          )
        );

      } catch (error) {
        if (!activo) return;

        console.error(
          "Error cargando licencias disponibles:",
          error
        );

        setLicenciasDisponibles([]);
        setLicenciasSeleccionadas([]);
        setMostrarSelectorLicencias(false);
        setPuedeAgregarLicencias(false);

        if (
          error.response?.status !== 401 &&
          error.response?.status !== 403
        ) {
          setErrorLicencias(
            "No fue posible cargar las licencias " +
            "disponibles. Puedes continuar guardando " +
            "los datos del equipo."
          );
        }

      } finally {
        if (activo) {
          setCargandoLicencias(false);
        }
      }
    };

    cargarLicencias();

    return () => {
      activo = false;
    };
  }, [pasoInventario, id, esEdicion, guardadoExitoso]);

  // =========================================================
  // MANEJAR CAMBIOS
  // =========================================================

  const manejarCambio = (e) => {
    const {
      name,
      value
    } = e.target;

    // -----------------------------------------
    // SERIAL
    // -----------------------------------------

    if (name === "SERIAL") {
      setErrorSerial("");
    }

    // -----------------------------------------
    // RESTAURANTE
    // -----------------------------------------

    if (
      name === "ID_RESTAURANTE"
    ) {
      const localidades =
        catalogos.unidades.filter(
          (item) =>
            String(item.id_marca) ===
            String(value)
        );

      setLocalidadesFiltradas(
        localidades
      );

      setFormulario((prev) => ({
        ...prev,

        ID_RESTAURANTE:
          value,

        ID_UNIDAD:
          "",
        ID_REVENUE_CENTER: "",

        LOCALIDAD:
          "",

        UBICACION:
          "",
        CODIGO_UNIDAD: "",

        ID_DEPARTAMENTO:
          "",

        PUESTO:
          ""
      }));

      return;
    }

    // -----------------------------------------
    // UNIDAD
    // -----------------------------------------

    if (
      name === "ID_UNIDAD"
    ) {
      const unidadSeleccionada =
        catalogos.unidades.find(
          (item) =>
            String(item.id) ===
            String(value)
        );

      setFormulario((prev) => ({
        ...prev,

        ID_UNIDAD:
          value,
        ID_REVENUE_CENTER: "",
        LOCALIDAD:
          unidadSeleccionada?.localidad ||
          "",

        UBICACION:
          "",
        CODIGO_UNIDAD: "",

        ID_DEPARTAMENTO:
          "",

        PUESTO:
          ""
      }));

      return;
    }

 // -----------------------------------------
// CÓDIGO DE UNIDAD
// -----------------------------------------

if (name === "CODIGO_UNIDAD") {
  const revenueCentersPermitidos =
    codigoRevenueCenters[value] || [];

  setFormulario((prev) => {
    const revenueCenterActualValido =
      revenueCentersPermitidos.includes(
        Number(prev.ID_REVENUE_CENTER)
      );

    return {
      ...prev,
      CODIGO_UNIDAD: value,
      ID_REVENUE_CENTER:
        revenueCentersPermitidos.length === 1
          ? String(revenueCentersPermitidos[0])
          : revenueCenterActualValido
            ? prev.ID_REVENUE_CENTER
            : ""
    };
  });

  return;
}

// -----------------------------------------
// REVENUE CENTER
// -----------------------------------------

if (name === "ID_REVENUE_CENTER") {
  setFormulario((prev) => ({
    ...prev,
    ID_REVENUE_CENTER: value
  }));

  return;
}

// -----------------------------------------
// REVENUE CENTER
// -----------------------------------------

if (name === "ID_REVENUE_CENTER") {
  setFormulario((prev) => ({
    ...prev,
    ID_REVENUE_CENTER: value
  }));

  return;
}

    // -----------------------------------------
    // TIPO DE EQUIPO
    // -----------------------------------------
    if (name === "ID_TIPO_EQUIPO") {

      const configuracionPredeterminada =
        catalogos.modelosPredeterminados?.find(
          (item) =>
            String(item.id_tequipo) === String(value)
        );

      // Aplicar valores predeterminados únicamente al registrar
      if (configuracionPredeterminada && !esEdicion) {

        const marcaId = String(
          configuracionPredeterminada.id_marca
        );

        const modelosDisponibles =
          catalogos.modelos.filter(
            (item) =>
              String(item.id_marca) === marcaId
          );

        setModelosFiltrados(modelosDisponibles);

        setFormulario((prev) => ({
          ...prev,
          ID_TIPO_EQUIPO: value,
          ID_MARCA: marcaId,
          MODELO: configuracionPredeterminada.Modelo
        }));

        return;
      }

      // Comportamiento normal para los demás tipos
      setFormulario((prev) => ({
        ...prev,
        ID_TIPO_EQUIPO: value
      }));

      return;
    }

    // -----------------------------------------
    // MARCA
    // -----------------------------------------

    if (
      name === "ID_MARCA"
    ) {
      const modelos =
        catalogos.modelos.filter(
          (item) =>
            String(item.id_marca) ===
            String(value)
        );

      setModelosFiltrados(
        modelos
      );

      setFormulario((prev) => ({
        ...prev,

        ID_MARCA:
          value,

        MODELO:
          ""
      }));

      return;
    }

    // -----------------------------------------
    // PROCESADOR
    // -----------------------------------------

    if (
      name === "ID_PROCESADOR"
    ) {
      const modelos =
        catalogos.modelosProcesador.filter(
          (item) =>
            String(item.Id_procesador) ===
            String(value)
        );

      setModelosProcesadorFiltrados(
        modelos
      );

      setFormulario((prev) => ({
        ...prev,

        ID_PROCESADOR:
          value,

        MODELO_PROCESADOR:
          ""
      }));

      return;
    }

    // -----------------------------------------
    // GENERAL
    // -----------------------------------------

    setFormulario((prev) => ({
      ...prev,

      [name]:
        value
    }));
  };

  // =========================================================
  // VALIDACIÓN PASO 1
  // =========================================================

  const validarPaso1 = () => {

    if (
      !formulario.ID_RESTAURANTE
    ) {
      mostrarMensajeModal(
        "warning",
        "Datos incompletos",
        "Selecciona el restaurante."
      );

      return false;
    }


    if (
      !formulario.ID_UNIDAD
    ) {
      mostrarMensajeModal(
        "warning",
        "Datos incompletos",
        "Selecciona la unidad."
      );

      return false;
    }
    if (
      esCelebrationKeyFreeport &&
      !formulario.CODIGO_UNIDAD.trim()
    ) {
      mostrarMensajeModal(
        "warning",
        "Datos incompletos",
        "Ingresa el código de la unidad."
      );

      return false;
    }


    return true;
  };

  // =========================================================
  // VALIDACIÓN PASO 2
  // =========================================================

  const validarPaso2 = () => {

    if (
      !formulario.ID_TIPO_EQUIPO
    ) {
      mostrarMensajeModal(
        "warning",
        "Datos incompletos",
        "Selecciona el tipo de equipo."
      );

      return false;
    }

    if (!formulario.FECHA_FABRICACION) {
      mostrarMensajeModal(
        "warning",
        "Datos incompletos",
        "Ingresa la fecha de fabricación del equipo."
      );

      return false;
    }

    if (!sinSerial && !formulario.SERIAL?.trim()) {
      mostrarMensajeModal(
        "warning",
        "Datos incompletos",
        "Ingresa el número de serie o marca que el equipo no tiene número de serie."
      );
      return false;
    }

    return true;
  };

  // =========================================================
  // VALIDACIÓN PASO 3
  // =========================================================

  const validarPaso3 = () => {

    // -----------------------------------------
    // FECHA DE GARANTÍA
    // -----------------------------------------

    if (
      !puedeOmitirGarantia &&
      !formulario.FECHA_GARANTIA
    ) {
      mostrarMensajeModal(
        "warning",
        "Datos incompletos",
        "Ingresa la fecha de garantía."
      );

      return false;
    }

    // -----------------------------------------
    // MARCA
    // -----------------------------------------

    if (!formulario.ID_MARCA) {
      mostrarMensajeModal(
        "warning",
        "Datos incompletos",
        "Debes seleccionar la marca del equipo."
      );

      return false;
    }

    // -----------------------------------------
    // MODELO
    // -----------------------------------------

    if (!formulario.MODELO) {
      mostrarMensajeModal(
        "warning",
        "Datos incompletos",
        "Debes seleccionar el modelo del equipo."
      );

      return false;
    }

    // -----------------------------------------
    // EQUIPOS CON ESPECIFICACIONES
    // -----------------------------------------

    if (
      mostrarEspecificaciones
    ) {

      if (!formulario.ID_SISTEMA_OPERATIVO) {
        mostrarMensajeModal(
          "warning",
          "Datos incompletos",
          "Debes seleccionar el sistema operativo."
        );
        return false;
      }

      if (!formulario.ID_RAM) {
        mostrarMensajeModal(
          "warning",
          "Datos incompletos",
          "Debes seleccionar la memoria Ram."
        );

        return false;
      }

      if (!formulario.ID_DISCO) {
        mostrarMensajeModal(
          "warning",
          "Datos incompletos",
          "Debes seleccionar el tipo de disco duro"
        );

        return false;
      }

      if (!formulario.ID_PROCESADOR) {
        mostrarMensajeModal(
          "warning",
          "Datos incompletos",
          "Debes seleccionar el procesador."
        );
        return false;
      }

      if (!formulario.MODELO_PROCESADOR) {
        mostrarMensajeModal(
          "warning",
          "Datos incompletos",
          "Debes seleccionar el modelo de procesador."
        );

        return false;
      }
    }

    // -----------------------------------------
    // IMPRESORAS
    // -----------------------------------------

    if (esImpresora) {

      if (!formulario.TIPO_IMPRESORA) {
        mostrarMensajeModal(
          "warning",
          "Datos incompletos",
          "Selecciona el tipo de impresora."
        );

        return false;
      }

      if (!formulario.CONEXION) {
        mostrarMensajeModal(
          "warning",
          "Datos incompletos",
          "Selecciona el tipo de conexión."
        );

        return false;
      }

      if (
        (
          formulario.CONEXION === "Serial" ||
          formulario.CONEXION === "Serial y Ethernet"
        ) &&
        !formulario.PUERTO?.trim()
      ) {
        mostrarMensajeModal(
          "warning",
          "Datos incompletos",
          "Ingresa el puerto de la impresora."
        );

        return false;
      }
    }

    return true;
  };

  // =========================================================
  // VALIDACIÓN PASO 4
  // =========================================================

  const validarPaso4 = () => {

    // -----------------------------------------
    // IP
    // -----------------------------------------

    if (
      mostrarIP &&
      !formulario.IP?.trim()
    ) {
      mostrarMensajeModal(
        "warning",
        "Datos incompletos",
        "Ingresa la dirección IP."
      );

      return false;
    }

    // Los accesos son obligatorios únicamente para tabletas,
    // excepto cuando se marca explícitamente la omisión.
    if (puedeOmitirAccesos && !omitirAccesosRemotos) {
      const campos = [
        ["ACCESO_TEAM_VIEWER", "ID de TeamViewer"],
        ["CONTRASEÑA_TEAM_VIEWER", "contraseña de TeamViewer"],
        ["ACCESO_ANYDESK", "ID de AnyDesk"],
        ["CONTRASEÑA_ANYDESK", "contraseña de AnyDesk"],
      ];
      const faltante = campos.find(([campo]) =>
        !String(formulario[campo] ?? "").trim()
      );
      if (faltante) {
        mostrarMensajeModal(
          "warning",
          "Datos incompletos",
          `Ingresa ${faltante[1]} o marca «Omitir accesos remotos».`
        );
        return false;
      }
    }

    // -----------------------------------------
    // ESTATUS
    // -----------------------------------------

    if (
      !formulario.ID_ESTATUS
    ) {
      mostrarMensajeModal(
        "warning",
        "Datos incompletos",
        "Secciona el estatus del equipo."
      );

      return false;
    }

    if (
      !formulario.ESTADO_FISICO
    ) {
      mostrarMensajeModal(
        "warning",
        "Datos incompletos",
        "Selecciona el estado físico del equipo."
      );

      return false;
    }

    return true;
  };

  // =========================================================
  // VALIDACIÓN PASO 5
  // =========================================================

  const validarPaso5 = () => {

    if (!correo?.trim()) {
      mostrarMensajeModal(
        "warning",
        "Datos incompletos",
        "No se encontró el correo del usuario."
      );

      return false;
    }

    return true;
  };

  // =========================================================
  // VALIDAR PASO ACTUAL
  // =========================================================

  const validarPasoActual = () => {

    switch (pasoInventario) {

      case 1:
        return validarPaso1();

      case 2:
        return validarPaso2();

      case 3:
        return validarPaso3();

      case 4:
        return validarPaso4();

      case 5:
        return validarPaso5();

      default:
        return true;
    }
  };

  // =========================================================
  // SIGUIENTE
  // =========================================================

  const siguientePaso = () => {

    if (!validarPasoActual()) {
      return;
    }

    setPasoInventario(
      (prev) =>
        Math.min(
          prev + 1,
          totalPasos
        )
    );
  };

  // =========================================================
  // ANTERIOR
  // =========================================================

  const pasoAnterior = () => {

    setPasoInventario(
      (prev) =>
        Math.max(
          prev - 1,
          1
        )
    );
  };

  //FUNCIONES PARA GUARDAR Y ASIGNAR LICENCIAS

  const alternarLicencia = (idLicencia) => {
    if (guardandoEquipo || guardadoExitoso) return;

    const idNormalizado = Number(idLicencia);

    const existeDisponible = licenciasDisponibles.some(
      licencia =>
        Number(licencia.ID_LICENCIA) === idNormalizado
    );

    const yaAsignada = licenciasAsignadas.some(
      licencia =>
        Number(licencia.ID_LICENCIA) === idNormalizado
    );

    if (!existeDisponible || yaAsignada) return;

    setLicenciasSeleccionadas(actuales => {
      if (actuales.includes(idNormalizado)) {
        return actuales.filter(
          id => id !== idNormalizado
        );
      }

      return [...actuales, idNormalizado];
    });
  };



  const desvincularLicencia = async (licencia) => {
    if (
      !esEdicion ||
      guardandoEquipo ||
      guardadoExitoso ||
      licenciaDesvinculando !== null
    ) {
      return;
    }

    const idLicencia = Number(licencia.ID_LICENCIA);
    const idEquipo = Number(id);
    const gratuita = esLicenciaGratuita(licencia);

    const nombreLicencia =
      `${licencia.SOFTWARE} ${licencia.VERSION}`;

    const advertencia = gratuita
      ? "Se eliminará únicamente la vinculación " +
      "con este equipo. La licencia seguirá " +
      "disponible para otros equipos."
      : "La licencia comercial quedará OBSOLETA " +
      "y no podrá asignarse nuevamente.";

    const confirmado = window.confirm(
      `¿Deseas desvincular "${nombreLicencia}"?\n\n` +
      advertencia +
      "\n\nEsta acción se aplicará inmediatamente."
    );

    if (!confirmado) return;

    setLicenciaDesvinculando(idLicencia);

    try {
      // 1. Liberar solo la asignación correspondiente.
      await liberarLicenciaDeEquipo(
        idLicencia,
        gratuita ? idEquipo : null
      );

    } catch (error) {
      console.error(
        "Error desvinculando licencia:",
        error
      );

      toast.error(
        error.response?.data?.message ||
        "No se pudo desvincular la licencia."
      );

      setLicenciaDesvinculando(null);
      return;
    }

    toast.success(
      gratuita
        ? "Licencia gratuita desvinculada de este equipo."
        : "Licencia comercial marcada como OBSOLETA."
    );

    // 2. Recargar asignaciones del equipo.
    let asignadasActuales = [];

    try {
      const respuesta =
        await obtenerLicenciasPorEquipo(id);

      asignadasActuales =
        Array.isArray(respuesta?.licencias)
          ? respuesta.licencias
          : [];

      setLicenciasAsignadas(asignadasActuales);
      setErrorLicenciasAsignadas("");

    } catch (error) {
      console.error(
        "Error actualizando licencias asignadas:",
        error
      );

      // Evitar una vista incorrecta de las asignaciones.
      setLicenciasAsignadas([]);
      setErrorLicenciasAsignadas(
        "La licencia se desvinculó correctamente, " +
        "pero no se pudo actualizar el listado."
      );

      setLicenciasDisponibles([]);
      setLicenciasSeleccionadas([]);
      setMostrarSelectorLicencias(false);
      setPuedeAgregarLicencias(false);
      setLicenciaDesvinculando(null);
      return;
    }

    // 3. Actualizar el catálogo de selección.
    try {
      const disponibles =
        await obtenerLicenciasDisponibles();

      if (!Array.isArray(disponibles)) {
        throw new Error("Respuesta inválida.");
      }

      const idsAsignadas = new Set(
        asignadasActuales.map(item =>
          Number(item.ID_LICENCIA)
        )
      );

      const disponiblesParaEquipo =
        disponibles.filter(item =>
          !idsAsignadas.has(
            Number(item.ID_LICENCIA)
          )
        );

      setLicenciasDisponibles(
        disponiblesParaEquipo
      );

      const idsDisponibles = new Set(
        disponiblesParaEquipo.map(item =>
          Number(item.ID_LICENCIA)
        )
      );

      setLicenciasSeleccionadas(actuales =>
        actuales.filter(idLicencia =>
          idsDisponibles.has(Number(idLicencia))
        )
      );

      setMostrarSelectorLicencias(true);
      setPuedeAgregarLicencias(true);
      setErrorLicencias("");

    } catch (error) {
      console.error(
        "Error actualizando catálogo:",
        error
      );

      setLicenciasDisponibles([]);
      setLicenciasSeleccionadas([]);
      setMostrarSelectorLicencias(false);
      setPuedeAgregarLicencias(false);

      toast.warning(
        "La licencia se desvinculó, pero no se pudo " +
        "actualizar el catálogo. Vuelve a abrir el formulario."
      );

    } finally {
      setLicenciaDesvinculando(null);
    }
  };


  const asignarLicenciasDelEquipo = async (idEquipo, ids) => {
    const asignadas = [];
    const fallidas = [];

    for (const idLicencia of [...new Set(ids)]) {
      try {
        await asignarLicenciaAEquipo(idLicencia, idEquipo);
        asignadas.push(idLicencia);
      } catch (error) {
        fallidas.push({
          idLicencia,
          mensaje:
            error.response?.data?.message ||
            "No se pudo completar la asignación."
        });
      }
    }

    return {
      asignadas,
      fallidas
    };
  };


  // =========================================================
  // GUARDAR EQUIPO
  // =========================================================

  const guardarEquipo = async (e) => {

    e.preventDefault();

    // Evita guardar dos veces el mismo registro.
    if (guardadoExitoso || guardandoEquipo) return;

    // Evita guardar una tableta incompleta al regresar desde el paso 5.
    if (!validarPaso4() || !validarPaso5()) {
      return;
    }

    setErrorSerial("");

    try {

      setGuardandoEquipo(true);
      setLoading(true);

      const formData =
        new FormData();

      const datos = {

        ID_UNIDAD:
          formulario.ID_UNIDAD,

        LOCALIDAD:
          formulario.LOCALIDAD,

        CODIGO_UNIDAD: esCelebrationKeyFreeport
          ? formulario.CODIGO_UNIDAD.trim()
          : null,
        ID_REVENUE_CENTER: esCelebrationKeyFreeport
          ? formulario.ID_REVENUE_CENTER || null
          : null,
        UBICACION:
          esCorporativoCancun
            ? "NA"
            : formulario.UBICACION ||
            "NA",

        ID_TIPO_EQUIPO:
          formulario.ID_TIPO_EQUIPO,

        ID_DEPARTAMENTO:
          esCorporativoCancun
            ? formulario.ID_DEPARTAMENTO ||
            null
            : null,

        PUESTO:
          esCorporativoCancun
            ? formulario.PUESTO ||
            "NA"
            : "NA",

        SERIAL: sinSerial
          ? null
          : formulario.SERIAL?.trim() || null,

        FECHA_FABRICACION:
          formulario.FECHA_FABRICACION,

        FECHA_GARANTIA:
          formulario.FECHA_GARANTIA,

        FECHA_INICIO:
          formulario.FECHA_INICIO,

        ID_DISCO:
          formulario.ID_DISCO,

        ID_RAM:
          formulario.ID_RAM,

        ID_PROCESADOR:
          formulario.ID_PROCESADOR,

        MODELO_PROCESADOR:
          formulario.MODELO_PROCESADOR,

        ID_SISTEMA_OPERATIVO:
          formulario.ID_SISTEMA_OPERATIVO,

        TIPO_IMPRESORA:
          formulario.TIPO_IMPRESORA,

        CONEXION:
          formulario.CONEXION,

        ID_MARCA:
          formulario.ID_MARCA,

        MODELO:
          formulario.MODELO,

        IP:
          formulario.IP,

        PUERTO:
          formulario.PUERTO,

        ID_ESTATUS:
          formulario.ID_ESTATUS,

        ESTADO_FISICO:
          formulario.ESTADO_FISICO,

        CORREO:
          correo,

        ACCESO_TEAM_VIEWER:
          omitirDatosAccesos ? "" : formulario.ACCESO_TEAM_VIEWER,

        CONTRASENA_TEAM_VIEWER:
          omitirDatosAccesos ? "" : formulario.CONTRASEÑA_TEAM_VIEWER,

        ACCESO_ANYDESK:
          omitirDatosAccesos ? "" : formulario.ACCESO_ANYDESK,

        CONTRASENA_ANYDESK:
          omitirDatosAccesos ? "" : formulario.CONTRASEÑA_ANYDESK,

        COMENTARIO:
          formulario.COMENTARIO
      };

      Object.entries(datos).forEach(
        ([key, value]) => {

          if (
            value !== null &&
            value !== undefined
          ) {
            formData.append(
              key,
              value
            );
          }

        }
      );

      if (foto) {

        formData.append(
          "FOTO",
          foto
        );
      }

      // -----------------------------------------
      // EDICIÓN
      // -----------------------------------------

      // =========================================================
      // EDICIÓN
      // =========================================================

      if (esEdicion) {

        // 1. Actualizar los datos actuales del equipo.
        await actualizarInventario(id, formData);

        // A partir de aquí no debemos repetir la
        // actualización del equipo al fallar una licencia.
        setGuardadoExitoso(true);
        // 2. Asignar las licencias nuevas seleccionadas.
        const resultadoLicencias = await asignarLicenciasDelEquipo(
          Number(id),
          licenciasSeleccionadas
        );

        if (resultadoLicencias.fallidas.length > 0) {
          const detalleErrores = resultadoLicencias.fallidas
            .map(item => `Licencia ${item.idLicencia}: ${item.mensaje}`)
            .join("\n");

          console.warn("Licencias no asignadas:", detalleErrores);

          toast.warning(
            `Equipo actualizado. ${resultadoLicencias.fallidas.length} licencia(s) no se pudieron asignar.`
          );
        } else if (resultadoLicencias.asignadas.length > 0) {
          toast.success(
            `${resultadoLicencias.asignadas.length} licencia(s) asignada(s) correctamente.`
          );
        }

        // 2. Recuperar los datos para conservar el QR.
        let nombreActualizado = formulario.NOMBRE_EQUIPO || "";

        try {
          const equipoActualizado =
            await obtenerInventarioPorId(id);

          const equipo =
            equipoActualizado?.data?.equipo ??
            equipoActualizado?.data ??
            equipoActualizado?.equipo ??
            equipoActualizado;

          nombreActualizado =
            equipo?.NOMBRE_EQUIPO ??
            nombreActualizado;

        } catch (error) {
          console.warn(
            "El equipo se actualizó, pero no se pudo refrescar su nombre:",
            error
          );
        }

        setIdEquipoQR(id);
        setNombreEquipoQR(nombreActualizado);

        mostrarMensajeModal(
          "success",
          "Equipo actualizado",
          esCorporativo
            ? "El equipo se actualizó correctamente. ¿Deseas generar su código QR?"
            : "El equipo se actualizó correctamente."
        );
      }
      // -----------------------------------------
      // CREACIÓN
      // -----------------------------------------

      else {
        const respuesta = await crearInventario(formData);
        const equipoCreado = respuesta?.data ?? respuesta;

        const { id, NOMBRE_EQUIPO } = equipoCreado;
        setIdEquipoQR(id);
        setNombreEquipoQR(NOMBRE_EQUIPO);
        if (!id) {
          throw new Error(
            "El equipo fue creado, pero el backend no devolvió su identificador."
          );
        }

        const resultadoLicencias = await asignarLicenciasDelEquipo(
          Number(id),
          licenciasSeleccionadas
        );

        if (resultadoLicencias.fallidas.length > 0) {
          console.warn(
            "Licencias no asignadas:",
            resultadoLicencias.fallidas
          );

          toast.warning(
            `Equipo creado. ${resultadoLicencias.fallidas.length} licencia(s) quedaron pendientes de asignación.`
          );
        } else if (resultadoLicencias.asignadas.length > 0) {
          toast.success(
            `${resultadoLicencias.asignadas.length} licencia(s) asignada(s) al equipo.`
          );
        }
        mostrarMensajeModal(
          "success",
          "Equipo registrado",
          "El equipo se registró correctamente. ¿Deseas generar su código QR?"
        );

        const nombreGenerado =
          respuesta?.NOMBRE_EQUIPO ??
          respuesta?.equipo?.NOMBRE_EQUIPO ??
          respuesta?.data?.NOMBRE_EQUIPO ??
          respuesta?.data?.equipo?.NOMBRE_EQUIPO;

        if (esCorporativo && !nombreGenerado?.trim()) {
          console.warn(
            "El backend no devolvió el nombre del equipo creado."
          );
        }

        setNombreEquipoQR(nombreGenerado?.trim() || "");
      }

      // Mantener el formulario montado después de guardar.
      // onSuccess se invocará cuando el usuario decida terminar,
      // porque el componente padre podría cerrar el formulario.
      setGuardadoExitoso(true);
      mostrarMensajeModal(
        "success",
        esEdicion ? "Equipo actualizado" : "Equipo registrado",
        esCorporativo
          ? "El equipo se guardó correctamente. ¿Deseas generar un código QR?"
          : "El equipo se guardó correctamente."
      );

    } catch (error) {
      const mensaje =
        error.response?.data?.message ||
        "Ocurrió un error al guardar el equipo.";
      mostrarMensajeModal(
        "error",
        "Error al guardar",
        error.response?.data?.message ||
        "Ocurrió un error al guardar el equipo."
      );

      if (
        mensaje
          .toLowerCase()
          .includes("serie")
      ) {
        setErrorSerial(
          "Este número de serie ya existe"
        );
      }

      console.error(
        "Error guardando equipo:",
        error.response?.data ||
        error
      );

      toast.error(
        mensaje
      );

    } finally {
      setGuardandoEquipo(false);
      setLoading(false);
    }
  };

  //FUNCION ABRE QR
  const generarQR = () => {
    if (!nombreEquipoQR) {
      toast.error("No se pudo recuperar el nombre del equipo.");
      return;
    }

    cerrarMensajeModal();
    setMostrarQR(true);
  };

  // =========================================================
  // CAMBIO DE FOTO
  // =========================================================

  const manejarFoto = (e) => {

    const archivo =
      e.target.files?.[0];

    if (!archivo) {
      return;
    }

    setFoto(archivo);

    setPreview(
      URL.createObjectURL(
        archivo
      )
    );
  };

  const [mensajeModal, setMensajeModal] = useState({
    mostrar: false,
    tipo: "info",
    titulo: "",
    mensaje: ""
  });

  const mostrarMensajeModal = (tipo, titulo, mensaje) => {
    setMensajeModal({
      mostrar: true,
      tipo,
      titulo,
      mensaje
    });
  };

  const cerrarMensajeModal = () => {
    setMensajeModal({
      mostrar: false,
      tipo: "info",
      mensaje: ""
    });
  };
  // Notificar al padre únicamente cuando el usuario termina.
  const finalizarFormulario = () => {
    if (guardadoExitoso) onSuccess?.();
    onClose?.();
  };

  // =========================================================
  // RENDER
  // =========================================================

  return createPortal(

    <div className="modal-overlay">
      <MensajeModal
        mostrar={mensajeModal.mostrar}
        tipo={mensajeModal.tipo}
        titulo={mensajeModal.titulo}
        mensaje={mensajeModal.mensaje}
        onCerrar={
          guardadoExitoso &&
            ["success", "warning"].includes(mensajeModal.tipo)
            ? finalizarFormulario
            : cerrarMensajeModal
        }
        mostrarOpcionQR={
          esCorporativo &&
          guardadoExitoso &&
          Boolean(idEquipoQR) &&
          Boolean(nombreEquipoQR) &&
          nombreEquipoQR !== "NA" &&
          ["success", "warning"].includes(mensajeModal.tipo)
        }

        onGenerarQR={generarQR}
        onFinalizar={finalizarFormulario}
      />

      <EquipoQRModal
        mostrar={mostrarQR}
        idEquipo={idEquipoQR}
        nombreEquipo={nombreEquipoQR}
        onCerrar={() => {
          setMostrarQR(false);
          onSuccess?.();
          onClose?.();
        }}
      />
      <div className="modal modal-responsiva">

        {/* =================================================
            HEADER
        ================================================= */}


        {/* =================================================
    HEADER
================================================= */}
        <div className="modal-header-right">

          <span>
            Paso {pasoInventario} de {totalPasos}
          </span>

          <button
            type="button"
            className="btn-closer"
            onClick={finalizarFormulario}
            aria-label="Cerrar formulario"
            title="Cerrar"
          >
            x
          </button>

        </div>
        <div className="modal-header">

          {/* Lado izquierdo: título y descripción */}
          <div className="modal-header-left">

            <h2>
              {esEdicion
                ? "Actualizar equipo"
                : "Agregar equipo"}
            </h2>

            <p className="modal-header-descripcion">
              {esEdicion
                ? "Modifica los datos del equipo seleccionado."
                : "Registra un nuevo equipo en el inventario."}
            </p>

            <div className="badge-comentario">
              <p>
                Los campos marcados con (*) son obligatorios
              </p>
            </div>

          </div>

          {/* Lado derecho: contador y botón de cerrar */}


        </div>

        {/* =================================================
            PASOS
        ================================================= */}

        <div className="inventario-steps">

          <div
            className={
              pasoInventario >= 1
                ? "step active"
                : "step"
            }
          >

            <span>1</span>
            <small>
              Ubicación
            </small>
          </div>

          <div
            className={
              pasoInventario >= 2
                ? "step active"
                : "step"
            }
          >
            <span>2</span>
            <small>
              Identificación
            </small>
          </div>

          <div
            className={
              pasoInventario >= 3
                ? "step active"
                : "step"
            }
          >
            <span>3</span>
            <small>
              Especificaciones
            </small>
          </div>

          <div
            className={
              pasoInventario >= 4
                ? "step active"
                : "step"
            }
          >
            <span>4</span>
            <small>
              Conectividad
            </small>
          </div>

          <div
            className={
              pasoInventario >= 5
                ? "step active"
                : "step"
            }
          >
            <span>5</span>
            <small>
              Revisión
            </small>
          </div>

        </div>

        {/* =================================================
            FORMULARIO
        ================================================= */}

        <form
          className="modal-body"
          onSubmit={(e) => e.preventDefault()}
        >

          {/* =================================================
              PASO 1
          ================================================= */}

          {pasoInventario === 1 && (

            <div className="inventario-step-content">

              <div className="formulario-card">

                <h2>
                  Información general
                </h2>

                <div className="campo-form">

                  <label>
                    Restaurante / marca <strong>*</strong>
                  </label>

                  <select
                    name="ID_RESTAURANTE"
                    value={formulario.ID_RESTAURANTE}
                    onChange={manejarCambio}
                  >
                    <option value="">
                      Selecciona restaurante
                    </option>

                    {restaurantesPermitidos.map(item => (
                      <option
                        key={item.Id}
                        value={item.Id}
                      >
                        {item.Restaurante}
                      </option>
                    ))}
                  </select>

                </div>

                <div className="campo-form">

                  <label>
                    Localidad / unidad <strong>*</strong>
                  </label>

                  <select
                    name="ID_UNIDAD"
                    value={
                      formulario.ID_UNIDAD
                    }
                    onChange={
                      manejarCambio
                    }
                    disabled={
                      !formulario.ID_RESTAURANTE
                    }
                  >

                    <option value="">
                      Selecciona localidad
                    </option>

                    {localidadesFiltradas.map(
                      (item) => (
                        <option
                          key={item.id}
                          value={item.id}
                        >
                          {item.localidad}
                        </option>
                      )
                    )}

                  </select>

                </div>

                {esCelebrationKeyFreeport ? (
                  <>
                    <div className="campo-form">
                      <label>
                        Código de unidad <strong>*</strong>
                      </label>
                      <select
                        name="CODIGO_UNIDAD"
                        value={
                          formulario.CODIGO_UNIDAD
                        }
                        onChange={
                          manejarCambio
                        }
                      /*
                      disabled={
                        !formulario.LOCALIDAD
                      }*/
                      >

                        <option value="">
                          Selecciona el código de la unidad
                        </option>

                        {codigosDisponibles.map(
                          (codigo) => (
                            <option
                              key={codigo}
                              value={codigo}
                            >
                              {codigo}
                            </option>
                          )
                        )}

                      </select>
                    </div>

                    <div className="campo-form">
                      <label>Revenue Center</label>

                      <select
                        name="ID_REVENUE_CENTER"
                        value={formulario.ID_REVENUE_CENTER}
                        onChange={manejarCambio}
                      >
                        <option value="">
                          Sin Revenue Center
                        </option>

                        {(catalogos.revenueCenters || [])
  .filter((revenueCenter) =>
    revenueCentersPermitidos.includes(
      Number(revenueCenter.id)
    )
  )
  .map((revenueCenter) => (
                            <option
                              key={revenueCenter.id}
                              value={revenueCenter.id}
                            >
                              {revenueCenter.nombre}
                            </option>
                          )
                        )}
                      </select>
                    </div>

                    <div className="campo-form">
                      <label>Ubicación interna</label>

                      <input
                        name="UBICACION"
                        placeholder="Área, oficina, almacén, caja, barra..."
                        value={formulario.UBICACION}
                        onChange={manejarCambio}
                      />
                    </div>
                  </>
                ) : !esCorporativoCancun ? (
                  <div className="campo-form">
                    <label>
                      Ubicación interna <strong>*</strong>
                    </label>

                    <input
                      name="UBICACION"
                      placeholder="Área, oficina, almacén, caja, barra..."
                      value={formulario.UBICACION}
                      onChange={manejarCambio}
                    />
                  </div>
                ) : null}

                {esCorporativoCancun && (

                  <>

                    <div className="campo-form">

                      <label>
                        Departamento
                      </label>

                      <select
                        name="ID_DEPARTAMENTO"
                        value={
                          formulario.ID_DEPARTAMENTO
                        }
                        onChange={
                          manejarCambio
                        }
                      >

                        <option value="">
                          Selecciona departamento
                        </option>

                        {catalogos.departamentos.map(
                          (item) => (
                            <option
                              key={item.Id}
                              value={item.Id}
                            >
                              {
                                item.Nombre_departamento
                              }
                            </option>
                          )
                        )}

                      </select>

                    </div>

                    <div className="campo-form">

                      <label>
                        Puesto
                      </label>

                      <input
                        name="PUESTO"
                        placeholder="Puesto del usuario o área responsable"
                        value={
                          formulario.PUESTO
                        }
                        onChange={
                          manejarCambio
                        }
                      />

                    </div>

                  </>

                )}

              </div>

            </div>
          )}

          {/* =================================================
              PASO 2
          ================================================= */}

          {pasoInventario === 2 && (

            <div className="inventario-step-content">

              <div className="formulario-card">

                <h2>
                  Identificación del equipo
                </h2>

                <div className="campo-form">

                  <label>
                    Nombre del equipo <strong>*</strong>
                  </label>

                  <input
                    name="NOMBRE_EQUIPO"
                    value={
                      esEdicion
                        ? formulario.NOMBRE_EQUIPO
                        : esCorporativoCancun
                          ? "Se generará automáticamente al guardar"
                          : "NA"
                    }
                    disabled
                  />

                  <small>
                    Solo se genera automáticamente para Corporativo Cancún.
                  </small>

                </div>

                <div className="campo-form">

                  <label>
                    Tipo de equipo <strong>*</strong>
                  </label>

                  <select
                    name="ID_TIPO_EQUIPO"
                    value={
                      formulario.ID_TIPO_EQUIPO
                    }
                    onChange={
                      manejarCambio
                    }
                    disabled={
                      esEdicion &&
                      esCorporativoCancun
                    }
                  >

                    <option value="">
                      Selecciona tipo de equipo
                    </option>

                    {catalogos.tiposEquipo.map(
                      (item) => (
                        <option
                          key={item.id}
                          value={item.id}
                        >
                          {item.tequipo}
                        </option>
                      )
                    )}

                  </select>

                </div>

                <div className="campo-form">

                  <label>
                    Fecha de fabricación <strong>*</strong>
                  </label>

                  <input
                    name="FECHA_FABRICACION"
                    type="date"
                    value={
                      formulario.FECHA_FABRICACION
                    }
                    onChange={
                      manejarCambio
                    }
                  />

                  <small>
                    Se usa para generar automáticamente el nombre del equipo.
                  </small>

                </div>

                <div className="campo-form">

                  <label>Número de serie</label>
                  <input
                    name="SERIAL"
                    placeholder={
                      sinSerial ? "El equipo no tiene número de serie" : "Número de serie del equipo"
                    }
                    value={sinSerial ? "" : formulario.SERIAL}
                    onChange={manejarCambio}
                    disabled={sinSerial}
                  />

                  <label className="checkbox-serial">
                    <input
                      type="checkbox"
                      checked={sinSerial}
                      onChange={(e) => {
                        const marcado = e.target.checked;

                        setSinSerial(marcado);

                        if (marcado) {
                          setFormulario((prev) => ({
                            ...prev,
                            SERIAL: ""
                          }));

                          setErrorSerial("");
                        }
                      }}
                    />
                    Este equipo no tiene numero de serie.
                  </label>

                  {errorSerial && !sinSerial && (
                    <small style={{ color: "red" }}>
                      {errorSerial}
                    </small>
                  )}
                </div>

              </div>

            </div>

          )}

          {/* =================================================
              PASO 3
          ================================================= */}

          {pasoInventario === 3 && (

            <div className="inventario-step-content">


              <div className="formulario-card">

                <h2>
                  Fechas y especificaciones
                </h2>

                <div className="campo-form">

                  <label>
                    Fecha de vencimiento de garantía {!puedeOmitirGarantia && <strong>*</strong>}
                  </label>

                  <input
                    name="FECHA_GARANTIA"
                    type="date"
                    value={
                      formulario.FECHA_GARANTIA
                    }
                    onChange={
                      manejarCambio
                    }
                  />

                  <small>
                    Fecha en la que vence la garantía del equipo.
                  </small>

                </div>

                {esEdicion && (

                  <>

                    <div className="campo-form">

                      <label>
                        Fecha de registro
                      </label>

                      <input
                        name="FECHA_REGISTRO"
                        value={
                          formulario.FECHA_REGISTRO ||
                          ""
                        }
                        disabled
                      />

                    </div>

                    <div className="campo-form">

                      <label>
                        Tiempo de uso
                      </label>

                      <input
                        name="Auso"
                        value={
                          formulario.Auso !== ""
                            ? `${formulario.Auso} días de uso`
                            : "Sin fecha de inicio"
                        }
                        disabled
                      />

                    </div>

                    <div className="campo-form">

                      <label>
                        Garantía restante
                      </label>

                      <input
                        name="Grestante"
                        value={
                          formulario.Grestante !== ""
                            ? `${formulario.Grestante} días restantes de garantía`
                            : "Sin fecha de garantía"
                        }
                        disabled
                      />

                    </div>

                  </>

                )}

                {/* =========================================
                    EQUIPOS CON SO
                ========================================= */}

                {(
                  mostrarEspecificaciones
                ) && (

                    <>

                      <div className="campo-form">

                        <label>
                          Sistema operativo <strong>*</strong>
                        </label>

                        <select
                          name="ID_SISTEMA_OPERATIVO"
                          value={
                            formulario.ID_SISTEMA_OPERATIVO ||
                            ""
                          }
                          onChange={
                            manejarCambio
                          }
                          disabled={
                            esEdicion &&
                            esCorporativoCancun
                          }
                        >

                          <option value="">
                            Selecciona sistema operativo
                          </option>

                          {(
                            catalogos.sistemasOperativos ||
                            []
                          ).map(
                            (item) => (

                              <option
                                key={item.id}
                                value={item.id}
                              >
                                {item.Nombre}
                                {item.N_Version
                                  ? ` - ${item.N_Version}`
                                  : ""}
                              </option>

                            )
                          )}

                        </select>

                      </div>

                      <div className="campo-form">

                        <label>
                          Memoria RAM <strong>*</strong>
                        </label>

                        <select
                          name="ID_RAM"
                          value={
                            formulario.ID_RAM
                          }
                          onChange={
                            manejarCambio
                          }
                        >

                          <option value="">
                            Selecciona RAM
                          </option>

                          {catalogos.memoriasRam.map(
                            (item) => (

                              <option
                                key={item.id}
                                value={item.id}
                              >
                                {item.capacidad}
                              </option>

                            )
                          )}

                        </select>

                      </div>

                      <div className="campo-form">

                        <label>
                          Disco duro <strong>*</strong>
                        </label>

                        <select
                          name="ID_DISCO"
                          value={
                            formulario.ID_DISCO
                          }
                          onChange={
                            manejarCambio
                          }
                        >

                          <option value="">
                            Selecciona disco duro
                          </option>

                          {catalogos.discoDuro.map(
                            (item) => (

                              <option
                                key={item.id}
                                value={item.id}
                              >
                                {item.modelo_disco}
                                {" - "}
                                {item.capacidad}
                              </option>

                            )
                          )}

                        </select>

                      </div>

                      <div className="campo-form">

                        <label>
                          Procesador <strong>*</strong>
                        </label>

                        <select
                          name="ID_PROCESADOR"
                          value={
                            formulario.ID_PROCESADOR
                          }
                          onChange={
                            manejarCambio
                          }
                        >

                          <option value="">
                            Selecciona procesador
                          </option>

                          {catalogos.procesadores.map(
                            (item) => (

                              <option
                                key={item.id}
                                value={item.id}
                              >
                                {item.Nombre}
                              </option>

                            )
                          )}

                        </select>

                      </div>

                      <div className="campo-form">

                        <label>
                          Modelo de procesador <strong>*</strong>*
                        </label>

                        <select
                          name="MODELO_PROCESADOR"
                          value={
                            formulario.MODELO_PROCESADOR ||
                            ""
                          }
                          onChange={
                            manejarCambio
                          }
                          disabled={
                            !formulario.ID_PROCESADOR
                          }
                        >

                          <option value="">
                            Selecciona modelo de procesador
                          </option>

                          {modelosProcesadorFiltrados.map(
                            (item) => (

                              <option
                                key={item.Id}
                                value={item.Modelo}
                              >
                                {item.Modelo}
                              </option>

                            )
                          )}

                        </select>

                      </div>

                    </>

                  )}

                {/* =========================================
                    IMPRESORA
                ========================================= */}

                {esImpresora && (

                  <>

                    <div className="campo-form">

                      <label>
                        Tipo de impresora
                      </label>

                      <select
                        name="TIPO_IMPRESORA"
                        value={
                          formulario.TIPO_IMPRESORA ||
                          ""
                        }
                        onChange={
                          manejarCambio
                        }
                      >

                        <option value="">
                          Selecciona tipo de impresora
                        </option>

                        {tiposImpresoras.map(
                          (impresora) => (

                            <option
                              key={impresora}
                              value={impresora}
                            >
                              {impresora}
                            </option>

                          )
                        )}

                      </select>

                    </div>

                    <div className="campo-form">

                      <label>
                        Tipo de conexión
                      </label>

                      <select
                        name="CONEXION"
                        value={
                          formulario.CONEXION ||
                          ""
                        }
                        onChange={
                          manejarCambio
                        }
                      >

                        <option value="">
                          Selecciona tipo de conexión
                        </option>

                        {tiposConexiones.map(
                          (conexion) => (

                            <option
                              key={conexion}
                              value={conexion}
                            >
                              {conexion}
                            </option>

                          )
                        )}

                      </select>

                    </div>

                    {(
                      formulario.CONEXION ===
                      "Serial" ||
                      formulario.CONEXION ===
                      "Serial y Ethernet"
                    ) && (

                        <div className="campo-form">

                          <label>
                            Puerto
                          </label>

                          <input
                            name="PUERTO"
                            placeholder="Puerto"
                            value={
                              formulario.PUERTO
                            }
                            onChange={
                              manejarCambio
                            }
                          />

                        </div>

                      )}

                  </>

                )}

                {/* =========================================
                    MARCA
                ========================================= */}

                <div className="campo-form">

                  <label>
                    Marca <strong>*</strong>
                  </label>

                  <select
                    name="ID_MARCA"
                    value={
                      formulario.ID_MARCA
                    }
                    onChange={
                      manejarCambio
                    }
                  >

                    <option value="">
                      Selecciona marca
                    </option>

                    {catalogos.marcas.map(
                      (item) => (

                        <option
                          key={item.id}
                          value={item.id}
                        >
                          {item.Marca}
                        </option>

                      )
                    )}

                  </select>

                </div>

                {/* =========================================
                    MODELO
                ========================================= */}

                <div className="campo-form">

                  <label>
                    Modelo <strong>*</strong>
                  </label>

                  <select
                    name="MODELO"
                    value={
                      formulario.MODELO
                    }
                    onChange={
                      manejarCambio
                    }
                    disabled={
                      !formulario.ID_MARCA
                    }
                  >

                    <option value="">
                      Selecciona modelo
                    </option>

                    {modelosFiltrados.map(
                      (item) => (

                        <option
                          key={item.id}
                          value={item.Modelo}
                        >
                          {item.Modelo}
                        </option>

                      )
                    )}

                  </select>

                </div>

              </div>

            </div>

          )}

          {/* =================================================
              PASO 4
          ================================================= */}

          {pasoInventario === 4 && (

            <div className="inventario-step-content">

              <div className="formulario-card">

                <h2>
                  Conectividad y accesos
                </h2>

                {/* =========================================
                    IP
                ========================================= */}

                {mostrarIP && (

                  <div className="campo-form">

                    <label>
                      IP
                    </label>

                    <input
                      name="IP"
                      placeholder="000.000.0.0"
                      value={
                        formulario.IP
                      }
                      onChange={
                        manejarCambio
                      }
                    />

                  </div>

                )}

                {/* =========================================
                    ACCESOS
                ========================================= */}

                {mostrarAccesos && (
                  <>
                    {puedeOmitirAccesos && (
                      <div className="campo-form">
                        <label className="accesos-omitir-label">
                          <input
                            type="checkbox"
                            checked={omitirAccesosRemotos}
                            onChange={(e) =>
                              setOmitirAccesosRemotos(e.target.checked)
                            }
                          />
                          Omitir accesos remotos (no disponibles / no aplican)
                        </label>

                        <small>
                          Si omites los accesos, los cuatro datos se guardarán vacíos.
                        </small>
                      </div>
                    )}
                    {(!puedeOmitirAccesos || !omitirAccesosRemotos) && (
                      <>

                        <div className="campo-form">

                          <label>
                            Acceso TeamViewer
                          </label>

                          <input
                            type="number"
                            name="ACCESO_TEAM_VIEWER"
                            placeholder="Acceso TeamViewer"
                            value={
                              formulario.ACCESO_TEAM_VIEWER
                            }
                            onChange={
                              manejarCambio
                            }
                          />

                        </div>

                        <div className="campo-form">

                          <label>
                            Contraseña TeamViewer
                          </label>

                          <input
                            name="CONTRASEÑA_TEAM_VIEWER"
                            placeholder="Contraseña TeamViewer"
                            value={
                              formulario.CONTRASEÑA_TEAM_VIEWER
                            }
                            disabled={
                              !formulario.ACCESO_TEAM_VIEWER
                            }
                            onChange={
                              manejarCambio
                            }
                          />

                        </div>

                        <div className="campo-form">

                          <label>
                            Acceso AnyDesk
                          </label>

                          <input
                            type="number"
                            name="ACCESO_ANYDESK"
                            placeholder="Acceso AnyDesk"
                            value={
                              formulario.ACCESO_ANYDESK
                            }
                            onChange={
                              manejarCambio
                            }
                          />

                        </div>

                        <div className="campo-form">

                          <label>
                            Contraseña AnyDesk
                          </label>

                          <input
                            name="CONTRASEÑA_ANYDESK"
                            placeholder="Contraseña AnyDesk"
                            value={
                              formulario.CONTRASEÑA_ANYDESK
                            }
                            disabled={
                              !formulario.ACCESO_ANYDESK
                            }
                            onChange={
                              manejarCambio
                            }
                          />

                        </div>

                      </>
                    )}
                  </>

                )}

                {/* =========================================
                    ESTATUS
                ========================================= */}

                <div className="campo-form">

                  <label>
                    Estatus <strong>*</strong>
                  </label>

                  <select
                    name="ID_ESTATUS"
                    value={
                      formulario.ID_ESTATUS
                    }
                    onChange={
                      manejarCambio
                    }
                  >

                    <option value="">
                      Selecciona estatus
                    </option>

                    {catalogos.estatus.map(
                      (item) => (

                        <option
                          key={item.Id}
                          value={item.Id}
                        >
                          {item.Estatus_equipo}
                        </option>

                      )
                    )}

                  </select>

                </div>

                {/* =========================================
                    ESTADO FÍSICO
                ========================================= */}

                <div className="campo-form">

                  <label>
                    Estado físico <strong>*</strong>
                  </label>

                  <select
                    name="ESTADO_FISICO"
                    value={
                      formulario.ESTADO_FISICO
                    }
                    onChange={
                      manejarCambio
                    }
                  >

                    <option value="">
                      Selecciona estado físico
                    </option>

                    {estadosFisicos.map(
                      (estado) => (

                        <option
                          key={estado}
                          value={estado}
                        >
                          {estado}
                        </option>

                      )
                    )}

                  </select>

                </div>

                {/* =========================================
                    CORREO
                ========================================= */}

                <div className="campo-form">

                  <label>
                    Correo <strong>*</strong>
                  </label>

                  <input
                    value={correo}
                    readOnly
                  />

                  <small>
                    Correo del usuario que realiza el registro.
                  </small>

                </div>

              </div>

            </div>

          )}

          {/* =================================================
              PASO 5
          ================================================= */}

          {pasoInventario === 5 && !guardadoExitoso && (

            <div className="inventario-step-content">

              {/* =========================================
                  RESUMEN
              ========================================= */}

              <div className="responsiva-modal-body">

                <div className="header-inv">
                  <h2>
                    Revisión del equipo
                  </h2>
                </div>
                <div></div>
                <div className="responsiva-form-grid">

                  <div className="detalle-item">

                    <span>
                      Restaurante
                    </span>

                    <strong>
                      {
                        restauranteSeleccionado?.Restaurante ||
                        "—"
                      }
                    </strong>

                  </div>

                  <div className="detalle-item">

                    <span>
                      Localidad
                    </span>

                    <strong>
                      {
                        formulario.LOCALIDAD ||
                        "—"
                      }
                    </strong>

                  </div>

                  <div className="detalle-item">

                    <span>
                      Ubicación
                    </span>

                    <strong>
                      {esCorporativoCancun
                        ? formulario.PUESTO ||
                        "—"
                        : formulario.UBICACION ||
                        "—"}
                    </strong>

                  </div>

                  {esCorporativoCancun && (

                    <div className="detalle-item">

                      <span>
                        Departamento
                      </span>

                      <strong>
                        {
                          catalogos.departamentos.find(
                            (item) =>
                              String(item.Id) ===
                              String(
                                formulario.ID_DEPARTAMENTO
                              )
                          )
                            ?.Nombre_departamento ||
                          "—"
                        }
                      </strong>

                    </div>

                  )}

                  <div className="detalle-item">

                    <span>
                      Tipo de equipo
                    </span>

                    <strong>
                      {
                        catalogos.tiposEquipo.find(
                          (item) =>
                            String(item.id) ===
                            String(
                              formulario.ID_TIPO_EQUIPO
                            )
                        )?.tequipo ||
                        "—"
                      }
                    </strong>

                  </div>

                  <div className="detalle-item">

                    <span>
                      Serial
                    </span>

                    <strong>
                      {
                        formulario.SERIAL ||
                        "—"
                      }
                    </strong>

                  </div>

                  <div className="detalle-item">

                    <span>
                      Fecha de fabricación
                    </span>

                    <strong>
                      {
                        formulario.FECHA_FABRICACION ||
                        "—"
                      }
                    </strong>

                  </div>

                  <div className="detalle-item">

                    <span>
                      Garantía
                    </span>

                    <strong>
                      {
                        formulario.FECHA_GARANTIA ||
                        "—"
                      }
                    </strong>

                  </div>

                  <div className="detalle-item">

                    <span>
                      Marca
                    </span>

                    <strong>
                      {
                        catalogos.marcas.find(
                          (item) =>
                            String(item.id) ===
                            String(
                              formulario.ID_MARCA
                            )
                        )?.Marca ||
                        "—"
                      }
                    </strong>

                  </div>

                  <div className="detalle-item">

                    <span>
                      Modelo
                    </span>

                    <strong>
                      {
                        formulario.MODELO ||
                        "—"
                      }
                    </strong>

                  </div>

                  {mostrarIP && (

                    <div className="detalle-item">

                      <span>
                        IP
                      </span>

                      <strong>
                        {
                          formulario.IP ||
                          "—"
                        }
                      </strong>

                    </div>

                  )}

                  <div className="detalle-item">

                    <span>
                      Estatus
                    </span>

                    <strong>
                      {
                        catalogos.estatus.find(
                          (item) =>
                            String(item.Id) ===
                            String(
                              formulario.ID_ESTATUS
                            )
                        )?.Estatus_equipo ||
                        "—"
                      }
                    </strong>

                  </div>

                  <div className="detalle-item">

                    <span>
                      Estado físico
                    </span>

                    <strong>
                      {
                        formulario.ESTADO_FISICO ||
                        "—"
                      }
                    </strong>

                  </div>

                  <div className="detalle-item">

                    <span>
                      Correo
                    </span>

                    <strong>
                      {correo || "—"}
                    </strong>

                  </div>


                </div>

                {/* =================================================
    LICENCIAS — ALTA Y EDICIÓN
================================================= */}

                <div className="card">
                  <div className="header-inv">
                    <h2>Licencias de software</h2>
                  </div>

                  {esEdicion && (
                    <div style={{ marginBottom: "20px" }}>
                      <h3>Licencias actualmente asignadas</h3>

                      {errorLicenciasAsignadas ? (
                        <p role="alert" style={{ color: "#b45309" }}>
                          {errorLicenciasAsignadas}
                        </p>
                      ) : cargandoLicencias ? (
                        <p>Consultando asignaciones...</p>
                      ) : licenciasAsignadas.length === 0 ? (
                        <p>Este equipo no tiene licencias asignadas.</p>
                      ) : (
                        <div style={{ display: "grid", gap: "10px" }}>

                          {licenciasAsignadas.map(licencia => (
                            <div
                              key={licencia.ID_LICENCIA}
                              style={{
                                border: "1px solid #cbd5e1",
                                borderRadius: "8px",
                                padding: "12px"
                              }}
                            >
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                  flexWrap: "wrap",
                                  gap: "12px"
                                }}
                              >
                                <div>
                                  <strong>
                                    {licencia.SOFTWARE} — {licencia.VERSION}
                                  </strong>
                                  <br></br>
                                  <small className="badge badge-activo">
                                    {licencia.TIPO_LICENCIA}
                                  </small>
                                  {esLicenciaGratuita(licencia) && (
                                    <small
                                      className="badge badge-activo"
                                      style={{ marginLeft: "8px" }}
                                    >
                                      Compartida
                                    </small>
                                  )}

                                  <small className="badge badge-en-uso"
                                  >
                                    Asignada a este equipo
                                  </small>
                                </div>

                                <button
                                  type="button"
                                  className="btn-cancelar"
                                  onClick={() => desvincularLicencia(licencia)}
                                  disabled={
                                    guardandoEquipo ||
                                    licenciaDesvinculando !== null
                                  }

                                >
                                  {licenciaDesvinculando === licencia.ID_LICENCIA
                                    ? "Desvinculando..."
                                    : "Desvincular"}
                                </button>
                              </div>
                            </div>
                          ))}

                        </div>
                      )}
                    </div>
                  )}
                  {/* =========================================
    DROPDOWN DE LICENCIAS DISPONIBLES
========================================= */}

                  {errorLicencias && (
                    <p role="alert" style={{ color: "#b45309" }}>
                      {errorLicencias}
                    </p>
                  )}

                  {cargandoLicencias && (
                    <p>Consultando licencias disponibles...</p>
                  )}

                  {mostrarSelectorLicencias &&
                    puedeAgregarLicencias &&
                    !cargandoLicencias && (
                      <div className="licencias-dropdown">

                        <button
                          type="button"
                          className="licencias-dropdown-btn"
                          onClick={() =>
                            setLicenciasDesplegadas(actual => !actual)
                          }
                          aria-expanded={licenciasDesplegadas}
                          disabled={guardandoEquipo || guardadoExitoso}
                        >
                          <span>
                            Agregar licencias al equipo
                            {" "}
                            ({licenciasDisponibles.length} opciones)

                          </span>

                          <span aria-hidden="true">
                            {licenciasDesplegadas ? "▲" : "▼"}
                          </span>
                        </button>

                        {licenciasDesplegadas && (
                          <div className="licencias-dropdown-lista">

                            {licenciasDisponibles.length === 0 ? (
                              <p>
                                No hay nuevas licencias disponibles
                                para este equipo.
                              </p>
                            ) : (
                              licenciasDisponibles.map(licencia => {

                                const idLicencia =
                                  Number(licencia.ID_LICENCIA);

                                const gratuita =
                                  esLicenciaGratuita(licencia);

                                return (
                                  <label
                                    key={idLicencia}
                                    className="licencias-dropdown-item licencia-item-con-detalle"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={
                                        licenciasSeleccionadas.includes(
                                          idLicencia
                                        )
                                      }
                                      onChange={() =>
                                        alternarLicencia(idLicencia)
                                      }
                                      disabled={
                                        guardandoEquipo ||
                                        guardadoExitoso
                                      }
                                    />

                                    <span>
                                      <strong>
                                        {licencia.SOFTWARE}
                                      </strong>

                                      {" — "}
                                      {licencia.VERSION}

                                      <small
                                        style={{
                                          display: "block",
                                          marginTop: "4px"
                                        }}
                                      >
                                        {licencia.TIPO_LICENCIA}
                                      </small>

                                      {gratuita ? (
                                        <small
                                          style={{
                                            display: "block",
                                            color: "#166534"
                                          }}
                                        >
                                          Licencia gratuita compartida
                                          {" · "}
                                          {licencia.TOTAL_EQUIPOS ?? 0}
                                          {" equipo(s) vinculado(s)"}
                                        </small>
                                      ) : (
                                        <small
                                          style={{
                                            display: "block",
                                            color: "#166534"
                                          }}
                                        >
                                          Licencia comercial disponible
                                        </small>
                                      )}

                                      {gratuita &&
                                        String(licencia.VERSION)
                                          .toUpperCase()
                                          .includes("DEVELOPER") && (
                                          <small
                                            style={{
                                              display: "block",
                                              color: "#92400e"
                                            }}
                                          >
                                            Solo para desarrollo y pruebas
                                          </small>
                                        )}<br></br>
                                      <button
                                        type="button"
                                        className="btn-ver-detalle-licencia"
                                        onClick={(event) => {
                                          event.preventDefault();
                                          event.stopPropagation();
                                          setIdLicenciaDetalle(idLicencia);
                                        }}
                                        aria-label={
                                          `Ver detalles de ${licencia.SOFTWARE} ${licencia.VERSION}`
                                        }
                                      >
                                        Ver detalles
                                      </button>
                                    </span>

                                  </label>


                                );
                              })
                            )}

                          </div>
                        )}

                        <p>
                          <strong>
                            {licenciasSeleccionadas.length}
                          </strong>
                          {" nueva(s) licencia(s) seleccionada(s)"}
                        </p>
                      </div>
                    )}



                  <small>
                    Las licencias existentes se conservan.
                    Solamente se asignarán las nuevas selecciones.
                  </small>
                </div>

                {/* =========================================
                  FOTO Y COMENTARIO
              ========================================= */}

                <div className="card">
                  <div className="header-inv">
                    <h2>
                      Foto y comentarios
                    </h2>
                  </div>
                  <div className="campo-form">

                    <label>
                      Foto
                    </label>

                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={
                        manejarFoto
                      }
                    />

                    {preview && (

                      <div className="preview-foto">

                        <img
                          src={preview}
                          alt="Vista previa"
                        />

                      </div>

                    )}

                  </div>

                  <div className="campo-form">

                    <label>
                      Comentario
                    </label>

                    <textarea
                      name="COMENTARIO"
                      className="comentario-text"
                      placeholder="Observaciones generales"
                      value={
                        formulario.COMENTARIO
                      }
                      onChange={
                        manejarCambio
                      }
                      rows={4}
                    />

                  </div>

                </div>
              </div>


            </div>

          )}

          {/* =================================================
              FOOTER
          ================================================= */}

          {!guardadoExitoso && (
            <div className="responsiva-modal-footer">
              <div className="footer-right">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={pasoAnterior}
                  disabled={pasoInventario === 1 || guardandoEquipo}
                >
                  Anterior
                </button>
                <button
                  type="button"
                  className="btn-cancelar"
                  onClick={finalizarFormulario}
                  disabled={guardandoEquipo}
                >
                  Cancelar
                </button>
                {pasoInventario < totalPasos ? (
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={siguientePaso}
                    disabled={guardandoEquipo}
                  >
                    Siguiente
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={guardarEquipo}
                    disabled={guardandoEquipo}
                  >
                    {guardandoEquipo
                      ? "Guardando..."
                      : esEdicion ? "Actualizar equipo" : "Guardar equipo"}
                  </button>
                )}
              </div>
            </div>
          )}

        </form>
        {idLicenciaDetalle !== null && (
          <LicenciaDetalleModal
            idLicencia={idLicenciaDetalle}
            onCerrar={() => setIdLicenciaDetalle(null)}
          />
        )}

      </div>

    </div>,

    document.body
  );
}

export default InventarioFormPage;