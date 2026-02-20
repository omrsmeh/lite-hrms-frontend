import { useState, useEffect, useCallback } from 'react';
import { getEmployees, addEmployee, deleteEmployee } from '../api/apiService';
import Topbar from '../components/Topbar';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';
import { MdAdd, MdDelete, MdPeople } from 'react-icons/md';

const DEPARTMENTS = ['Engineering', 'Marketing', 'Sales', 'HR', 'Finance', 'Operations', 'Design', 'Product', 'Legal', 'Support'];

const initForm = { employee_id: '', full_name: '', email: '', department: '', shift_start_time: '09:00', shift_end_time: '18:00' };

export default function Employees() {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(null);
    const [form, setForm] = useState(initForm);
    const [formErrors, setFormErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);

    const fetchEmployees = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const res = await getEmployees();
            setEmployees(res.data);
        } catch {
            setError('Failed to load employees. Is the backend running?');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchEmployees(); }, [fetchEmployees]);

    const validateForm = () => {
        const errs = {};
        if (!form.employee_id.trim()) errs.employee_id = 'Employee ID is required';
        if (!form.full_name.trim()) errs.full_name = 'Full name is required';
        else if (form.full_name.trim().length < 2) errs.full_name = 'Name must be at least 2 characters';
        if (!form.email.trim()) errs.email = 'Email is required';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Enter a valid email address';
        if (!form.department) errs.department = 'Department is required';
        if (!form.shift_start_time) errs.shift_start_time = 'Shift Start is required';
        if (!form.shift_end_time) errs.shift_end_time = 'Shift End is required';
        setFormErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;
        setSubmitting(true);
        try {
            await addEmployee({ ...form, employee_id: form.employee_id.trim(), full_name: form.full_name.trim() });
            toast.success(`Employee "${form.full_name}" added successfully!`);
            setShowModal(false);
            setForm(initForm);
            setFormErrors({});
            fetchEmployees();
        } catch (err) {
            const msg = err.response?.data?.detail || 'Failed to add employee';
            toast.error(msg);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async () => {
        if (!confirmDelete) return;
        try {
            await deleteEmployee(confirmDelete.employee_id);
            toast.success(`Employee "${confirmDelete.full_name}" deleted.`);
            setConfirmDelete(null);
            fetchEmployees();
        } catch (err) {
            const msg = err.response?.data?.detail || 'Failed to delete employee';
            toast.error(msg);
        }
    };

    const getInitials = (name) => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

    return (
        <div>
            <Topbar title="Employees" description="Manage your organization's employee records" badge={`${employees.length} Total`} />
            <div className="page-content">
                <div className="page-header">
                    <div>
                        <h2 className="page-title">Employee Directory</h2>
                        <p className="page-desc">Add, view and manage all employee records</p>
                    </div>
                    <button className="btn btn-primary" id="add-employee-btn" onClick={() => { setShowModal(true); setForm(initForm); setFormErrors({}); }}>
                        <MdAdd size={18} /> Add Employee
                    </button>
                </div>

                <div className="card">
                    {loading ? (
                        <div className="loading-state">
                            <div className="spinner" />
                            <p className="loading-text">Loading employees...</p>
                        </div>
                    ) : error ? (
                        <div className="error-state">
                            <div className="error-icon">⚠️</div>
                            <p className="error-title">Something went wrong</p>
                            <p className="error-message">{error}</p>
                            <button className="btn btn-ghost" style={{ marginTop: '12px' }} onClick={fetchEmployees}>Try Again</button>
                        </div>
                    ) : employees.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-icon"><MdPeople size={52} style={{ opacity: 0.3 }} /></div>
                            <p className="empty-title">No employees found</p>
                            <p className="empty-desc">Get started by adding your first employee</p>
                            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                                <MdAdd size={18} /> Add First Employee
                            </button>
                        </div>
                    ) : (
                        <div className="table-wrap">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Employee</th>
                                        <th>Employee ID</th>
                                        <th>Department</th>
                                        <th>Shift</th>
                                        <th>Email</th>
                                        <th style={{ textAlign: 'right' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {employees.map((emp) => (
                                        <tr key={emp.id}>
                                            <td>
                                                <div className="emp-cell">
                                                    <div className="avatar">{getInitials(emp.full_name)}</div>
                                                    <div>
                                                        <p className="emp-name">{emp.full_name}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td><span className="emp-id-tag">{emp.employee_id}</span></td>
                                            <td><span className="badge badge-dept">{emp.department}</span></td>
                                            <td><span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{emp.shift_start_time} - {emp.shift_end_time}</span></td>
                                            <td><span className="emp-email" style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>{emp.email}</span></td>
                                            <td style={{ textAlign: 'right' }}>
                                                <button
                                                    className="btn btn-danger btn-sm"
                                                    id={`delete-${emp.employee_id}`}
                                                    onClick={() => setConfirmDelete(emp)}
                                                    title="Delete employee"
                                                >
                                                    <MdDelete size={16} /> Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Add Employee Modal */}
            <Modal
                isOpen={showModal}
                onClose={() => { setShowModal(false); setFormErrors({}); }}
                title="Add New Employee"
                footer={
                    <>
                        <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                        <button className="btn btn-primary" id="submit-employee-btn" onClick={handleSubmit} disabled={submitting}>
                            {submitting ? 'Adding...' : 'Add Employee'}
                        </button>
                    </>
                }
            >
                <form onSubmit={handleSubmit} noValidate>
                    <div className="form-group">
                        <label className="form-label">Employee ID <span>*</span></label>
                        <input
                            id="input-employee-id"
                            className="form-input"
                            placeholder="e.g. EMP001"
                            value={form.employee_id}
                            onChange={(e) => setForm({ ...form, employee_id: e.target.value })}
                        />
                        {formErrors.employee_id && <span className="form-error">{formErrors.employee_id}</span>}
                    </div>
                    <div className="form-group">
                        <label className="form-label">Full Name <span>*</span></label>
                        <input
                            id="input-full-name"
                            className="form-input"
                            placeholder="e.g. Jane Smith"
                            value={form.full_name}
                            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                        />
                        {formErrors.full_name && <span className="form-error">{formErrors.full_name}</span>}
                    </div>
                    <div className="form-group">
                        <label className="form-label">Email Address <span>*</span></label>
                        <input
                            id="input-email"
                            type="email"
                            className="form-input"
                            placeholder="e.g. jane@company.com"
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                        />
                        {formErrors.email && <span className="form-error">{formErrors.email}</span>}
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label">Department <span>*</span></label>
                        <select
                            id="input-department"
                            className="form-select"
                            value={form.department}
                            onChange={(e) => setForm({ ...form, department: e.target.value })}
                        >
                            <option value="">Select department...</option>
                            {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                        {formErrors.department && <span className="form-error">{formErrors.department}</span>}
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '20px' }}>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                            <label className="form-label">Shift Start <span>*</span></label>
                            <input
                                id="input-shift-start"
                                type="time"
                                className="form-input"
                                value={form.shift_start_time}
                                onChange={(e) => setForm({ ...form, shift_start_time: e.target.value })}
                            />
                            {formErrors.shift_start_time && <span className="form-error">{formErrors.shift_start_time}</span>}
                        </div>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                            <label className="form-label">Shift End <span>*</span></label>
                            <input
                                id="input-shift-end"
                                type="time"
                                className="form-input"
                                value={form.shift_end_time}
                                onChange={(e) => setForm({ ...form, shift_end_time: e.target.value })}
                            />
                            {formErrors.shift_end_time && <span className="form-error">{formErrors.shift_end_time}</span>}
                        </div>
                    </div>
                </form>
            </Modal>

            {/* Delete Confirm Modal */}
            <Modal
                isOpen={!!confirmDelete}
                onClose={() => setConfirmDelete(null)}
                title="Delete Employee"
                footer={
                    <>
                        <button className="btn btn-ghost" onClick={() => setConfirmDelete(null)}>Cancel</button>
                        <button className="btn btn-danger" id="confirm-delete-btn" onClick={handleDelete}>Delete</button>
                    </>
                }
            >
                <div className="confirm-body">
                    <div className="confirm-icon">🗑️</div>
                    <p className="confirm-text">
                        Are you sure you want to delete{' '}
                        <span className="confirm-name">{confirmDelete?.full_name}</span>?
                        <br />
                        This will also delete all their attendance records. This action cannot be undone.
                    </p>
                </div>
            </Modal>
        </div>
    );
}
