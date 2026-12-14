export interface CardProps {
  children: React.ReactNode
}

export function Card({ children }: CardProps) {
  return <section>{children}</section>
}
