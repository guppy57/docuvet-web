import ICustomer from "@/types/ICustomer";
import ISpecies from "@/types/ISpecies";

export default interface IPatient {
  breed?: string;
  clinic_id: number;
  color?: string;
  created_at: string;
  customer: ICustomer,
  customer_id: number;
  description?: string;
  icon_int: number;
  id: number;
  name: string;
  notes?: string;
  species: ISpecies
  species_id: number;
}