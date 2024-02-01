import axios from 'axios';

interface GetAppointmentsProps {
  start_date: Date,
  end_date: Date,
  vet_ksn: number,
  clinic_wide: boolean,
  status?: string, 
}

export function getAppointments({
  start_date,
  end_date,
  vet_ksn,
  clinic_wide,
  status = 'all',
}: GetAppointmentsProps) {
  
});