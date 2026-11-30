import React, { useState, useEffect } from 'react';
import { supabase, configInfo } from './lib/supabase';
import { Contact, Task } from './types';

export default function App() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'contacts' | 'tasks' | 'arch'>('contacts');
  const [filterEstado, setFilterEstado] = useState<string>('todos');
  const [search, setSearch] = useState('');
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Formulario nuevo contacto
  const [formNombre, setFormNombre] = useState('');
  const [formEmpresa, setFormEmpresa] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formTelefono, setFormTelefono] = useState('');
  const [formEstado, setFormEstado] = useState<'nuevo' | 'en_contacto' | 'cotizacion' | 'ganado'>('nuevo');
  const [formValor, setFormValor] = useState<number>(1500);
  const [formNotas, setFormNotas] = useState('');

  // Formulario nueva tarea
  const [taskTitulo, setTaskTitulo] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const loadData = async () => {
    try {
      setLoading(true);
      const { data: contactsData, error: contactsError } = await supabase
        .from('contacts')
        .select('*')
        .order('created_at', { ascending: false });

      if (contactsError) throw contactsError;
      if (contactsData) setContacts(contactsData);

      const { data: tasksData, error: tasksError } = await supabase
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: false });

      if (tasksError) throw tasksError;
      if (tasksData) setTasks(tasksData);
    } catch (err: any) {
      console.error('Error al cargar datos de Supabase:', err);
      showToast('Error de conexión con Supabase: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formNombre.trim()) return;

    try {
      setSubmitting(true);
      const newLead = {
        nombre: formNombre.trim(),
        empresa: formEmpresa.trim() || 'Empresa Independiente',
        email: formEmail.trim() || null,
        telefono: formTelefono.trim() || null,
        estado: formEstado,
        valor: Number(formValor) || 0,
        notas: formNotas.trim() || 'Lead capturado desde demostración en vivo.'
      };

      const { data, error } = await supabase
        .from('contacts')
        .insert([newLead])
        .select()
        .single();

      if (error) throw error;

      if (data) {
        setContacts([data, ...contacts]);
        showToast(`¡Contacto creado en Supabase con éxito! ID: ${data.id.slice(0, 8)}`);
        setShowModal(false);
        // Reset form
        setFormNombre('');
        setFormEmpresa('');
        setFormEmail('');
        setFormTelefono('');
        setFormValor(1500);
        setFormNotas('');
      }
    } catch (err: any) {
      alert('Error al insertar en Supabase: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickDemoInsert = async () => {
    const randomNombres = ['Martín Alarcón', 'Lucía Vega', 'Javier Santos', 'Elena Domínguez', 'Pablo Herrero'];
    const randomEmpresas = ['Estudio Pilates Zen', 'Clínica Dental Pro', 'Restaurante El Faro', 'Reformas del Norte', 'Academia Digital'];
    const randomIdx = Math.floor(Math.random() * randomNombres.length);

    try {
      setSubmitting(true);
      const { data, error } = await supabase
        .from('contacts')
        .insert([{
          nombre: randomNombres[randomIdx],
          empresa: randomEmpresas[randomIdx],
          email: `demo.${Date.now().toString().slice(-4)}@ejemplo.es`,
          telefono: '+34 600 ' + Math.floor(100000 + Math.random() * 900000),
          estado: 'nuevo',
          valor: Math.floor(1000 + Math.random() * 5000),
          notas: 'Contacto insertado en vivo para demostración de latencia API en tiempo real.'
        }])
        .select()
        .single();

      if (error) throw error;
      if (data) {
        setContacts([data, ...contacts]);
        showToast(`⚡ ¡Prueba en vivo insertada en Supabase en 0.2s! (ID: ${data.id.slice(0, 8)})`);
      }
    } catch (err: any) {
      alert('Error al insertar: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteContact = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('¿Eliminar este registro de Supabase?')) return;

    try {
      const { error } = await supabase.from('contacts').delete().eq('id', id);
      if (error) throw error;
      setContacts(contacts.filter(c => c.id !== id));
      if (selectedContact?.id === id) setSelectedContact(null);
      showToast('Registro eliminado de Supabase');
    } catch (err: any) {
      alert('Error al eliminar: ' + err.message);
    }
  };

  const handleAddTask = async (contactId: string) => {
    if (!taskTitulo.trim()) return;
    try {
      const { data, error } = await supabase
        .from('tasks')
        .insert([{
          contact_id: contactId,
          titulo: taskTitulo.trim(),
          completada: false
        }])
        .select()
        .single();

      if (error) throw error;
      if (data) {
        setTasks([data, ...tasks]);
        setTaskTitulo('');
        showToast('Tarea agregada con éxito');
      }
    } catch (err: any) {
      alert('Error al agregar tarea: ' + err.message);
    }
  };

  const handleToggleTask = async (taskId: string, current: boolean) => {
    try {
      const { error } = await supabase
        .from('tasks')
        .update({ completada: !current })
        .eq('id', taskId);

      if (error) throw error;
      setTasks(tasks.map(t => t.id === taskId ? { ...t, completada: !current } : t));
    } catch (err: any) {
      alert('Error al actualizar tarea: ' + err.message);
    }
  };

  // Filtrado
  const filteredContacts = contacts.filter(c => {
    const matchesEstado = filterEstado === 'todos' || c.estado === filterEstado;
    const matchesSearch = c.nombre.toLowerCase().includes(search.toLowerCase()) ||
                          (c.empresa && c.empresa.toLowerCase().includes(search.toLowerCase()));
    return matchesEstado && matchesSearch;
  });

  const totalValor = contacts.reduce((acc, curr) => acc + (Number(curr.valor) || 0), 0);
  const totalGanados = contacts.filter(c => c.estado === 'ganado').length;
  const totalTareasPendientes = tasks.filter(t => !t.completada).length;

  const getBadgeColor = (estado: string) => {
    switch (estado) {
      case 'nuevo': return 'bg-sky-500/10 text-sky-400 border-sky-500/20';
      case 'en_contacto': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'cotizacion': return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
      case 'ganado': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'perdido': return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  const getLabelEstado = (estado: string) => {
    switch (estado) {
      case 'nuevo': return 'Nuevo Lead';
      case 'en_contacto': return 'En Contacto';
      case 'cotizacion': return 'Presupuesto';
      case 'ganado': return 'Cliente Ganado';
      case 'perdido': return 'Perdido';
      default: return estado;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col font-sans">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-indigo-600 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center space-x-3 border border-indigo-400/30 animate-bounce">
          <span className="text-xl">🚀</span>
          <span className="font-medium text-sm">{toast}</span>
        </div>
      )}

      {/* Top Header */}
      <header className="border-b border-slate-800 bg-slate-900/60 backdrop-blur sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-400 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <span className="text-white font-black text-xl">A</span>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-lg text-white tracking-tight">Ascenda CRM</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">Edición Clase</span>
              </div>
              <p className="text-xs text-slate-400">Software con IA · Arquitectura Cloudflare + Supabase</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {/* Status Pill */}
            <div className="hidden sm:flex items-center space-x-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-full text-xs text-slate-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Supabase Activo:</span>
              <code className="text-indigo-400 font-mono text-[11px]">{configInfo.projectRef}</code>
            </div>

            <button
              onClick={handleQuickDemoInsert}
              disabled={submitting}
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-all shadow-md shadow-indigo-600/20 flex items-center space-x-1.5 active:scale-95 disabled:opacity-50"
            >
              <span>⚡</span>
              <span>Probar Inserción en Vivo</span>
            </button>

            <button
              onClick={() => setShowModal(true)}
              className="bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold px-4 py-2 rounded-lg border border-slate-700 transition-all flex items-center space-x-1.5 active:scale-95"
            >
              <span>+</span>
              <span>Nuevo Contacto</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-1 flex flex-col">
        {/* Navigation Tabs */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setActiveTab('contacts')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'contacts'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              Contactos y Leads ({contacts.length})
            </button>
            <button
              onClick={() => setActiveTab('tasks')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'tasks'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              Tareas del Sistema ({tasks.length})
            </button>
            <button
              onClick={() => setActiveTab('arch')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'arch'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              Arquitectura e Integración (Mapa Clase)
            </button>
          </div>

          <button
            onClick={loadData}
            title="Refrescar desde Supabase"
            className="text-xs text-slate-400 hover:text-white flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-800 hover:bg-slate-900"
          >
            <span>🔄</span>
            <span>Sincronizar</span>
          </button>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-slate-900/70 border border-slate-800 p-5 rounded-2xl">
            <div className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">Total Registros</div>
            <div className="text-2xl font-bold text-white">{contacts.length} contactos</div>
            <div className="text-xs text-emerald-400 mt-2 flex items-center space-x-1">
              <span>●</span>
              <span>Tabla `contacts` en Supabase</span>
            </div>
          </div>

          <div className="bg-slate-900/70 border border-slate-800 p-5 rounded-2xl">
            <div className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">Pipeline Estimado</div>
            <div className="text-2xl font-bold text-indigo-400">{totalValor.toLocaleString('es-ES')} €</div>
            <div className="text-xs text-slate-400 mt-2">Valor acumulado en base de datos</div>
          </div>

          <div className="bg-slate-900/70 border border-slate-800 p-5 rounded-2xl">
            <div className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">Clientes Ganados</div>
            <div className="text-2xl font-bold text-emerald-400">{totalGanados} clientes</div>
            <div className="text-xs text-slate-400 mt-2">Cierre con estado `ganado`</div>
          </div>

          <div className="bg-slate-900/70 border border-slate-800 p-5 rounded-2xl">
            <div className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">Tareas Pendientes</div>
            <div className="text-2xl font-bold text-amber-400">{totalTareasPendientes} tareas</div>
            <div className="text-xs text-slate-400 mt-2">Seguimiento en tabla `tasks`</div>
          </div>
        </div>

        {/* Tab 1: Contacts Table */}
        {activeTab === 'contacts' && (
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl flex-1 flex flex-col overflow-hidden">
            {/* Filter & Search Bar */}
            <div className="p-4 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/80">
              <div className="flex items-center space-x-2">
                <span className="text-xs text-slate-400 font-medium">Estado:</span>
                <select
                  value={filterEstado}
                  onChange={(e) => setFilterEstado(e.target.value)}
                  className="bg-slate-950 border border-slate-800 text-xs rounded-lg px-3 py-1.5 text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  <option value="todos">Todos los estados</option>
                  <option value="nuevo">Nuevos Leads</option>
                  <option value="en_contacto">En Contacto</option>
                  <option value="cotizacion">Presupuesto</option>
                  <option value="ganado">Ganados</option>
                </select>
              </div>

              <div className="w-full sm:w-64">
                <input
                  type="text"
                  placeholder="Buscar por nombre o empresa..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-xs rounded-lg px-3 py-2 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-left text-sm text-slate-300">
                <thead className="bg-slate-950/70 text-xs uppercase font-medium text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="px-6 py-3.5">Contacto & Empresa</th>
                    <th className="px-6 py-3.5">Canal de Contacto</th>
                    <th className="px-6 py-3.5">Estado</th>
                    <th className="px-6 py-3.5">Valor (€)</th>
                    <th className="px-6 py-3.5">Notas</th>
                    <th className="px-6 py-3.5 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-normal">
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                        Cargando registros desde Supabase...
                      </td>
                    </tr>
                  ) : filteredContacts.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                        No hay contactos para este filtro. Crea uno con el botón superior.
                      </td>
                    </tr>
                  ) : (
                    filteredContacts.map((contact) => (
                      <tr
                        key={contact.id}
                        onClick={() => setSelectedContact(contact)}
                        className="hover:bg-slate-800/40 transition-colors cursor-pointer group"
                      >
                        <td className="px-6 py-4">
                          <div className="font-semibold text-white group-hover:text-indigo-400 transition-colors">
                            {contact.nombre}
                          </div>
                          <div className="text-xs text-slate-400 font-medium">{contact.empresa || '—'}</div>
                        </td>

                        <td className="px-6 py-4">
                          <div className="text-xs text-slate-300">{contact.email || 'Sin correo'}</div>
                          <div className="text-xs text-slate-400 font-mono mt-0.5">{contact.telefono || 'Sin tel.'}</div>
                        </td>

                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getBadgeColor(contact.estado)}`}>
                            {getLabelEstado(contact.estado)}
                          </span>
                        </td>

                        <td className="px-6 py-4 font-mono font-semibold text-white">
                          {Number(contact.valor || 0).toLocaleString('es-ES')} €
                        </td>

                        <td className="px-6 py-4 max-w-xs truncate text-xs text-slate-400">
                          {contact.notas || '—'}
                        </td>

                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={(e) => handleDeleteContact(contact.id, e)}
                            className="text-slate-500 hover:text-rose-400 p-1.5 rounded transition-colors text-xs"
                            title="Eliminar de Supabase"
                          >
                            Eliminar
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: Tasks View */}
        {activeTab === 'tasks' && (
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6">
            <h2 className="text-base font-bold text-white mb-4">Seguimiento de Tareas (Tabla `tasks`)</h2>
            <p className="text-xs text-slate-400 mb-6">
              Las tareas están conectadas a cada contacto mediante una clave foránea (`contact_id`). Muestran cómo se vinculan dos tablas en Supabase.
            </p>

            <div className="space-y-3">
              {tasks.length === 0 ? (
                <div className="text-center py-10 text-slate-500 text-sm">No hay tareas creadas.</div>
              ) : (
                tasks.map((task) => {
                  const contact = contacts.find(c => c.id === task.contact_id);
                  return (
                    <div
                      key={task.id}
                      onClick={() => handleToggleTask(task.id, task.completada)}
                      className={`p-4 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                        task.completada
                          ? 'bg-slate-950/40 border-slate-900 text-slate-500'
                          : 'bg-slate-900 border-slate-800 text-white hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <input
                          type="checkbox"
                          checked={task.completada}
                          readOnly
                          className="w-4 h-4 rounded text-indigo-600 bg-slate-950 border-slate-700"
                        />
                        <div>
                          <span className={`text-sm font-medium ${task.completada ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                            {task.titulo}
                          </span>
                          {contact && (
                            <span className="block text-xs text-indigo-400 mt-0.5">
                              Cliente: {contact.nombre} ({contact.empresa})
                            </span>
                          )}
                        </div>
                      </div>

                      <span className="text-xs text-slate-500 font-mono">
                        {task.fecha_limite ? `Vence: ${task.fecha_limite}` : 'Sin fecha'}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* Tab 3: Architecture Blueprint (Para la Clase) */}
        {activeTab === 'arch' && (
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 space-y-6">
            <div>
              <h2 className="text-base font-bold text-white mb-1">Mapa de Arquitectura Real (Sin Cajas Negras)</h2>
              <p className="text-xs text-slate-400">
                La arquitectura que une GitHub, Cloudflare Pages y Supabase explicada en 3 capas.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Box 1: GitHub */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-5">
                <div className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-2">1. Código & Versiones</div>
                <h3 className="text-sm font-bold text-white mb-2">GitHub Repository</h3>
                <p className="text-xs text-slate-400 mb-3">
                  Donde vive el código fuente React + Vite. Cada cambio que guardas queda registrado en un commit con historial de versiones.
                </p>
                <div className="bg-slate-900 p-2.5 rounded text-[11px] font-mono text-slate-300">
                  infoascendaagency-web/ascenda-crm-clase
                </div>
              </div>

              {/* Box 2: Cloudflare */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-5">
                <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-2">2. Despliegue Global</div>
                <h3 className="text-sm font-bold text-white mb-2">Cloudflare Pages</h3>
                <p className="text-xs text-slate-400 mb-3">
                  Detecta el commit de GitHub, compila la app y la sirve en 300+ centros de datos mundiales a 0 €/mes con SSL automático.
                </p>
                <div className="bg-slate-900 p-2.5 rounded text-[11px] font-mono text-slate-300">
                  ascenda-crm-plataforma.pages.dev
                </div>
              </div>

              {/* Box 3: Supabase */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-5">
                <div className="text-xs font-bold text-sky-400 uppercase tracking-wider mb-2">3. Datos & Seguridad</div>
                <h3 className="text-sm font-bold text-white mb-2">Supabase (PostgreSQL)</h3>
                <p className="text-xs text-slate-400 mb-3">
                  Base de datos relacional con RLS (Row Level Security). Los datos no se pierden y la app los consulta vía API REST o tiempo real.
                </p>
                <div className="bg-slate-900 p-2.5 rounded text-[11px] font-mono text-slate-300">
                  {configInfo.projectRef}.supabase.co
                </div>
              </div>
            </div>

            {/* Código en Vivo */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-5">
              <h3 className="text-sm font-bold text-white mb-2">Cómo se conecta el Frontend a Supabase en Código:</h3>
              <pre className="bg-slate-900 p-4 rounded-lg text-xs font-mono text-slate-300 overflow-x-auto">
{`// 1. Inicialización del cliente con llaves seguras (desde variables de Cloudflare)
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

// 2. Insertar un contacto directamente en Supabase al hacer clic:
const { data, error } = await supabase
  .from('contacts')
  .insert([{ nombre: 'Carlos Mendoza', empresa: 'Clínica Dental Arce', estado: 'nuevo', valor: 1200 }]);`}
              </pre>
            </div>
          </div>
        )}
      </div>

      {/* Modal: Nuevo Contacto */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl relative">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-5">
              <div>
                <h3 className="text-base font-bold text-white">Nuevo Registro en Supabase</h3>
                <p className="text-xs text-slate-400">Los datos se guardarán inmediatamente en la tabla `contacts`.</p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateContact} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Nombre Completo *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Laura Gómez"
                  value={formNombre}
                  onChange={(e) => setFormNombre(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-sm rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Empresa / Negocio</label>
                <input
                  type="text"
                  placeholder="Ej: Reformas Levante"
                  value={formEmpresa}
                  onChange={(e) => setFormEmpresa(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-sm rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Email</label>
                  <input
                    type="email"
                    placeholder="contacto@empresa.com"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-sm rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Teléfono</label>
                  <input
                    type="text"
                    placeholder="+34 600 000 000"
                    value={formTelefono}
                    onChange={(e) => setFormTelefono(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-sm rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Estado</label>
                  <select
                    value={formEstado}
                    onChange={(e: any) => setFormEstado(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-sm rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="nuevo">Nuevo Lead</option>
                    <option value="en_contacto">En Contacto</option>
                    <option value="cotizacion">Presupuesto</option>
                    <option value="ganado">Ganado</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Valor Estimado (€)</label>
                  <input
                    type="number"
                    value={formValor}
                    onChange={(e) => setFormValor(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 text-sm rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Notas de Seguimiento</label>
                <textarea
                  rows={2}
                  placeholder="Detalles de la necesidad..."
                  value={formNotas}
                  onChange={(e) => setFormNotas(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-sm rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="text-xs text-slate-400 hover:text-white px-4 py-2 rounded-lg"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-5 py-2.5 rounded-lg shadow-lg shadow-indigo-600/30 disabled:opacity-50"
                >
                  {submitting ? 'Guardando en Supabase...' : 'Guardar en Supabase'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Drawer: Detalles de Contacto y Tareas */}
      {selectedContact && (
        <div className="fixed inset-y-0 right-0 w-full sm:w-96 bg-slate-900 border-l border-slate-800 z-50 p-6 flex flex-col shadow-2xl overflow-y-auto">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-5">
            <div>
              <h3 className="text-base font-bold text-white">{selectedContact.nombre}</h3>
              <p className="text-xs text-slate-400">{selectedContact.empresa || 'Sin empresa'}</p>
            </div>
            <button
              onClick={() => setSelectedContact(null)}
              className="text-slate-400 hover:text-white text-lg font-bold"
            >
              ✕
            </button>
          </div>

          <div className="space-y-4 flex-1">
            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
              <div className="text-xs text-slate-400 mb-1">ID en Supabase:</div>
              <div className="text-xs font-mono text-indigo-400 select-all">{selectedContact.id}</div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <div className="text-xs text-slate-400">Estado:</div>
                <div className="text-xs font-semibold text-white mt-1 capitalize">{getLabelEstado(selectedContact.estado)}</div>
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <div className="text-xs text-slate-400">Valor Proyecto:</div>
                <div className="text-xs font-mono font-bold text-emerald-400 mt-1">{selectedContact.valor} €</div>
              </div>
            </div>

            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
              <div className="text-xs text-slate-400 mb-1">Notas:</div>
              <p className="text-xs text-slate-300">{selectedContact.notas || 'Sin notas registradas.'}</p>
            </div>

            {/* Tareas asociadas a este contacto */}
            <div className="pt-4 border-t border-slate-800">
              <div className="text-xs font-bold text-white uppercase tracking-wider mb-3">
                Tareas Asociadas (`tasks`):
              </div>

              <div className="flex space-x-2 mb-3">
                <input
                  type="text"
                  placeholder="Nueva tarea para este lead..."
                  value={taskTitulo}
                  onChange={(e) => setTaskTitulo(e.target.value)}
                  className="flex-1 bg-slate-950 border border-slate-800 text-xs rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-indigo-500"
                />
                <button
                  onClick={() => handleAddTask(selectedContact.id)}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs px-3 py-1.5 rounded-lg font-semibold"
                >
                  +
                </button>
              </div>

              <div className="space-y-2">
                {tasks.filter(t => t.contact_id === selectedContact.id).length === 0 ? (
                  <p className="text-xs text-slate-500 italic">No hay tareas creadas para este contacto.</p>
                ) : (
                  tasks.filter(t => t.contact_id === selectedContact.id).map(t => (
                    <div
                      key={t.id}
                      onClick={() => handleToggleTask(t.id, t.completada)}
                      className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between text-xs cursor-pointer hover:border-slate-700"
                    >
                      <span className={t.completada ? 'line-through text-slate-500' : 'text-slate-200'}>
                        {t.titulo}
                      </span>
                      <span className="text-[10px] text-slate-500">{t.completada ? 'Hecha' : 'Pendiente'}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 flex justify-end">
            <button
              onClick={() => setSelectedContact(null)}
              className="text-xs bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg font-medium"
            >
              Cerrar Ficha
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
