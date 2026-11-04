const HIGHLIGHTS = [
  {
    index: '01',
    title: 'Creative Designs',
    text: 'Beautifully planned spaces that reflect the spirit of every celebration.',
  },
  {
    index: '02',
    title: 'Attention to Detail',
    text: 'Thoughtful arrangements with a focus on quality and presentation.',
  },
  {
    index: '03',
    title: 'Memorable Celebrations',
    text: "Creating beautiful environments for life's special occasions.",
  },
]

export default function AboutHighlights() {
  return (
    <ul className="about__highlights" role="list">
      {HIGHLIGHTS.map((item) => (
        <li key={item.index} className="about__highlight">
          <span className="about__highlight-index" aria-hidden="true">
            {item.index}
          </span>
          <h3 className="about__highlight-title">{item.title}</h3>
          <p className="about__highlight-text">{item.text}</p>
        </li>
      ))}
    </ul>
  )
}
