import { isAuthed } from '@/lib/auth';
import AdminPanel from '@/components/admin/AdminPanel';
import AdminLogin from '@/components/admin/AdminLogin';
import './admin.css';

export const metadata = { title: 'Painel · Nayton Palma' };

export default async function AdminPage() {
  const authed = await isAuthed();
  return authed ? <AdminPanel /> : <AdminLogin />;
}
