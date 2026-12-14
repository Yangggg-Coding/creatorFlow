export interface ButtonProps {
  children: React.ReactNode
  type?: 'button' | 'submit' | 'reset'
}

export function Button({ children, type = 'button' }: ButtonProps) {
  return <button type={type}>{children}</button>
}
