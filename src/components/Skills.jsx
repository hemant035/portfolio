export function Skills({ data }) {
  return (
    <section className="skills section" id="skills">
      <span className="section__subtitle">{data.subtitle}</span>
      <h2 className="section__title">{data.title}</h2>

      <div className="skills__container container grid">
        {data.groups.map((group) => (
          <div className="skills__content reveal" key={group.title}>
            <h3 className="skills__title">{group.title}</h3>

            <div className="skills__box">
              {group.columns.map((column, colIdx) => (
                <div className="skills__group" key={colIdx}>
                  {column.map((skill) => (
                    <div className="skills__data" key={skill.name}>
                      <i className="bx bxs-badge-check" aria-hidden="true" />
                      <div>
                        <h4 className="skills__name">{skill.name}</h4>
                        <span className="skills__level">{skill.level}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
