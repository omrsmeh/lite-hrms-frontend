import { useState, useEffect } from 'react';
import { getDashboardSummary, getEmployees, getAllAttendance } from '../api/apiService';
import Topbar from '../components/Topbar';
import toast from 'react-hot-toast';

const StatCard = ({ icon, label, value, colorClass, sub }) => (
    <div className="stat-card">
        <div className={`stat-icon ${colorClass}`}>{icon}</div>
        <div className="stat-info">
            <p className="stat-label">{label}</p>
            <p className="stat-value">{value}</p>
            {sub && <p className="stat-sub">{sub}</p>}
        </div>
    </div>
);

export default function Dashboard() {
    const [summary, setSummary] = useState(null);
    const [employees, setEmployees] = useState([]);
    const [recentAttendance, setRecentAttendance] = useState([]);
    const [loading, setLoading] = useState(true);

    const today = new Date().toISOString().split('T')[0];

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [sumRes, empRes, attRes] = await Promise.all([
                    getDashboardSummary(today),
                    getEmployees(),
                    getAllAttendance(today)
                ]);
                setSummary(sumRes.data);
                setEmployees(empRes.data);
                setRecentAttendance(attRes.data);
            } catch {
                toast.error('Failed to load dashboard data');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [today]);

    if (loading || !summary) {
        return (
            <div>
                <Topbar title="Dashboard" description="Loading..." badge="Admin" />
                <div className="page-content">
                    <div className="loading-state">
                        <div className="spinner" />
                        <p className="loading-text">Loading dashboard...</p>
                    </div>
                </div>
            </div>
        );
    }

    const att = summary.attendance;
    const totalMarked = att.present + att.late + att.early_exit + att.incomplete + att.absent;

    // Group by department
    const deptMap = employees.reduce((acc, emp) => {
        acc[emp.department] = (acc[emp.department] || 0) + 1;
        return acc;
    }, {});

    return (
        <div>
            <Topbar
                title="Dashboard"
                description={`Welcome back — ${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`}
                badge="Admin"
            />
            <div className="page-content">
                <div className="stat-grid">
                    <StatCard
                        icon="👥"
                        label="Total Employees"
                        value={summary.total_employees}
                        colorClass="indigo"
                        sub={`${Object.keys(deptMap).length} department${Object.keys(deptMap).length !== 1 ? 's' : ''}`}
                    />
                    <StatCard
                        icon="✅"
                        label="Present / Late"
                        value={att.present + att.late + att.early_exit}
                        colorClass="green"
                        sub={totalMarked > 0 ? `${Math.round(((att.present + att.late + att.early_exit) / totalMarked) * 100)}% attendance rate` : 'No attendance marked'}
                    />
                    <StatCard
                        icon="❌"
                        label="Absent Today"
                        value={att.absent}
                        colorClass="red"
                        sub={`${today}`}
                    />
                    <StatCard
                        icon="📋"
                        label="Pending"
                        value={att.unmarked}
                        colorClass="amber"
                        sub={`${totalMarked} marked today`}
                    />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) minmax(300px, 1fr) minmax(300px, 1fr)', gap: '20px', flexWrap: 'wrap' }}>

                    {/* Attendance Breakdown */}
                    <div className="card">
                        <div className="card-header">
                            <div>
                                <p className="card-title">Attendance Details</p>
                                <p className="card-subtitle">Granular status for today</p>
                            </div>
                        </div>
                        <div className="card-body">
                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                                <span style={{ fontWeight: 500, color: 'var(--success)' }}>On Time (Present)</span>
                                <span className="badge badge-present">{att.present}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                                <span style={{ fontWeight: 500, color: 'var(--warning)' }}>Late</span>
                                <span className="badge badge-late">{att.late}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                                <span style={{ fontWeight: 500, color: 'var(--warning)' }}>Early Exit</span>
                                <span className="badge badge-late">{att.early_exit}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                                <span style={{ fontWeight: 500, color: 'var(--primary)' }}>Incomplete (In, not Out)</span>
                                <span className="badge badge-incomplete">{att.incomplete}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0' }}>
                                <span style={{ fontWeight: 500, color: 'var(--danger)' }}>Absent</span>
                                <span className="badge badge-absent">{att.absent}</span>
                            </div>
                        </div>
                    </div>

                    {/* Department Breakdown */}
                    <div className="card">
                        <div className="card-header">
                            <div>
                                <p className="card-title">Department Overview</p>
                                <p className="card-subtitle">Employee distribution</p>
                            </div>
                        </div>
                        {employees.length === 0 ? (
                            <div className="empty-state" style={{ padding: '32px' }}>
                                <div className="empty-icon">🏢</div>
                                <p className="empty-title">No employees yet</p>
                                <p className="empty-desc">Add employees to see department stats</p>
                            </div>
                        ) : (
                            <div className="card-body">
                                {Object.entries(deptMap).map(([dept, count]) => (
                                    <div key={dept} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <span style={{ fontSize: '16px' }}>🏷️</span>
                                            <span style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)' }}>{dept}</span>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <div style={{ height: '6px', width: `${(count / employees.length) * 100}px`, background: 'var(--primary)', borderRadius: '3px', minWidth: '20px', transition: 'width 0.5s ease' }} />
                                            <span className="badge badge-dept">{count}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Today's Attendance Log */}
                    <div className="card">
                        <div className="card-header">
                            <div>
                                <p className="card-title">Today's Log</p>
                                <p className="card-subtitle">Recent punches</p>
                            </div>
                        </div>
                        {recentAttendance.length === 0 ? (
                            <div className="empty-state" style={{ padding: '32px' }}>
                                <div className="empty-icon">📅</div>
                                <p className="empty-title">No attendance marked</p>
                                <p className="empty-desc">Mark attendance from the Attendance page</p>
                            </div>
                        ) : (
                            <div className="table-wrap">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Employee</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {recentAttendance.slice(0, 6).map((a) => (
                                            <tr key={a.id}>
                                                <td><span className="emp-id-tag">{a.employee_id}</span></td>
                                                <td>
                                                    <span className={`badge ${a.status.includes('Absent') ? 'badge-absent' : a.status.includes('Incomplete') ? 'badge-incomplete' : a.status.includes('Late') ? 'badge-late' : 'badge-present'}`}>
                                                        {a.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {recentAttendance.length > 6 && (
                                    <p style={{ padding: '12px 16px', fontSize: '13px', color: 'var(--text-muted)', borderTop: '1px solid var(--border)', textAlign: 'center' }}>
                                        +{recentAttendance.length - 6} more records
                                    </p>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
