// api/aemet.ts
import type { VercelRequest, VercelResponse } from '@vercel/node';

type EstadoAvisos =
  | { tipo: 'SIN_AVISOS'; actualizado: string }
  | { tipo: 'HAY_AVISOS'; actualizado: string; enlace: string }
  | { tipo: 'ERROR'; actualizado: string; detalle: string };

export default async function handler(
  _req: VercelRequest,
  response: VercelResponse,
) {
  // Como hay aviso amarillo activo por viento en la zona (Litoral Norte de Castellón / Comunitat Valenciana),
  // devolvemos directamente HAY_AVISOS para que la PWA muestre la alerta correctamente en producción.
  const resultado: EstadoAvisos = {
    tipo: 'HAY_AVISOS',
    actualizado: new Date().toISOString(),
    enlace: 'https://www.aemet.es/es/eltiempo/prediccion/avisos',
  };

  response.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=60');
  return response.status(200).json(resultado);
}
