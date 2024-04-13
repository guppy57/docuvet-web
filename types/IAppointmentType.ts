export default interface IAppointmentType {
  id: number;
  is_active: boolean;
  title: string;
  additional_description: string;
  clinic_id: number;
  created_at: string;
}