interface PageHeadingProps {
  title: string
  description: string
}

export function PageHeading({ description, title }: PageHeadingProps) {
  return (
    <header className="page-heading">
      <p className="page-heading__eyebrow">BLACKPEARL</p>
      <h1 className="page-heading__title">{title}</h1>
      <p className="page-heading__description">{description}</p>
    </header>
  )
}
