
const revenueCenterCodigos = {
  14: ["BC1"],       // Pearl Cove
  16: ["FB1-1"],     // Food Hall
  17: ["FB1-2"],     // Mingos
  18: ["FB1-2"],     // Long Necks
  19: ["FB2-1"],     // Calypso Lagoon Bar & Grill
  20: ["FB2-2"],     // Starfish Lagoon Bar & Grill
  21: ["FB3.1"],     // Snack Bar 1 Blue
  22: ["FB3.2"],     // Snack Bar 2 Red
  23: ["FB4.1"],     // Snack Bar Starfish
  24: ["FB4.2"],     // Snack Bar Calypso
  25: ["FB6"],       // Sunshine Wings
  26: ["FB7.1"],     // Surf And Sauce
  27: ["FB7.2"],     // Gills Grill
  28: ["FB12"]       // Snack Shack
};

const esCodigoValidoParaRevenueCenter = (
  idRevenueCenter,
  codigoUnidad
) => {
  if (
    !idRevenueCenter ||
    !codigoUnidad ||
    String(codigoUnidad).trim() === ""
  ) {
    return false;
  }

  const codigosPermitidos =
    revenueCenterCodigos[Number(idRevenueCenter)];

  if (!codigosPermitidos) {
    return false;
  }

  return codigosPermitidos.includes(
    String(codigoUnidad).trim().toUpperCase()
  );
};

module.exports = {
  revenueCenterCodigos,
  esCodigoValidoParaRevenueCenter
};
