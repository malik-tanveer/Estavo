export default function Buildings({ buildings }) {
  return (
    <section className="registered-list">
      <h2>Registered Buildings ({buildings.length})</h2>
      <div className="registered-cards">
        {buildings.map((b) => (
          <article key={b.id} className="registered-item">
            <h3>{b.name}</h3>
            <p className="registered-item__sub">
              {b.propertyName || b.city || ""} · Floors: {Array.isArray(b.floors) ? b.floors.join(", ") : b.totalFloors || 0}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
