import { useState, useEffect, useCallback } from 'react';
import { getEmployees, markIn, markOut, markAbsent, getAttendanceByEmployee } from '../api/apiService';
import Topbar from '../components/Topbar';
import toast from 'react-hot-toast';
import { MdEventNote, MdAccessTime, MdCheckCircle, MdCancel } from 'react-icons/md';

export default function Attendance() {
    const [employees, setEmployees] = useState([]);
    const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
    const [attendanceRecords, setAttendanceRecords] = useState([]);
    const [loadingEmp, setLoadingEmp] = useState(true);
    const [loadingAtt, setLoadingAtt] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [filterDate, setFilterDate] = useState('');

    // Form states
    const today = new Date().toISOString().split('T')[0];
    const currentTime = new Date().toTimeString().split(' ')[0].substring(0, 5); // "HH:MM"

    const [inputEmployee, setInputEmployee] = useState('');
    const [inputDate, setInputDate] = useState(today);
    const [inputTime, setInputTime] = useState(currentTime);
    const [inputErrors, setInputErrors] = useState({});

    useEffect(() => {
        const fetchEmployees = async () => {
            try {
                const res = await getEmployees();
                setEmployees(res.data);
            } catch {
                toast.error('Failed to load employees');
            } finally {
                setLoadingEmp(false);
            }
        };
        fetchEmployees();
    }, []);

    const fetchAttendance = useCallback(async (empId, date) => {
        if (!empId) { setAttendanceRecords([]); return; }
        setLoadingAtt(true);
        try {
            const res = await getAttendanceByEmployee(empId, date || null);
            setAttendanceRecords(res.data);
        } catch {
            // Silently fail, user might just select another emp
        } finally {
            setLoadingAtt(false);
        }
    }, []);

    useEffect(() => {
        fetchAttendance(selectedEmployeeId, filterDate);
    }, [selectedEmployeeId, filterDate, fetchAttendance]);

    const validateInput = () => {
        const errs = {};
        if (!inputEmployee) errs.employee = 'Select an employee';
        if (!inputDate) errs.date = 'Date is required';
        if (!inputTime) errs.time = 'Time is required for marking IN/OUT';
        setInputErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleAction = async (actionType) => {
        if (!inputEmployee || !inputDate) {
            setInputErrors({ employee: !inputEmployee ? 'Required' : '', date: !inputDate ? 'Required' : '' });
            return;
        }

        if (actionType !== 'markAbsent' && !inputTime) {
            setInputErrors({ time: 'Time is required' });
            return;
        }

        setInputErrors({});
        setSubmitting(true);

        try {
            const payload = { employee_id: inputEmployee, date: inputDate };
            if (actionType === 'markIn') {
                payload.in_time = inputTime;
                await markIn(payload);
                toast.success(`Marked IN for ${inputDate}`);
            } else if (actionType === 'markOut') {
                payload.out_time = inputTime;
                await markOut(payload);
                toast.success(`Marked OUT for ${inputDate}`);
            } else if (actionType === 'markAbsent') {
                await markAbsent(payload);
                toast.success(`Marked Absent for ${inputDate}`);
            }

            // Refresh records if viewing the same employee
            if (selectedEmployeeId === inputEmployee || !selectedEmployeeId) {
                fetchAttendance(inputEmployee, filterDate);
                if (!selectedEmployeeId) setSelectedEmployeeId(inputEmployee);
            }

            // Empty the form after successful action
            setInputEmployee('');
            setInputDate(today);
            setInputTime(currentTime);
        } catch (err) {
            const msg = err.response?.data?.detail || `Failed to perform action (${actionType})`;
            if (msg.toLowerCase().includes("no in record found")) {
                toast.error("Cannot mark OUT before marking IN.");
            } else if (msg.toLowerCase().includes("already marked")) {
                toast.error("Attendance actions already completed for this date.");
            } else {
                toast.error(msg);
            }
        } finally {
            setSubmitting(false);
        }
    };

    const presentDays = attendanceRecords.filter(r => r.status.includes('Present') || r.status.includes('Late') || r.status.includes('Early Exit')).length;
    const absentDays = attendanceRecords.filter(r => r.status === 'Absent').length;
    const selectedEmployee = employees.find(e => e.employee_id === selectedEmployeeId);

    // Get current record state for the selected employee & date in the form
    // Just looking at local state for UI hints if we happen to have it loaded
    const currentFormRecord = (selectedEmployeeId === inputEmployee)
        ? attendanceRecords.find(r => r.date === inputDate)
        : null;

    let formStateHint = null;
    if (currentFormRecord) {
        if (currentFormRecord.status === 'Absent') formStateHint = "Already marked absent.";
        else if (currentFormRecord.out_time) formStateHint = "Already marked IN and OUT.";
        else if (currentFormRecord.in_time && !currentFormRecord.out_time) formStateHint = "Currently IN. Needs marking OUT.";
    }

    const formatTime = (timeStr) => {
        if (!timeStr) return "-";
        const [h, m] = timeStr.split(":");
        const d = new Date();
        d.setHours(h, m, 0);
        return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
    };

    return (
        <div>
            <Topbar title="Attendance" description="Track and manage daily employee attendance" badge="Daily Log" />
            <div className="page-content">
                <div className="page-header">
                    <div>
                        <h2 className="page-title">Attendance Management</h2>
                        <p className="page-desc">Mark shift timings and view attendance records. Selecting an employee on the right updates the list below.</p>
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 360px) 1fr', gap: '20px', alignItems: 'start' }}>
                    {/* Action Form */}
                    <div className="card" style={{ position: 'sticky', top: '20px' }}>
                        <div className="card-header">
                            <div>
                                <p className="card-title">Attendance Actions</p>
                                <p className="card-subtitle">Mark IN, OUT, or Absent</p>
                            </div>
                        </div>
                        <div className="card-body">
                            <div className="form-group">
                                <label className="form-label">Employee <span>*</span></label>
                                {loadingEmp ? (
                                    <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Loading employees…</p>
                                ) : (
                                    <select
                                        className="form-select"
                                        value={inputEmployee}
                                        onChange={(e) => {
                                            setInputEmployee(e.target.value);
                                            // Auto-select for viewing if not looking at someone already
                                            if (!selectedEmployeeId) setSelectedEmployeeId(e.target.value);
                                        }}
                                    >
                                        <option value="">Select employee...</option>
                                        {employees.map(e => (
                                            <option key={e.employee_id} value={e.employee_id}>
                                                {e.full_name} ({e.employee_id})
                                            </option>
                                        ))}
                                    </select>
                                )}
                                {inputErrors.employee && <span className="form-error">{inputErrors.employee}</span>}
                            </div>

                            <div className="form-group">
                                <label className="form-label">Date <span>*</span></label>
                                <input
                                    type="date"
                                    className="form-input"
                                    value={inputDate}
                                    max={today}
                                    onChange={(e) => setInputDate(e.target.value)}
                                />
                                {inputErrors.date && <span className="form-error">{inputErrors.date}</span>}
                            </div>

                            <div className="form-group" style={{ marginBottom: '24px' }}>
                                <label className="form-label">Time (for IN / OUT) <span>*</span></label>
                                <input
                                    type="time"
                                    className="form-input"
                                    value={inputTime}
                                    onChange={(e) => setInputTime(e.target.value)}
                                />
                                {inputErrors.time && <span className="form-error">{inputErrors.time}</span>}
                            </div>

                            {formStateHint && (
                                <div style={{
                                    padding: '10px 14px',
                                    background: 'var(--bg-subtle)',
                                    borderRadius: 'var(--radius-sm)',
                                    marginBottom: '20px',
                                    fontSize: '13px',
                                    color: 'var(--text-secondary)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px'
                                }}>
                                    <MdEventNote size={16} color="var(--primary)" />
                                    <span>{formStateHint}</span>
                                </div>
                            )}

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                <button
                                    type="button"
                                    className="btn btn-primary"
                                    onClick={() => handleAction('markIn')}
                                    disabled={submitting}
                                    style={{ justifyContent: 'center' }}
                                >
                                    <MdAccessTime size={18} /> Mark IN Time
                                </button>

                                <button
                                    type="button"
                                    className="btn"
                                    onClick={() => handleAction('markOut')}
                                    disabled={submitting}
                                    style={{ justifyContent: 'center', background: 'var(--bg-subtle)', border: '1px solid var(--border)' }}
                                >
                                    <MdCheckCircle size={18} /> Mark OUT Time
                                </button>

                                <div style={{ margin: '12px 0', borderBottom: '1px dashed var(--border)' }} />

                                <button
                                    type="button"
                                    className="btn btn-ghost"
                                    onClick={() => handleAction('markAbsent')}
                                    disabled={submitting}
                                    style={{ justifyContent: 'center', color: 'var(--danger)' }}
                                >
                                    <MdCancel size={18} /> Mark as Absent
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Attendance Records */}
                    <div className="card">
                        <div className="card-header">
                            <div>
                                <p className="card-title">
                                    {selectedEmployee ? `${selectedEmployee.full_name}'s Records` : 'Attendance Records'}
                                </p>
                                <p className="card-subtitle">
                                    {selectedEmployee
                                        ? `Showing history & shift timings`
                                        : 'Select an employee to view records'}
                                </p>
                            </div>
                            {selectedEmployee && attendanceRecords.length > 0 && (
                                <span className="present-days">✅ {presentDays} days worked</span>
                            )}
                        </div>

                        {/* Filters */}
                        <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--border)', display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
                            <div className="filter-group">
                                <label className="filter-label">Viewing:</label>
                                <select
                                    className="filter-select"
                                    value={selectedEmployeeId}
                                    onChange={(e) => {
                                        setSelectedEmployeeId(e.target.value);
                                        setFilterDate('');
                                        setInputEmployee(e.target.value); // Sync form
                                    }}
                                >
                                    <option value="">All employees</option>
                                    {employees.map(e => (
                                        <option key={e.employee_id} value={e.employee_id}>
                                            {e.full_name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="filter-group">
                                <label className="filter-label">Filter Date:</label>
                                <input
                                    type="date"
                                    className="filter-input"
                                    value={filterDate}
                                    onChange={(e) => setFilterDate(e.target.value)}
                                />
                            </div>
                            {filterDate && (
                                <button className="btn btn-ghost btn-sm" onClick={() => setFilterDate('')}>Clear Filter</button>
                            )}
                        </div>

                        {loadingAtt ? (
                            <div className="loading-state">
                                <div className="spinner" />
                                <p className="loading-text">Loading records...</p>
                            </div>
                        ) : !selectedEmployeeId ? (
                            <div className="empty-state">
                                <div className="empty-icon"><MdEventNote size={48} style={{ opacity: 0.3 }} /></div>
                                <p className="empty-title">Select an employee</p>
                                <p className="empty-desc">Choose an employee from the dropdown to view their attendance history</p>
                            </div>
                        ) : attendanceRecords.length === 0 ? (
                            <div className="empty-state">
                                <div className="empty-icon">📅</div>
                                <p className="empty-title">No records found</p>
                                <p className="empty-desc">
                                    {filterDate ? `No attendance on ${filterDate}` : 'No attendance records for this employee yet'}
                                </p>
                            </div>
                        ) : (
                            <div className="table-wrap">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Date</th>
                                            <th>Employee ID</th>
                                            <th>Time In</th>
                                            <th>Time Out</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {attendanceRecords.map((r) => (
                                            <tr key={r.id}>
                                                <td style={{ fontWeight: '600', color: 'var(--text-primary)' }}>
                                                    {new Date(r.date + 'T00:00:00').toLocaleDateString('en-US', {
                                                        weekday: 'short', year: 'numeric', month: 'short', day: 'numeric'
                                                    })}
                                                </td>
                                                <td><span className="emp-id-tag">{r.employee_id}</span></td>
                                                <td><span style={{ fontSize: '14px', color: r.in_time ? 'var(--text-primary)' : 'var(--text-muted)' }}>{formatTime(r.in_time)}</span></td>
                                                <td><span style={{ fontSize: '14px', color: r.out_time ? 'var(--text-primary)' : 'var(--text-muted)' }}>{formatTime(r.out_time)}</span></td>
                                                <td>
                                                    <span className={`badge ${r.status.includes('Absent') ? 'badge-absent' : r.status.includes('Incomplete') ? 'badge-incomplete' : r.status.includes('Late') ? 'badge-late' : 'badge-present'}`}>
                                                        {r.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
