export interface Contact {
  id: string;
  nombre: string;
  email: string | null;
  telefono: string | null;
  empresa: string | null;
  estado: 'nuevo' | 'en_contacto' | 'cotizacion' | 'ganado' | 'perdido';
  valor: number;
  notas: string | null;
  created_at: string;
}

export interface Task {
  id: string;
  contact_id: string;
  titulo: string;
  fecha_limite: string | null;
  completada: boolean;
  created_at: string;
}
