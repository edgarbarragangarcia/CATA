// Conexión pública a Supabase (proyecto de Cata Ayala).
// La clave publicable es segura en el navegador: con las políticas de la tabla
// solo permite REGISTRAR descargas, nunca leerlas. La clave secreta NO va aquí.
export const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? 'https://eqsplqgaykmhsjqjrkhn.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? 'sb_publishable_c4KsNWDDqiDTj58q0Q1hVQ_uWQv8Q0L';

export type DownloadLead = {
  first_name: string;
  last_name: string;
  email: string;
  resource: string;
  consent: boolean;
  page_url?: string;
};

/** Registra una descarga. Lanza un error si Supabase la rechaza. */
export async function registerDownload(lead: DownloadLead): Promise<void> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/resource_downloads`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_PUBLISHABLE_KEY,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify(lead),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`Supabase ${res.status}: ${detail}`);
  }
}
