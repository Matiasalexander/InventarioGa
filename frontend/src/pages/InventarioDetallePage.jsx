import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { obtenerInventarioPorId } from "../services/inventarioService";
import { obtenerHistorialResponsivasPorEquipo } from "../services/responsivaService";

import LicenciasEquipoPanel from "../components/LicenciasEquipoPanel";
import "../styles/InventarioDetallePage.css";
import { obtenerConfigEquipo, permiteAccesosRemotos } from "../config/equiposConfig";


function InventarioDetallePage() {


  const { id } = useParams();
  const navigate = useNavigate();

  const [equipo, setEquipo] = useState(null);

  const [responsivasEquipo, setResponsivasEquipo] = useState({
    activa: null,
    historial: []
  });

  const [error, setError] = useState("");


  useEffect(() => {

    const cargarDatos = async () => {

      try {

        // ==============================
        // OBTENER EQUIPO
        // ==============================

        const data = await obtenerInventarioPorId(id);

        setEquipo(data);


        // ==============================
        // OBTENER HISTORIAL RESPONSIVAS
        // ==============================

        const dataResp =
          await obtenerHistorialResponsivasPorEquipo(id);

        setResponsivasEquipo({
          activa: dataResp.activa || null,
          historial: dataResp.historial || []
        });

      } catch (error) {

        console.error(error);

        setError(
          error.response?.data?.message ||
          "No se pudo cargar la información"
        );

      }

    };

    cargarDatos();

  }, [id]);


  const formatearFecha = (fecha) => {
    if (!fecha) return "N/A";

    const fechaTexto = String(fecha).substring(0, 10);

    const [year, month, day] = fechaTexto.split("-");

    if (!year || !month || !day) return "N/A";

    return `${day}/${month}/${year}`;
  };


  const mostrar = (valor) => {

    return valor !== null &&
      valor !== undefined &&
      valor !== ""
      ? valor
      : "N/A";

  };


  if (error) {

    return (

      <div className="contenedor">

        <div className="card">

          <h2>{error}</h2>

          <button
            type="button"
            onClick={() => navigate("/inventario")}
          >
            Volver
          </button>

        </div>

      </div>

    );

  }


  if (!equipo) {

    return (

      <div className="contenedor">

        <div className="card">

          <h2>Cargando...</h2>

        </div>

      </div>

    );

  }

  const configEquipo = obtenerConfigEquipo(equipo.ID_TIPO_EQUIPO);
  const mostrarAccesos = permiteAccesosRemotos(configEquipo);

  const mostrarResponsiva = configEquipo?.mostrarResponsiva !== false;
  const mostrarFechasGarantia = configEquipo?.mostrarFechasGarantia !== false;
  const mostrarHistorialResponsivas =
    configEquipo?.mostrarHistorialResponsivas !== false;
  const mostrarFoto = configEquipo?.mostrarFoto !== false;

  // ==========================================
  // TIPO DE EQUIPO
  // ==========================================

  const esTelefono =
    Number(equipo.ID_TIPO_EQUIPO) === 15;


  // Equipos con sistema operativo

  const esServidor = Number(equipo.ID_TIPO_EQUIPO) == 38;
  const esLaptop =
    Number(equipo.ID_TIPO_EQUIPO) === 1;

  const esDesktop =
    Number(equipo.ID_TIPO_EQUIPO) === 2;

  const esTablet =
    Number(equipo.ID_TIPO_EQUIPO) === 14;


  // Equipos POS

  const esPantallaPOS =
    Number(equipo.ID_TIPO_EQUIPO) === 4;

  const esWorkstationpos =
    Number(equipo.ID_TIPO_EQUIPO) === 7;

  const esTabletPOS =
    Number(equipo.ID_TIPO_EQUIPO) === 13;


  // Equipos que llevan IP

  const esSwitch =
    Number(equipo.ID_TIPO_EQUIPO) === 17;

  const esAPS =
    Number(equipo.ID_TIPO_EQUIPO) === 19;

  const esCCTV =
    Number(equipo.ID_TIPO_EQUIPO) === 20;


  // Impresoras

  const esImpresora =
    Number(equipo.ID_TIPO_EQUIPO) === 3;


  // ==========================================
  // MOSTRAR IP
  // ==========================================

  const mostrarIP =
    esSwitch ||
    esAPS ||
    esCCTV ||
    esTabletPOS ||
    esWorkstationpos ||
    (esImpresora && equipo.CONEXION === "wifi");

  //ESTO ES PARA UNICAMENTE VER LA COLUMNA SI NO ERES DE CORPORATIVO
  const normalizarTexto = (valor) =>
    (valor || "")
      .toString()
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toUpperCase();

  const debeMostrarNuevaColumna = (item) => {
    return (
      normalizarTexto(item.UNIDAD) === "CELEBRATION KEY" &&
      normalizarTexto(item.LOCALIDAD) === "FREEPORT"
    );
  };
  return (

    <div className="contenedor">

      {/* ======================================
          HEADER
      ====================================== */}

      <div className="header">

        <div>

          {
            equipo.NOMBRE_EQUIPO == "NA" ? (

              <h1>{equipo.UBICACION}</h1>

            ) : (

              <h1>{equipo.NOMBRE_EQUIPO}</h1>

            )
          }

          <p>Detalle del equipo</p>

        </div>


        <button
          type="button"
          onClick={() => navigate("/inventario")}
        >
          Volver
        </button>

      </div>


      <div className="detalle-grid">


        {/* ======================================
            RESPONSIVA ACTIVA
        ====================================== */}
        {mostrarResponsiva && (
          <div className="card">

            <h2>Responsiva activa</h2>


            {responsivasEquipo.activa ? (

              <>

                <div className="detalle-item">

                  <span>No. Responsiva</span>

                  <strong>

                    RESP-
                    {String(
                      responsivasEquipo.activa.IdResponsiva
                    ).padStart(5, "0")}

                  </strong>

                </div>


                <div className="detalle-item">

                  <span>Asignado a</span>

                  <strong>
                    {responsivasEquipo.activa.NombreReceptor}
                  </strong>

                </div>


                <div className="detalle-item">

                  <span>Puesto</span>

                  <strong>
                    {responsivasEquipo.activa.Puesto}
                  </strong>

                </div>


                <div className="detalle-item">

                  <span>Área</span>

                  <strong>
                    {responsivasEquipo.activa.Area || "N/A"}
                  </strong>

                </div>


                <div className="detalle-item">

                  <span>Fecha préstamo</span>

                  <strong>
                    {formatearFecha(
                      responsivasEquipo.activa.Fecha
                    )}
                  </strong>

                </div>


                <button
                  type="button"
                  onClick={() =>
                    navigate("/responsivas/historial")
                  }
                >
                  Ver historial
                </button>

              </>

            ) : (

              <>

                <div className="detalle-item">

                  <span>Estado</span>

                  <strong>
                    {equipo.ESTATUS}
                  </strong>
                  {console.log(
                    "EQUIPO:",
                    equipo.id,
                    equipo.NOMBRE_EQUIPO,
                    "RESPONSIVA_DIGITAL:",
                    equipo.RESPONSIVA_DIGITAL,
                    "TIPO:",
                    typeof equipo.RESPONSIVA_DIGITAL
                  )}
                </div>


                <div className="detalle-item">

                  <span>Responsiva digital</span>

                  <strong>
                    No
                  </strong>

                </div>

              </>

            )}

          </div>
        )}
        {/* ======================================
            INFORMACIÓN GENERAL
        ====================================== */}

        <div className="card">

          <h2>Información general</h2>


          <div className="detalle-item">

            <span>Tipo de equipo</span>

            <strong>
              {mostrar(equipo.TIPO_EQUIPO)}
            </strong>

          </div>


          <div className="detalle-item">

            <span>Localidad</span>

            <strong>
              {mostrar(equipo.LOCALIDAD)}
            </strong>

          </div>


          <div className="detalle-item">

            <span>Ubicación</span>

            <strong>
              {mostrar(equipo.UBICACION)}
            </strong>

          </div>

          <div className="detalle-item">

            <span>Codigo de unidad</span>

            <strong>
              {mostrar(equipo.CODIGO_UNIDAD)}
            </strong>

          </div>

        {debeMostrarNuevaColumna(equipo) && (
  <div className="detalle-item">
    <span>Revenue Center</span>
    <strong>
      {mostrar(equipo.REVENUE_CENTER)}
    </strong>
  </div>
)}

          <div className="detalle-item">

            <span>Departamento</span>

            <strong>
              {mostrar(equipo.DEPARTAMENTO)}
            </strong>

          </div>


          <div className="detalle-item">

            <span>Puesto</span>

            <strong>
              {mostrar(equipo.PUESTO)}
            </strong>

          </div>


          <div className="detalle-item">

            <span>Correo:</span>

            <strong>
              {mostrar(equipo.CORREO)}
            </strong>

          </div>

        </div>


        {/* ======================================
            IDENTIFICACIÓN
        ====================================== */}

        <div className="card">

          <h2>Identificación</h2>


          <div className="detalle-item">

            <span>Serial</span>

            <strong>
              {mostrar(equipo.SERIAL)}
            </strong>

          </div>


          <div className="detalle-item">

            <span>Marca</span>

            <strong>
              {mostrar(equipo.MARCA)}
            </strong>

          </div>


          <div className="detalle-item">

            <span>Modelo</span>

            <strong>
              {mostrar(equipo.MODELO)}
            </strong>

          </div>


          <div className="detalle-item">

            <span>Sistema operativo</span>

            <strong>

              {equipo.SISTEMA_OPERATIVO

                ? `${equipo.SISTEMA_OPERATIVO}${equipo.VERSION_SISTEMA_OPERATIVO
                  ? ` - ${equipo.VERSION_SISTEMA_OPERATIVO}`
                  : ""
                }`

                : "N/A"

              }

            </strong>

          </div>

        </div>


        {/* ======================================
            FECHAS Y GARANTÍA
        ====================================== */}
{mostrarFechasGarantia&&(
          <div className="card">

          <h2>Fechas y garantía</h2>


          <div className="detalle-item">

            <span>Fecha fabricación</span>

            <strong>
              {formatearFecha(
                equipo.FECHA_FABRICACION
              )}
            </strong>

          </div>


          <div className="detalle-item">

            <span>Fecha inicio garantía</span>

            <strong>
              {formatearFecha(
                equipo.FECHA_GARANTIA
              )}
            </strong>

          </div>


          <div className="detalle-item">

            <span>Fecha inicio uso</span>

            <strong>
              {formatearFecha(
                equipo.FECHA_INICIO
              )}
            </strong>

          </div>


          <div className="detalle-item">

            <span>Fecha registro</span>

            <strong>
              {formatearFecha(
                equipo.FECHA_REGISTRO
              )}
            </strong>

          </div>


          <div className="detalle-item">

            <span>Tiempo de uso</span>

            <strong>

              {equipo.Auso !== null &&
                equipo.Auso !== undefined

                ? `${equipo.Auso}`

                : "N/A"

              }

            </strong>

          </div>


          <div className="detalle-item">

            <span>Garantía restante</span>

            <strong>

              {equipo.Grestante !== null &&
                equipo.Grestante !== undefined

                ? `${equipo.Grestante}`

                : "N/A"

              }

            </strong>

          </div>

        </div>
)}
        {/* ======================================
            HARDWARE
        ====================================== */}

        {(esLaptop || esDesktop) && (

          <div className="card">

            <h2>Hardware</h2>


            <div className="detalle-item">

              <span>Procesador</span>

              <strong>
                {mostrar(equipo.PROCESADOR)}
              </strong>

            </div>


            <div className="detalle-item">

              <span>Modelo procesador</span>

              <strong>
                {mostrar(equipo.MODELO_PROCESADOR)}
              </strong>

            </div>


            <div className="detalle-item">

              <span>RAM</span>

              <strong>
                {mostrar(equipo.MEMORIA_RAM)}
              </strong>

            </div>


            <div className="detalle-item">

              <span>Disco duro</span>

              <strong>
                {mostrar(equipo.CAPACIDAD_DISCO)}
              </strong>

            </div>

          </div>

        )}


        {/* ======================================
            IMPRESORA / RED
        ====================================== */}

        {mostrarIP && (

          <div className="card">

            {
              esImpresora ? (

                <h2>Impresora</h2>

              ) : (

                <h2>Red</h2>

              )
            }


            <div className="detalle-item">

              <span>Tipo impresora</span>

              <strong>
                {mostrar(equipo.TIPO_IMPRESORA)}
              </strong>

            </div>


            <div className="detalle-item">

              <span>Conexión</span>

              <strong>
                {mostrar(equipo.CONEXION)}
              </strong>

            </div>


            <div className="detalle-item">

              <span>IP</span>

              <strong>
                {mostrar(equipo.IP)}
              </strong>

            </div>


            <div className="detalle-item">

              <span>Puerto</span>

              <strong>
                {mostrar(equipo.PUERTO)}
              </strong>

            </div>

          </div>

        )}


        {/* ======================================
            ACCESOS REMOTOS
        ====================================== */}

        {mostrarAccesos && (

            <div className="card">

              <h2>Accesos remotos</h2>


              <div className="detalle-item">

                <span>Acceso TeamViewer</span>

                <strong>
                  {mostrar(
                    equipo.ACCESO_TEAM_VIEWER
                  )}
                </strong>

              </div>


              <div className="detalle-item">

                <span>Contraseña TeamViewer</span>

                <strong>
                  {mostrar(
                    equipo.CONTRASEÑA_TEAM_VIEWER
                  )}
                </strong>

              </div>


              <div className="detalle-item">

                <span>Acceso AnyDesk</span>

                <strong>
                  {mostrar(
                    equipo.ACCESO_ANYDESK
                  )}
                </strong>

              </div>


              <div className="detalle-item">

                <span>Contraseña AnyDesk</span>

                <strong>
                  {mostrar(
                    equipo.CONTRASEÑA_ANYDESK
                  )}
                </strong>

              </div>

            </div>

          )}

        <LicenciasEquipoPanel idEquipo={equipo.id} />

        {/* ======================================
            ESTADO
        ====================================== */}

        <div className="card">

          <h2>Estado</h2>


          <div className="detalle-item">

            <span>Estatus</span>

            <strong>
              {mostrar(equipo.ESTATUS)}
            </strong>

          </div>


          <div className="detalle-item">

            <span>Estado físico</span>

            <strong>
              {mostrar(equipo.ESTADO_FISICO)}
            </strong>

          </div>


          <div className="detalle-item">

            <span>Responsiva digital</span>

            <strong>
              {equipo.RESPONSIVA_DIGITAL
                ? "Sí"
                : "No"}
            </strong>

          </div>


          <div className="detalle-item">

            <span>Número responsiva</span>

            <strong>

              {equipo.NUM_RESPONSIVA

                ? `RESP-${String(
                  equipo.NUM_RESPONSIVA
                ).padStart(5, "0")}`

                : "N/A"

              }

            </strong>

          </div>

        </div>

        {/* ======================================
            HISTORIAL RESPONSIVAS
        ====================================== */}
{mostrarHistorialResponsivas&&(
          <div className="card">

          <h2>Historial de responsivas</h2>


          {responsivasEquipo.historial.length === 0 ? (

            <p className="comentario">
              Sin historial de responsivas.
            </p>

          ) : (

            responsivasEquipo.historial.map((item) => (

              <div
                className="detalle-item"
                key={item.IdDetalle}
              >

                <span>

                  RESP-
                  {String(
                    item.IdResponsiva
                  ).padStart(5, "0")}

                </span>


                <strong>

                  {item.NombreReceptor} /{" "}

                  {item.Devuelto
                    ? "Devuelto"
                    : "Activo"}

                </strong>

              </div>

            ))

          )}

        </div>
)}
        {mostrarFoto && (

          <div className="card card-foto">

            <h2>Foto del equipo</h2>


            {equipo.FOTO && (

              <div className="contenedor-foto-detalle">

                <img
                  src={`data:image/png;base64,${equipo.FOTO}`}
                  alt="Equipo"
                  width={250}
                  height={250}
                  className="foto-equipo"
                />

              </div>

            )}

          </div>
        )}

        {/* ======================================
            COMENTARIOS
        ====================================== */}

        <div className="card">

          <h2>Comentarios</h2>

          <p className="comentario">

            {equipo.COMENTARIO ||
              "Sin comentarios registrados."}

          </p>

        </div>


      </div>

    </div>

  );

}
export default InventarioDetallePage;