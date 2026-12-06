import corte from "@/assets/servicio-corte.jpg";
import raices from "@/assets/servicio-raices.jpg";
import tinte from "@/assets/servicio-tinte.jpg";
import mechas from "@/assets/servicio-balayage.jpg";
import type { ServiceId } from "./booking";

export const SERVICE_IMAGES: Record<ServiceId, { src: string; alt: string }> = {
  corte: { src: corte, alt: "Estilista cortando un cabello largo castaño con tijera y peinilla" },
  raices: { src: raices, alt: "Aplicación de color en la raíz del cabello con pincel" },
  tinte: { src: tinte, alt: "Cabello largo con tinte castaño uniforme de un solo tono" },
  mechas: { src: mechas, alt: "Cabello ondulado con mechas tipo balayage en tonos miel" },
};
