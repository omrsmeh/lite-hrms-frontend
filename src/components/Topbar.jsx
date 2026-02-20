export default function Topbar({ title, description, badge }) {
    return (
        <header className="topbar">
            <div>
                <h1 className="topbar-title">{title}</h1>
                {description && <p className="topbar-breadcrumb">{description}</p>}
            </div>
            {badge && (
                <div className="topbar-badge">
                    <span className="badge-dot" />
                    {badge}
                </div>
            )}
        </header>
    );
}
