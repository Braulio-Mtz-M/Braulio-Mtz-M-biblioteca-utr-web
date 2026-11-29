import { useEffect, useState } from 'react';
import { BookPlus, Edit3, RotateCcw, Search, Users, X } from 'lucide-react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import {
  createBookRequest,
  getBooksRequest,
  getLoansRequest,
  getUsersRequest,
  returnLoanRequest,
  updateBookRequest,
  updateUserRoleRequest,
} from '../services/bibliotecaService';

const INITIAL_BOOK_FORM = {
  isbn: '',
  titulo: '',
  autor: '',
  categoria: 'Software',
  stockTotal: '',
};

export default function AdminDashboard() {
  const { user: currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState('libros');

  // --- Estado Pestaña 1: Libros ---
  const [books, setBooks] = useState([]);
  const [bookForm, setBookForm] = useState(INITIAL_BOOK_FORM);
  const [editingBookId, setEditingBookId] = useState(null);
  const [loadingBooks, setLoadingBooks] = useState(false);
  const [savingBook, setSavingBook] = useState(false);

  // --- Estado Pestaña 2: Préstamos Activos ---
  const [loans, setLoans] = useState([]);
  const [loadingLoans, setLoadingLoans] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState(null);
  const [observaciones, setObservaciones] = useState('Entregado en buen estado');
  const [returningLoan, setReturningLoan] = useState(false);

  // --- Estado Pestaña 3: Usuarios ---
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [updatingRoleId, setUpdatingRoleId] = useState(null);

  const [error, setError] = useState('');

  // Cargar datos según la pestaña activa
  useEffect(() => {
    setError('');
    if (activeTab === 'libros') fetchBooks();
    if (activeTab === 'prestamos') fetchLoans();
    if (activeTab === 'usuarios') fetchUsers();
  }, [activeTab]);

  const fetchBooks = async () => {
    try {
      setLoadingBooks(true);
      const data = await getBooksRequest();
      setBooks(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Error al cargar el inventario de libros.');
    } finally {
      setLoadingBooks(false);
    }
  };

  const fetchLoans = async () => {
    try {
      setLoadingLoans(true);
      const data = await getLoansRequest();
      setLoans(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Error al cargar los préstamos.');
    } finally {
      setLoadingLoans(false);
    }
  };

  const fetchUsers = async () => {
    try {
      setLoadingUsers(true);
      const data = await getUsersRequest();
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Error al cargar la lista de usuarios.');
    } finally {
      setLoadingUsers(false);
    }
  };

  // ==========================================
  // MANEJADORES PESTAÑA 1: GESTIÓN DE LIBROS
  // ==========================================
  const handleChange = (e) => {
    const { name, value } = e.target;
    setBookForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelect = (book) => {
    setEditingBookId(book.id);
    setBookForm({
      isbn: book.isbn || '',
      titulo: book.titulo || '',
      autor: book.autor || '',
      categoria: book.categoria || 'Software',
      stockTotal: String(book.stockTotal ?? book.stockDisponible ?? 1),
    });
  };

  const handleCancelEdit = () => {
    setEditingBookId(null);
    setBookForm(INITIAL_BOOK_FORM);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (
      !bookForm.isbn.trim() ||
      !bookForm.titulo.trim() ||
      !bookForm.autor.trim() ||
      !bookForm.categoria.trim() ||
      !bookForm.stockTotal
    ) {
      alert('Completa todos los campos del libro.');
      return;
    }

    try {
      setSavingBook(true);
      if (editingBookId) {
        await updateBookRequest(editingBookId, bookForm);
        alert('Libro actualizado correctamente.');
      } else {
        await createBookRequest(bookForm);
        alert('Libro registrado correctamente.');
      }
      handleCancelEdit();
      fetchBooks();
    } catch (err) {
      alert(err.message || 'No se pudo guardar el libro.');
    } finally {
      setSavingBook(false);
    }
  };

  // ==========================================
  // MANEJADORES PESTAÑA 2: DEVOLUCIONES
  // ==========================================
  const handleOpenReturnModal = (loan) => {
    setSelectedLoan(loan);
    setObservaciones('Entregado en buen estado');
  };

  const handleReturn = async (e) => {
    e.preventDefault();
    const loanId = selectedLoan.loanId || selectedLoan.id;

    try {
      setReturningLoan(true);
      await returnLoanRequest(loanId, observaciones.trim() || 'Sin observaciones');
      alert('Devolución registrada correctamente.');
      setSelectedLoan(null);
      fetchLoans();
    } catch (err) {
      alert(err.message || 'Error al registrar la devolución.');
    } finally {
      setReturningLoan(false);
    }
  };

  // ==========================================
  // MANEJADORES PESTAÑA 3: USUARIOS Y ROLES
  // ==========================================
  const handleRoleChange = async (targetUser, newRole) => {
    if (targetUser.rol === newRole) return;
    if (targetUser.id === currentUser?.id) {
      alert('No puedes cambiar tu propio rol de administrador mientras tienes sesión activa.');
      return;
    }

    try {
      setUpdatingRoleId(targetUser.id);
      await updateUserRoleRequest(targetUser.id, newRole);
      setUsers((prev) =>
        prev.map((u) => (u.id === targetUser.id ? { ...u, rol: newRole } : u))
      );
      alert(`Rol de ${targetUser.nombre} actualizado a ${newRole}.`);
    } catch (err) {
      alert(err.message || 'Error al actualizar el rol del usuario.');
    } finally {
      setUpdatingRoleId(null);
    }
  };

  const filteredUsers = users.filter((u) => {
    const query = userSearch.toLowerCase().trim();
    if (!query) return true;
    return (
      u.nombre?.toLowerCase().includes(query) ||
      u.matricula?.toLowerCase().includes(query)
    );
  });

  return (
    <div>
      <Navbar />
      <main className="container">
        <div className="page-header">
          <h1>Panel de Administración</h1>
          <p className="text-muted">Control de inventario bibliográfico, devoluciones y roles</p>
        </div>

        {/* Navegación de 3 Pestañas */}
        <div className="tabs-bar">
          <button
            className={activeTab === 'libros' ? 'tab-btn active' : 'tab-btn'}
            onClick={() => setActiveTab('libros')}
          >
            <BookPlus size={16} />
            <span>1. Gestión de Libros</span>
          </button>

          <button
            className={activeTab === 'prestamos' ? 'tab-btn active' : 'tab-btn'}
            onClick={() => setActiveTab('prestamos')}
          >
            <RotateCcw size={16} />
            <span>2. Préstamos Activos</span>
          </button>

          <button
            className={activeTab === 'usuarios' ? 'tab-btn active' : 'tab-btn'}
            onClick={() => setActiveTab('usuarios')}
          >
            <Users size={16} />
            <span>3. Gestión de Usuarios</span>
          </button>
        </div>

        {error && <div className="alert-error">{error}</div>}

        {/* ====================================================
            SECCIÓN 1: REGISTRAR / EDITAR LIBROS
        ==================================================== */}
        {activeTab === 'libros' && (
          <div className="admin-grid">
            <div className="card">
              <h2 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>
                {editingBookId ? 'Editar Libro' : 'Registrar Nuevo Libro'}
              </h2>

              <form onSubmit={handleSubmit} className="form-stack">
                <div className="form-group">
                  <label htmlFor="isbn">ISBN</label>
                  <input
                    id="isbn"
                    name="isbn"
                    type="text"
                    placeholder="978-0132350884"
                    value={bookForm.isbn}
                    onChange={handleChange}
                    disabled={Boolean(editingBookId)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="titulo">Título</label>
                  <input
                    id="titulo"
                    name="titulo"
                    type="text"
                    placeholder="Ej. Clean Code"
                    value={bookForm.titulo}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="autor">Autor</label>
                  <input
                    id="autor"
                    name="autor"
                    type="text"
                    placeholder="Ej. Robert C. Martin"
                    value={bookForm.autor}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="categoria">Categoría</label>
                  <select
                    id="categoria"
                    name="categoria"
                    value={bookForm.categoria}
                    onChange={handleChange}
                  >
                    <option value="Software">Software</option>
                    <option value="Redes">Redes</option>
                    <option value="Bases de Datos">Bases de Datos</option>
                    <option value="Seguridad">Seguridad</option>
                    <option value="Matemáticas">Matemáticas</option>
                    <option value="Literatura">Literatura</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="stockTotal">Stock Total</label>
                  <input
                    id="stockTotal"
                    name="stockTotal"
                    type="number"
                    min="1"
                    placeholder="5"
                    value={bookForm.stockTotal}
                    onChange={handleChange}
                  />
                </div>

                <button type="submit" className="btn-primary w-full" disabled={savingBook}>
                  {savingBook
                    ? 'Guardando...'
                    : editingBookId
                    ? 'Actualizar Libro'
                    : 'Guardar Libro'}
                </button>

                {editingBookId && (
                  <button
                    type="button"
                    className="btn-secondary w-full"
                    onClick={handleCancelEdit}
                  >
                    Cancelar Edición
                  </button>
                )}
              </form>
            </div>

            <div className="card table-wrapper">
              <h2 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>Inventario Registrado</h2>
              {loadingBooks ? (
                <p className="text-muted">Cargando libros...</p>
              ) : (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>ISBN</th>
                      <th>Título</th>
                      <th>Categoría</th>
                      <th>Disponibles</th>
                      <th>Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {books.map((book) => (
                      <tr key={book.id}>
                        <td style={{ fontSize: '0.8rem', color: '#64748B' }}>{book.isbn}</td>
                        <td>
                          <strong>{book.titulo}</strong>
                          <div style={{ fontSize: '0.8rem', color: '#475569' }}>{book.autor}</div>
                        </td>
                        <td>
                          <span className="badge badge-category">{book.categoria}</span>
                        </td>
                        <td>
                          <span
                            className={
                              book.stockDisponible > 0 ? 'badge badge-success' : 'badge badge-danger'
                            }
                          >
                            {book.stockDisponible}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn-secondary"
                            style={{ height: '34px', padding: '0 0.75rem', fontSize: '0.8rem' }}
                            onClick={() => handleSelect(book)}
                          >
                            <Edit3 size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                            Editar
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* ====================================================
            SECCIÓN 2: CONTROL DE PRÉSTAMOS ACTIVOS
        ==================================================== */}
        {activeTab === 'prestamos' && (
          <div className="card table-wrapper">
            <h2 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>
              Listado General de Préstamos
            </h2>
            {loadingLoans ? (
              <p className="text-muted">Cargando préstamos...</p>
            ) : loans.length === 0 ? (
              <p className="text-muted">No hay préstamos registrados en el sistema.</p>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Libro</th>
                    <th>Usuario</th>
                    <th>Fecha Límite</th>
                    <th>Estatus</th>
                    <th>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {loans.map((loan) => {
                    const id = loan.loanId || loan.id;
                    const isReturned = loan.estatus === 'DEVUELTO';
                    return (
                      <tr key={id}>
                        <td>
                          <strong>{loan.libro || loan.book?.titulo}</strong>
                        </td>
                        <td>{loan.usuario || loan.user?.nombre || 'Alumno UTR'}</td>
                        <td>{loan.fechaDevolucionEstimada?.slice(0, 10) || '—'}</td>
                        <td>
                          <span className={isReturned ? 'badge badge-success' : 'badge badge-warning'}>
                            {loan.estatus}
                          </span>
                        </td>
                        <td>
                          {!isReturned ? (
                            <button
                              type="button"
                              className="btn-primary"
                              style={{ height: '34px', fontSize: '0.8rem' }}
                              onClick={() => handleOpenReturnModal(loan)}
                            >
                              Registrar Devolución
                            </button>
                          ) : (
                            <span className="text-muted" style={{ fontSize: '0.8rem' }}>
                              Completado
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* ====================================================
            SECCIÓN 3: GESTIÓN DE USUARIOS Y ROLES
        ==================================================== */}
        {activeTab === 'usuarios' && (
          <div>
            <div className="filters-bar">
              <div className="search-box">
                <Search size={18} color="#64748B" />
                <input
                  type="text"
                  placeholder="Buscar por nombre o matrícula..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="card table-wrapper">
              {loadingUsers ? (
                <p className="text-muted">Cargando usuarios...</p>
              ) : (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th>Matrícula</th>
                      <th>Correo</th>
                      <th>Estatus</th>
                      <th>Rol</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((u) => (
                      <tr key={u.id}>
                        <td>
                          <strong>{u.nombre}</strong>
                        </td>
                        <td>{u.matricula}</td>
                        <td>{u.email}</td>
                        <td>
                          <span className={u.activo !== false ? 'badge badge-success' : 'badge badge-danger'}>
                            {u.activo !== false ? 'Activo' : 'Inactivo'}
                          </span>
                        </td>
                        <td>
                          <select
                            value={u.rol}
                            disabled={updatingRoleId === u.id || u.id === currentUser?.id}
                            onChange={(e) => handleRoleChange(u, e.target.value)}
                            style={{ height: '34px', fontSize: '0.85rem' }}
                          >
                            <option value="USER">USER</option>
                            <option value="ADMIN">ADMIN</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Modal para Registrar Devolución (PATCH /api/loans/books/:id/return) */}
      {selectedLoan && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <h2>Registrar Devolución</h2>
              <button onClick={() => setSelectedLoan(null)} className="btn-icon">
                <X size={20} />
              </button>
            </div>

            <div className="book-summary">
              <strong>{selectedLoan.libro || selectedLoan.book?.titulo}</strong>
              <p className="text-muted">
                Alumno: {selectedLoan.usuario || selectedLoan.user?.nombre || 'N/A'}
              </p>
            </div>

            <form onSubmit={handleReturn} className="form-stack">
              <div className="form-group">
                <label htmlFor="observaciones">Observaciones de recepción</label>
                <input
                  id="observaciones"
                  type="text"
                  placeholder="Ej. Entregado en buen estado"
                  value={observaciones}
                  onChange={(e) => setObservaciones(e.target.value)}
                  required
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setSelectedLoan(null)}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn-primary" disabled={returningLoan}>
                  {returningLoan ? 'Procesando...' : 'Confirmar Devolución'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}