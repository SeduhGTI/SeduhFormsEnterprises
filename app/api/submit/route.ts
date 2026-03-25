import { NextRequest, NextResponse } from 'next/server'

const GOOGLE_SCRIPT_URL = process.env.GOOGLE_SCRIPT_URL
const GOOGLE_SCRIPT_TOKEN = process.env.GOOGLE_SCRIPT_TOKEN

export async function POST(request: NextRequest) {
  try {
    if (!GOOGLE_SCRIPT_URL || !GOOGLE_SCRIPT_TOKEN) {
      return NextResponse.json(
        {
          ok: false,
          message: 'Variáveis de ambiente não configuradas.',
        },
        { status: 500 }
      )
    }

    const body = await request.json()

    const payload = {
      token: GOOGLE_SCRIPT_TOKEN,
      nome_empreendimento: body.nome ?? '',
      endereco_comercial: body.endereco ?? '',
      tipo_atividade: body.atividade ?? '',
      desde_quando: body.data_inicio ?? '',
      registro: body.registro ?? '',
      quantidade_pessoas: body.pessoas ?? '',
      territorio:
        body.territorio === 'outros'
          ? body.territorio_outros ?? ''
          : body.territorio ?? '',
      endereco_empreendimento: body.endereco_empreendimento ?? '',
      nome_empreendedor: body.nome_empreendedor ?? '',
      raca_cor: body.raca_cor ?? '',
      telefone: body.telefone ?? '',
      contato_opcao: body.nao_possuo_contato ? 'NAO_POSSUI' : 'POSSUI',
      redes_sociais: body.nao_possuo_redes ? 'NAO_POSSUI' : body.redes_sociais ?? '',
      observacao_contato: body.observacao_contato ?? '',
      necessidades: body.necessidades ?? [],
      observacoes: body.observacoes ?? '',
      horarios: body.horarios ?? [],
    }

    const response = await fetch(GOOGLE_SCRIPT_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      redirect: 'follow',
      cache: 'no-store',
    })

    const text = await response.text()

    let parsedJson: Record<string, unknown> = {}

    try {
      parsedJson = text ? JSON.parse(text) : {}
    } catch {
      parsedJson = {}
    }

    if (!response.ok) {
      return NextResponse.json(
        {
          ok: false,
          message: `Erro ao enviar para a planilha. HTTP ${response.status} | Resposta: ${text}`,
        },
        { status: response.status }
      )
    }

    return NextResponse.json({
      ok: true,
      duplicate: Boolean(parsedJson.duplicate),
      googleResponse: parsedJson,
    })
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        message: error instanceof Error ? error.message : 'Erro inesperado no servidor.',
      },
      { status: 500 }
    )
  }
}