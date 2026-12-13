import type { Category } from "./questions";

// Broad subject mapping to the U/NORD LUP Ambulancebehandler, 01.08.2024 v1.0.
// Pages are printed page numbers. This is a thematic map, not official approval or a per-item syllabus claim.
export const lupSubjects: Record<Category, { subject: string; pages: readonly number[]; focus: string }> = {
  "Anatomi": {subject:"Sundheds- og sygdomslære 1–4",pages:[31,34,38,42],focus:"Anatomi relevant for undersøgelse og behandling"},
  "Fysiologi": {subject:"Sundheds- og sygdomslære 1–4",pages:[31,34,38,42],focus:"Respiration, kredsløb og organfunktion"},
  "Patofysiologi": {subject:"Sundheds- og sygdomslære 1–6",pages:[31,34,35,38,42,44,47],focus:"Sygdomsmekanismer og kliniske fund"},
  "Farmakologi": {subject:"Farmakologi 1–4",pages:[29,33,37,40],focus:"Almen og speciel farmakologi, medicinhåndtering"},
  "EKG": {subject:"Sundheds- og sygdomslære 2–3",pages:[34,35,38],focus:"Kardiologi, rytmer og EKG-lære"},
  "VGAS og biokemi": {subject:"Sundheds- og sygdomslære 2–4",pages:[34,35,38,42],focus:"Supplerende klinisk fysiologi og syre-base; VGAS er ikke et særskilt LUP-fag"},
  "Akut medicin": {subject:"Sundheds- og sygdomslære 2–6",pages:[34,35,38,42,44,47],focus:"Medicinske tilstande og præhospital vurdering"},
  "Traumatologi": {subject:"Traumatologi 1–3",pages:[39,42,44],focus:"Skadesmekanismer, traumefysiologi og særlige patientgrupper"},
  "Pædiatri og obstetrik": {subject:"Sundheds- og sygdomslære 4–6",pages:[42,44],focus:"Børn, graviditet og fødsel"},
  "Mikrobiologi": {subject:"Sundheds- og sygdomslære 2–3",pages:[35,38],focus:"Infektion, immunrespons og smitteveje"},
  "Præhospital vurdering": {subject:"Præhospitalt virke",pages:[30,34,38,47,49],focus:"Undersøgelse, monitorering og revurdering"},
  "Psykiatri og psykologi": {subject:"Sundheds- og sygdomslære 4; Psykologi",pages:[36,42,43,46],focus:"Psykiske symptomer, somatiske differentialdiagnoser"},
  "Kommunikation og teamsamarbejde": {subject:"Kommunikation 1–3 og præhospitalt virke",pages:[30,33,37,43],focus:"Overlevering, samarbejde og sikker kommunikation"},
  "Hygiejne og smitteforebyggelse": {subject:"Præhospitalt virke; Sundheds- og sygdomslære 2–3",pages:[30,34,35,38],focus:"Håndhygiejne, værnemidler og udstyr"},
  "Geriatri og komplekse patienter": {subject:"Sundheds- og sygdomslære 5–6",pages:[44,47],focus:"Geriatri, kompleksitet og ændret funktionsniveau"},
  "Beredskab og skadested": {subject:"Beredskabet 1–3",pages:[32,35,36,47],focus:"Sikkerhed, koordinering og triage"},
  "Patientsikkerhed og lovgivning": {subject:"Samfundslære 1–4",pages:[31,35,39,45],focus:"Journalføring, samtykke og patientsikkerhed"},
  "Hjertestop og genoplivning": {subject:"Sundheds- og sygdomslære 2; Præhospitalt virke",pages:[34,38,47],focus:"Hjertestoprytmer, HLR og teamarbejde"},
  "Udstyr og patienttransport": {subject:"Præhospitalt virke",pages:[30,34,38,43,47,49],focus:"Udstyr, forflytning, ergonomi og transport"}
};
