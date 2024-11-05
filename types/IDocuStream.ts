import IPatientSignalment from "./IPatientSignalment";

export default interface IDocuStream {
  id: number;
  status: string;
  start_time: string;
  time_uploaded?: string;
  length?: number;
  provider_id: number;
  clinic_id: number;
  is_active: boolean;
  title: string;
  patient: IPatientSignalment;
  summary?: string;
}
