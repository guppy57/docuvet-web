import IClinic from './IClinic';

interface ICustomer {
  id: string;
  ksn?: number;
  clinic_id: string;
  first_name: string;
  last_name: string;
  email: string;
  avatar_bg_int?: number;
  phone?: string;
  clinic: IClinic;
  address_1?: string;
  address_2?: string;
  city?: string;
  state?: string;
  zip?: string;
  organization_id?: number;
  created_at: string;
}

export default ICustomer;
