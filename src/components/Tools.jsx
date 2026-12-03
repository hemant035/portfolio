export function Tools({ data }) {
  return (
    <section className="tools section" id="tools">
      <span className="section__subtitle">{data.subtitle}</span>
      <h2 className="section__title">{data.title}</h2>

      <div className="tools__container container grid">
        {data.items.map((tool) => (
          <div className="tools__card reveal" key={tool.name}>
            <div
              className="tools__badge"
              style={{
                '--tool-bg': tool.bg,
                '--tool-fg': tool.fg,
                '--tool-border': tool.border,
              }}
              aria-hidden="true"
            >
              {tool.badge}
            </div>
            <h3 className="tools__name">{tool.name}</h3>
            <span className="tools__category">{tool.category}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
