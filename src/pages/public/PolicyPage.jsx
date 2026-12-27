import { formatDate } from '../../utils/dates'

/** The layout of the privacy policy and the terms. Each section is a title and its paragraphs. */
export default function PolicyPage({ title, intro, updated, sections }) {
  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
      <title>{`${title} | RentNest`}</title>
      <h1 className="text-4xl">{title}</h1>
      <p className="mt-3 text-muted">Last updated {formatDate(updated)}</p>
      <p className="mt-6 text-lg">{intro}</p>
      {sections.map(([heading, ...paragraphs]) => (
        <section key={heading} className="mt-9">
          <h2 className="text-2xl">{heading}</h2>
          {paragraphs.map((text) => <p key={text} className="mt-3">{text}</p>)}
        </section>
      ))}
    </article>
  )
}
