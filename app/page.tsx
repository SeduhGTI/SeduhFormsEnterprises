'use client'

import { useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import bannerEmpreendedores from './Banner PR Empresa.webp'

type FormDataType = {
  nome: string
  endereco: string
  atividade: string
  data_inicio: string
  registro: string
  redes_sociais: string
  nao_possuo_redes: boolean
  pessoas: string
  nao_possuo_funcionarios: boolean
  territorio: string
  territorio_outros: string
  endereco_empreendimento: string
  nome_empreendedor: string
  raca_cor: string
  telefone: string
  nao_possuo_contato: boolean
  observacao_contato: string
  horarios: string[]
  necessidades: string[]
  observacoes: string
}

type SubmitResult = {
  ok?: boolean
  duplicate?: boolean
  message?: string
}

const initialData: FormDataType = {
  nome: '',
  endereco: '',
  atividade: '',
  data_inicio: '',
  registro: '',
  redes_sociais: '',
  nao_possuo_redes: false,
  pessoas: '',
  nao_possuo_funcionarios: false,
  territorio: '',
  territorio_outros: '',
  endereco_empreendimento: '',
  nome_empreendedor: '',
  raca_cor: '',
  telefone: '',
  nao_possuo_contato: false,
  observacao_contato: '',
  horarios: [],
  necessidades: [],
  observacoes: '',
}

const labels = [
  'Identificação e Dados Gerais',
  'Localização e Território',
  'Contato',
  'Disponibilidade e Necessidades',
]

export default function Page() {
  const [step, setStep] = useState(0)
  const [formData, setFormData] = useState<FormDataType>(initialData)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [groupErrors, setGroupErrors] = useState<Record<string, string>>({})
  const [submitMessage, setSubmitMessage] = useState('')
  const [submitType, setSubmitType] = useState<'sucesso' | 'erro' | ''>('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const currentYear = useMemo(() => String(new Date().getFullYear()), [])

  useEffect(() => {
    if (!submitMessage) return

    const timer = setTimeout(() => {
      setSubmitMessage('')
      setSubmitType('')
    }, 4000)

    return () => clearTimeout(timer)
  }, [submitMessage])

  function clearFieldError(field: string) {
    setErrors((prev) => {
      const next = { ...prev }
      delete next[field]
      return next
    })
  }

  function clearGroupError(field: string) {
    setGroupErrors((prev) => {
      const next = { ...prev }
      delete next[field]
      return next
    })
  }

  function setField<K extends keyof FormDataType>(field: K, value: FormDataType[K]) {
    setFormData((prev) => ({ ...prev, [field]: value }))
    clearFieldError(String(field))
    clearGroupError(String(field))
  }

  function toggleArrayField(field: 'horarios' | 'necessidades', value: string, checked: boolean) {
    setFormData((prev) => {
      const current = prev[field]
      const nextValues = checked
        ? current.includes(value)
          ? current
          : [...current, value]
        : current.filter((item) => item !== value)

      return {
        ...prev,
        [field]: nextValues,
      }
    })

    clearGroupError(field)
  }

  function applyPhoneMask(value: string) {
    let onlyNumbers = value.replace(/\D/g, '').slice(0, 11)

    if (onlyNumbers.length <= 10) {
      onlyNumbers = onlyNumbers.replace(/^(\d{2})(\d)/, '($1) $2')
      onlyNumbers = onlyNumbers.replace(/(\d{4})(\d)/, '$1-$2')
    } else {
      onlyNumbers = onlyNumbers.replace(/^(\d{2})(\d)/, '($1) $2')
      onlyNumbers = onlyNumbers.replace(/(\d{5})(\d)/, '$1-$2')
    }

    return onlyNumbers
  }

  function validateCurrentStep() {
    const nextErrors: Record<string, string> = {}
    const nextGroupErrors: Record<string, string> = {}

    if (step === 0) {
      if (!formData.nome.trim()) nextErrors.nome = 'Campo obrigatório.'
      if (!formData.endereco.trim()) nextErrors.endereco = 'Campo obrigatório.'
      if (!formData.atividade.trim()) nextErrors.atividade = 'Campo obrigatório.'

      if (!formData.data_inicio.trim()) {
        nextErrors.data_inicio = 'Campo obrigatório.'
      } else if (!/^\d{4}$/.test(formData.data_inicio)) {
        nextErrors.data_inicio = 'Informe um ano válido com 4 dígitos.'
      }

      if (!formData.registro) nextGroupErrors.registro = 'Selecione uma opção.'

      if (!formData.nao_possuo_redes && !formData.redes_sociais.trim()) {
        nextErrors.redes_sociais = 'Informe as redes sociais ou marque que não possui.'
      }

      if (!formData.nao_possuo_funcionarios && !formData.pessoas.trim()) {
        nextErrors.pessoas = 'Informe a quantidade de pessoas ou marque que não possui.'
      }
    }

    if (step === 1) {
      if (!formData.territorio) nextErrors.territorio = 'Campo obrigatório.'
      if (formData.territorio === 'outros' && !formData.territorio_outros.trim()) {
        nextErrors.territorio_outros = 'Informe o território.'
      }
      if (!formData.endereco_empreendimento.trim()) {
        nextErrors.endereco_empreendimento = 'Campo obrigatório.'
      }
      if (!formData.nome_empreendedor.trim()) {
        nextErrors.nome_empreendedor = 'Campo obrigatório.'
      }
      if (!formData.raca_cor) nextErrors.raca_cor = 'Campo obrigatório.'
    }

    if (step === 2) {
      if (!formData.nao_possuo_contato && !formData.telefone.trim()) {
        nextErrors.telefone = 'Informe o telefone ou marque que não possui.'
      }
    }

    if (step === 3) {
      if (formData.necessidades.length === 0) {
        nextGroupErrors.necessidades = 'Selecione pelo menos uma opção.'
      }
      if (formData.horarios.length === 0) {
        nextGroupErrors.horarios = 'Selecione pelo menos uma opção.'
      }
    }

    setErrors(nextErrors)
    setGroupErrors(nextGroupErrors)

    return Object.keys(nextErrors).length === 0 && Object.keys(nextGroupErrors).length === 0
  }

  function nextStep() {
    if (!validateCurrentStep()) return
    setStep((prev) => Math.min(prev + 1, labels.length - 1))
  }

  function prevStep() {
    setStep((prev) => Math.max(prev - 1, 0))
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (!validateCurrentStep()) return

    setIsSubmitting(true)
    setSubmitMessage('')
    setSubmitType('')

    try {
      const response = await fetch('/api/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      const result: SubmitResult = await response.json()

      if (!response.ok || !result.ok) {
        throw new Error(result.message || 'Erro ao enviar formulário.')
      }

      if (result.duplicate) {
        setSubmitMessage('Enviado com sucesso, mas marcado como possível duplicado.')
      } else {
        setSubmitMessage('Formulário enviado com sucesso!')
      }

      setSubmitType('sucesso')
      setFormData(initialData)
      setStep(0)
      setErrors({})
      setGroupErrors({})
    } catch (error) {
      setSubmitMessage(
        error instanceof Error ? error.message : 'Erro inesperado ao enviar formulário.'
      )
      setSubmitType('erro')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="form-wrapper">
      <Image
        className="form-banner"
        src={bannerEmpreendedores}
        alt="Cadastro dos empreendedores periféricos"
        priority
      />

      <div className="form-box">
        {submitMessage ? (
          <div className={`form-alert ${submitType === 'erro' ? 'form-alert-error' : 'form-alert-success'}`}>
            {submitMessage}
          </div>
        ) : null}

        <div className="form-header">
          <Image
            className="form-logo"
            src="/logo-pernambuco.png"
            alt="Logo Pernambuco"
            width={220}
            height={90}
            priority
          />

          <div className="form-header-text">
            <h1>Formulário de Mapeamento de Empreendimentos</h1>
            <p>
              Por favor, preencha os dados do seu empreendimento para formalizar o cadastro em nossa
              plataforma.
            </p>
          </div>
        </div>

        <div className="step-topbar">
          <div className="step-topbar-left">{labels[step]}</div>

          <div className="progress-area">
            <div className="progress">
              {labels.map((_, index) => (
                <div key={index} className={index === step ? 'active' : ''}>
                  {index + 1}
                </div>
              ))}
            </div>

            <div className="step-counter">
              Passo {step + 1} de {labels.length}
            </div>
          </div>
        </div>

        <form id="multiStepForm" onSubmit={handleSubmit} noValidate>
          <div className="steps-wrapper">
            {step === 0 && (
              <div className="step active">
                <div className="step-title">1. Identificação e Dados Gerais</div>

                <div className="form-field">
                  <label>Nome do negócio</label>
                  <input
                    type="text"
                    value={formData.nome}
                    onChange={(e) => setField('nome', e.target.value)}
                    placeholder="Nome do negócio"
                  />
                  {errors.nome ? <div className="field-error force-show">{errors.nome}</div> : null}
                </div>

                <div className="form-field">
                  <label>Endereço comercial</label>
                  <input
                    type="text"
                    value={formData.endereco}
                    onChange={(e) => setField('endereco', e.target.value)}
                    placeholder="Endereço comercial"
                  />
                  {errors.endereco ? <div className="field-error force-show">{errors.endereco}</div> : null}
                </div>

                <div className="form-field">
                  <label>Tipo de atividade ou serviço</label>
                  <input
                    type="text"
                    value={formData.atividade}
                    onChange={(e) => setField('atividade', e.target.value)}
                    placeholder="Tipo de atividade ou serviço"
                  />
                  {errors.atividade ? <div className="field-error force-show">{errors.atividade}</div> : null}
                </div>

                <div className="form-field">
                  <label>Desde quando o negócio existe?</label>
                  <input
                    type="number"
                    inputMode="numeric"
                    min="1900"
                    max={currentYear}
                    value={formData.data_inicio}
                    onChange={(e) => setField('data_inicio', e.target.value.slice(0, 4))}
                    placeholder="Ex: 2020"
                  />
                  {errors.data_inicio ? (
                    <div className="field-error force-show">{errors.data_inicio}</div>
                  ) : null}
                </div>

                <div className="group-label">Seu negócio tem registro?</div>
                <div className={`option-box radio-required-group ${groupErrors.registro ? 'is-invalid' : ''}`}>
                  <div className="checkbox-group">
                    {['MEI', 'ME', 'CPF', 'OUTROS', 'NAO'].map((item) => (
                      <label key={item}>
                        <input
                          type="radio"
                          name="registro"
                          value={item}
                          checked={formData.registro === item}
                          onChange={(e) => {
                            setField('registro', e.target.value)
                            clearGroupError('registro')
                          }}
                        />
                        {item === 'NAO' ? 'Não' : item}
                      </label>
                    ))}
                  </div>
                  {groupErrors.registro ? (
                    <div className="field-error force-show">{groupErrors.registro}</div>
                  ) : null}
                </div>

                <div className="form-field">
                  <label>Redes sociais do negócio</label>
                  <input
                    type="text"
                    value={formData.redes_sociais}
                    onChange={(e) => setField('redes_sociais', e.target.value)}
                    placeholder="Instagram / Facebook / WhatsApp"
                    disabled={formData.nao_possuo_redes}
                  />
                  {errors.redes_sociais ? (
                    <div className="field-error force-show">{errors.redes_sociais}</div>
                  ) : null}

                  <label className="inline-option">
                    <input
                      type="checkbox"
                      checked={formData.nao_possuo_redes}
                      onChange={(e) => {
                        const checked = e.target.checked
                        setField('nao_possuo_redes', checked)
                        if (checked) setField('redes_sociais', '')
                      }}
                    />
                    Não possuo redes sociais
                  </label>
                </div>

                <div className="form-field">
                  <label>Tem pessoas trabalhando no seu negócio? Se sim, quantas?</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.pessoas}
                    onChange={(e) => setField('pessoas', e.target.value)}
                    placeholder="Digite a quantidade"
                    disabled={formData.nao_possuo_funcionarios}
                  />
                  {errors.pessoas ? <div className="field-error force-show">{errors.pessoas}</div> : null}

                  <label className="inline-option">
                    <input
                      type="checkbox"
                      checked={formData.nao_possuo_funcionarios}
                      onChange={(e) => {
                        const checked = e.target.checked
                        setField('nao_possuo_funcionarios', checked)
                        if (checked) setField('pessoas', '')
                      }}
                    />
                    Não
                  </label>
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="step active">
                <div className="step-title">2. Localização e Território</div>

                <div className="form-field">
                  <label>Território do negócio</label>
                  <select
                    value={formData.territorio}
                    onChange={(e) => {
                      setField('territorio', e.target.value)
                      if (e.target.value !== 'outros') setField('territorio_outros', '')
                    }}
                  >
                    <option value="">Selecione</option>
                    <option value="Roda">Roda</option>
                    <option value="Peixinhos">Peixinhos</option>
                    <option value="Caranguejo Tabaiares">Caranguejo Tabaiares</option>
                    <option value="Bode">Bode</option>
                    <option value="Jardim Monte Verde">Jardim Monte Verde</option>
                    <option value="outros">Outros</option>
                  </select>
                  {errors.territorio ? (
                    <div className="field-error force-show">{errors.territorio}</div>
                  ) : null}
                </div>

                {formData.territorio === 'outros' && (
                  <div className="form-field">
                    <label>Qual território?</label>
                    <input
                      type="text"
                      value={formData.territorio_outros}
                      onChange={(e) => setField('territorio_outros', e.target.value)}
                      placeholder="Informe o território"
                    />
                    {errors.territorio_outros ? (
                      <div className="field-error force-show">{errors.territorio_outros}</div>
                    ) : null}
                  </div>
                )}

                <div className="form-field">
                  <label>Endereço do negócio</label>
                  <input
                    type="text"
                    value={formData.endereco_empreendimento}
                    onChange={(e) => setField('endereco_empreendimento', e.target.value)}
                    placeholder="Endereço do negócio"
                  />
                  {errors.endereco_empreendimento ? (
                    <div className="field-error force-show">{errors.endereco_empreendimento}</div>
                  ) : null}
                </div>

                <div className="form-field">
                  <label>Nome do empreendedor(a)</label>
                  <input
                    type="text"
                    value={formData.nome_empreendedor}
                    onChange={(e) => setField('nome_empreendedor', e.target.value)}
                    placeholder="Nome do empreendedor(a)"
                  />
                  {errors.nome_empreendedor ? (
                    <div className="field-error force-show">{errors.nome_empreendedor}</div>
                  ) : null}
                </div>

                <div className="form-field">
                  <label>Qual sua raça/cor?</label>
                  <select
                    value={formData.raca_cor}
                    onChange={(e) => setField('raca_cor', e.target.value)}
                  >
                    <option value="">Selecione</option>
                    <option value="preta">Preta</option>
                    <option value="parda">Parda</option>
                    <option value="branca">Branca</option>
                    <option value="amarela">Amarela</option>
                    <option value="indigena">Indígena</option>
                  </select>
                  {errors.raca_cor ? (
                    <div className="field-error force-show">{errors.raca_cor}</div>
                  ) : null}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="step active">
                <div className="step-title">3. Contato</div>

                <div className="form-field">
                  <label>Telefone próprio ou de alguém próximo</label>
                  <input
                    type="text"
                    value={formData.telefone}
                    onChange={(e) => setField('telefone', applyPhoneMask(e.target.value))}
                    placeholder="(DDD) 99999-9999"
                    disabled={formData.nao_possuo_contato}
                  />
                  {errors.telefone ? (
                    <div className="field-error force-show">{errors.telefone}</div>
                  ) : null}

                  <label className="inline-option">
                    <input
                      type="checkbox"
                      checked={formData.nao_possuo_contato}
                      onChange={(e) => {
                        const checked = e.target.checked
                        setField('nao_possuo_contato', checked)
                        if (checked) setField('telefone', '')
                      }}
                    />
                    Não possuo contato
                  </label>
                </div>

                <div className="form-field">
                  <label>Observação sobre contato</label>
                  <input
                    type="text"
                    value={formData.observacao_contato}
                    onChange={(e) => setField('observacao_contato', e.target.value)}
                    placeholder="Caso não possua telefone, explique aqui"
                  />
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="step active">
                <div className="step-title">4. Disponibilidade e Necessidades</div>

                <div className="group-label">Necessidades e desafios do empreendedor</div>

                <div className={`option-box checkbox-required-group ${groupErrors.necessidades ? 'is-invalid' : ''}`}>
                  <div className="checkbox-group">
                    {[
                      ['formalizacao', 'Formalização (abrir MEI)'],
                      ['credito', 'Acesso a crédito'],
                      ['capacitacao', 'Capacitação / cursos'],
                      ['marketing', 'Marketing e divulgação'],
                      ['financeiro', 'Organização financeira'],
                      ['regularizacao', 'Regularização (alvará, licenças, nota fiscal)'],
                      ['parcerias', 'Parcerias'],
                      ['outros', 'Outros'],
                    ].map(([value, label]) => (
                      <label key={value}>
                        <input
                          type="checkbox"
                          checked={formData.necessidades.includes(value)}
                          onChange={(e) => toggleArrayField('necessidades', value, e.target.checked)}
                        />
                        {label}
                      </label>
                    ))}
                  </div>

                  {groupErrors.necessidades ? (
                    <div className="field-error force-show">{groupErrors.necessidades}</div>
                  ) : null}
                </div>

                <div className="group-label">
                  Quais os horários disponíveis para participar de eventos, formações e encontros?
                </div>

                <div className={`option-box checkbox-required-group ${groupErrors.horarios ? 'is-invalid' : ''}`}>
                  <div className="checkbox-group">
                    {[
                      ['MANHA', 'Manhã'],
                      ['TARDE', 'Tarde'],
                      ['NOITE', 'Noite'],
                    ].map(([value, label]) => (
                      <label key={value}>
                        <input
                          type="checkbox"
                          checked={formData.horarios.includes(value)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setFormData((prev) => ({
                                ...prev,
                                horarios: [...prev.horarios.filter((item) => item !== 'NAO_INTERESSE'), value],
                              }))
                              clearGroupError('horarios')
                            } else {
                              toggleArrayField('horarios', value, false)
                            }
                          }}
                        />
                        {label}
                      </label>
                    ))}

                    <label>
                      <input
                        type="checkbox"
                        checked={formData.horarios.includes('NAO_INTERESSE')}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setFormData((prev) => ({
                              ...prev,
                              horarios: ['NAO_INTERESSE'],
                            }))
                            clearGroupError('horarios')
                          } else {
                            toggleArrayField('horarios', 'NAO_INTERESSE', false)
                          }
                        }}
                      />
                      Não tenho interesse em participar de eventos, formação e encontros
                    </label>
                  </div>

                  {groupErrors.horarios ? (
                    <div className="field-error force-show">{groupErrors.horarios}</div>
                  ) : null}
                </div>

                <div className="form-field">
                  <label>Sugestões / Observações</label>
                  <textarea
                    rows={5}
                    value={formData.observacoes}
                    onChange={(e) => setField('observacoes', e.target.value)}
                    placeholder="Digite aqui suas sugestões ou observações"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-prev"
              onClick={prevStep}
              style={{ visibility: step === 0 ? 'hidden' : 'visible' }}
            >
              ← Voltar
            </button>

            <div className="form-actions-right">
              {step < labels.length - 1 ? (
                <button type="button" className="btn btn-next" onClick={nextStep}>
                  Próximo →
                </button>
              ) : (
                <button type="submit" className="btn btn-submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Enviando...' : 'Enviar'}
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
