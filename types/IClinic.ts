import IClinicSpecies from "./IClinicSpecies";

interface IClinic {
  id: string;
  name: string;
  address_1?: string;
  address_2?: string;
  city?: string;
  state?: string;
  zip?: string;
  phone?: string;
  email?: string;
  specialty?: string;
  stripe_customer_id?: string;
  stripe_subscription_id?: string;
  clinic_size?: number;
  created_at?: string;
  species?: IClinicSpecies[];
}

export default IClinic;