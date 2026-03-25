import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Cadastro de Empreendimentos',
  description: 'Formulário de Mapeamento de Empreendimentos',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  )
}