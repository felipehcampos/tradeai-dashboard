// 11/12/2026 — Quadro "Como a carteira andou × Ibovespa" da aba Portfólio (protótipo aprovado pelo Felipe).
// Recolhido; só busca os dados quando é aberto. Só mostra — a conta é do backend (/portfolio/evolucao).
import { useState } from "react"
import { ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, Legend } from "recharts"
import api from "../services/api"

const VERDE = "#22D3A0", VERMELHO = "#FB6474", CIANO = "#38BDF8"
const cor = v => (v == null ? "var(--fi-texto-3)" : v >= 0 ? VERDE : VERMELHO)
const num = (v, casas = 2) => (Number(v) || 0).toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas })
const sinal = v => (v > 0 ? "+" : v < 0 ? "−" : "")
const pct = v => (v == null ? "—" : `${sinal(v)}${num(Math.abs(v))}%`)
const reais = v => (v == null ? "—" : `R$ ${sinal(v)}${num(Math.abs(v))}`)
const pts = v => (v == null ? "—" : `${sinal(v)}${num(Math.abs(v))}`)
const dataBR = iso => (iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}` : "")
const DIAS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"]
const diaSemana = iso => DIAS[new Date(`${iso}T12:00:00`).getDay()]
const hojeSP = () => new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" })

const PERIODOS = [
  { k: "hoje", rotulo: "Hoje" },
  { k: "sem", rotulo: "5 dias" },
  { k: "mes", rotulo: "1 mês" },
  { k: "compra", rotulo: "Desde a compra" },
]

const caixa = { background: "var(--fi-painel-solido)", border: "1px solid var(--fi-borda)", borderRadius: "14px" }
const rotuloCard = { fontSize: "11px", color: "var(--fi-texto-3)", textTransform: "uppercase", letterSpacing: "1.2px" }
const th = { padding: "8px 12px", borderBottom: "1px solid var(--fi-borda)", color: "var(--fi-texto-3)", fontWeight: 600, fontSize: "11px", textTransform: "uppercase", letterSpacing: "1px", textAlign: "right" }
const td = { padding: "8px 12px", borderBottom: "1px solid var(--fi-borda)", textAlign: "right", fontSize: "13px" }

export default function CarteiraIbov() {
  const [aberto, setAberto] = useState(false)
  const [dados, setDados] = useState(null)
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState(null)
  const [sel, setSel] = useState("hoje")
  const [todos, setTodos] = useState(false)

  const carregar = async (forcar = false) => {
    setCarregando(true); setErro(null)
    try {
      const r = await api.get(`/portfolio/evolucao${forcar ? "?forcar=true" : ""}`)
      if (r.data?.sucesso) setDados(r.data.dados)
      else setErro(r.data?.erro || r.data?.dados?.motivo || "Sem dados para calcular.")
    } catch (e) {
      setErro("Não consegui falar com o servidor.")
    }
    setCarregando(false)
  }

  const alternar = () => {
    const abrir = !aberto
    setAberto(abrir)
    if (abrir && !dados && !carregando) carregar()
  }

  const p = dados?.periodos?.[sel]
  const pregaoAntigo = dados && dados.data !== hojeSP()
  const descr = {
    hoje: pregaoAntigo ? `último pregão (${dataBR(dados?.data)})` : "hoje × ontem",
    sem: "5 pregões", mes: "21 pregões", compra: "desde cada compra",
  }[sel]
  const antes = sel === "compra" ? "pagos" : `em ${dataBR(p?.inicio)}`
  const frase = p?.dif_pts == null ? "" : p.dif_pts >= 0
    ? (p.pct < 0 ? "A carteira caiu menos que o Ibovespa" : "A carteira foi melhor que o Ibovespa")
    : (p.pct < 0 ? "A carteira caiu mais que o Ibovespa" : "A carteira foi pior que o Ibovespa")
  const ativos = [...(dados?.ativos || [])].sort((a, b) => (b[sel] ?? -999) - (a[sel] ?? -999))
  // 11/12 (correção): o gráfico segue o botão e usa a MESMA conta do card (o último ponto = o card).
  // "Hoje" = barras dos últimos pregões (a última barra = o card).
  const curva = sel === "hoje" ? null : (dados?.curvas?.[sel] || [])
  const ultimoGraf = curva?.[curva.length - 1]
  const barras = [...(dados?.diario || [])].reverse().map(x => ({ dia: dataBR(x.data), carteira: x.pct, ibov: x.ibov_pct }))
  const tituloGraf = sel === "hoje" ? `Dia a dia · últimos ${barras.length} pregões (%)`
    : sel === "compra" ? "Desde a primeira compra · % sobre o que você pagou"
    : `${PERIODOS.find(o => o.k === sel)?.rotulo} · % desde ${dataBR(curva?.[0]?.data)}`

  return (
    <section className="fi-painel" style={{ padding: "0", marginBottom: "18px", ...(aberto ? { borderColor: "rgba(56,189,248,0.45)", boxShadow: "0 0 26px rgba(56,189,248,0.12)" } : {}) }}>
      <button type="button" onClick={alternar} aria-expanded={aberto}
        style={{ width: "100%", minHeight: "52px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", padding: "14px 18px", background: "transparent", border: "none", color: "var(--fi-texto)", cursor: "pointer", textAlign: "left" }}>
        <span>
          <span className="fi-titulo" style={{ fontSize: "16px", fontWeight: 600 }}>Como a carteira andou × Ibovespa</span>
          <span style={{ display: "block", fontSize: "12px", color: "var(--fi-texto-3)", marginTop: "2px" }}>
            {aberto ? "Ações que você tem hoje, com as quantidades de hoje. Compra nova não conta como alta." : "Clique para ver hoje, 5 dias, 1 mês e desde a compra"}
          </span>
        </span>
        <span aria-hidden="true" style={{ fontSize: "14px", color: CIANO, transform: aberto ? "rotate(180deg)" : "none", transition: "transform .2s" }}>▼</span>
      </button>

      {aberto && (
        <div style={{ padding: "0 18px 18px", display: "flex", flexDirection: "column", gap: "16px" }}>
          {carregando && !dados && <div style={{ fontSize: "13px", color: "var(--fi-texto-3)" }}>Buscando os preços…</div>}
          {erro && (
            <div style={{ fontSize: "13px", color: VERMELHO }}>
              {erro} <button type="button" onClick={() => carregar(true)} style={{ marginLeft: "8px", background: "transparent", border: "1px solid var(--fi-borda-forte)", color: "var(--fi-texto-2)", borderRadius: "8px", padding: "4px 10px", cursor: "pointer" }}>Tentar de novo</button>
            </div>
          )}

          {dados && p && (
            <>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  {PERIODOS.map(o => (
                    <button key={o.k} type="button" onClick={() => setSel(o.k)}
                      style={{ minHeight: "36px", padding: "0 16px", borderRadius: "999px", cursor: "pointer", fontWeight: 600, fontSize: "13px",
                        border: `1px solid ${sel === o.k ? CIANO : "var(--fi-borda-forte)"}`, background: sel === o.k ? CIANO : "transparent", color: sel === o.k ? "#04070D" : "var(--fi-texto-2)" }}>
                      {o.rotulo}
                    </button>
                  ))}
                </div>
                <span style={{ fontSize: "11px", color: "var(--fi-texto-4)", display: "flex", alignItems: "center", gap: "10px" }}>
                  calculado às {dados.gerado_em}
                  <button type="button" onClick={() => carregar(true)} disabled={carregando}
                    style={{ background: "transparent", border: "1px solid var(--fi-borda-forte)", color: "var(--fi-texto-2)", borderRadius: "8px", padding: "4px 10px", cursor: "pointer" }}>
                    {carregando ? "Atualizando…" : "Atualizar"}
                  </button>
                </span>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "14px" }}>
                <div style={{ ...caixa, padding: "16px 18px" }}>
                  <div style={rotuloCard}>Sua carteira · {descr}</div>
                  <div style={{ display: "flex", alignItems: "baseline", gap: "10px", marginTop: "6px", flexWrap: "wrap" }}>
                    <span className="fi-titulo" style={{ fontSize: "26px", fontWeight: 600, color: cor(p.reais) }}>{reais(p.reais)}</span>
                    <span style={{ fontSize: "15px", fontWeight: 600, color: cor(p.pct) }}>{pct(p.pct)}</span>
                  </div>
                  <div style={{ fontSize: "12px", color: "var(--fi-texto-3)", marginTop: "4px" }}>Valia R$ {num(p.valia)} {antes} · vale R$ {num(p.vale)}</div>
                </div>
                <div style={{ ...caixa, padding: "16px 18px" }}>
                  <div style={rotuloCard}>Ibovespa · {descr}</div>
                  <div style={{ marginTop: "6px" }}>
                    <span className="fi-titulo" style={{ fontSize: "26px", fontWeight: 600, color: cor(p.ibov_pct) }}>{pct(p.ibov_pct)}</span>
                  </div>
                  <div style={{ fontSize: "12px", color: "var(--fi-texto-3)", marginTop: "4px" }}>
                    {num(p.ibov_pts, 0)} pts{p.ibov_var_pts != null ? ` (${sinal(p.ibov_var_pts)}${num(Math.abs(p.ibov_var_pts), 0)})` : " · mesmos dias de cada compra, pesado pelo valor"}
                  </div>
                </div>
                <div style={{ ...caixa, padding: "16px 18px" }}>
                  <div style={rotuloCard}>Carteira − Ibovespa</div>
                  <div style={{ display: "flex", alignItems: "baseline", gap: "8px", marginTop: "6px" }}>
                    <span className="fi-titulo" style={{ fontSize: "26px", fontWeight: 600, color: cor(p.dif_pts) }}>{pts(p.dif_pts)}</span>
                    <span style={{ fontSize: "13px", color: "var(--fi-texto-3)" }}>pontos</span>
                  </div>
                  <div style={{ fontSize: "12px", color: cor(p.dif_pts), marginTop: "4px" }}>{frase}</div>
                </div>
              </div>

              <div style={{ ...caixa, padding: "14px 16px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "8px", fontSize: "12px", color: "var(--fi-texto-2)" }}>
                  <span style={{ fontWeight: 600 }}>{tituloGraf}</span>
                  {ultimoGraf && (
                    <span style={{ display: "flex", gap: "16px" }}>
                      <span><span style={{ display: "inline-block", width: "18px", height: "3px", background: CIANO, verticalAlign: "middle", marginRight: "6px" }} />Carteira {pct(ultimoGraf.carteira)}</span>
                      <span><span style={{ display: "inline-block", width: "18px", borderTop: "2px dashed #9DB0CB", verticalAlign: "middle", marginRight: "6px" }} />Ibovespa {pct(ultimoGraf.ibov)}</span>
                    </span>
                  )}
                </div>
                <div style={{ width: "100%", height: 230, marginTop: "8px" }}>
                  <ResponsiveContainer>
                    {sel === "hoje" ? (
                      <BarChart data={barras} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                        <CartesianGrid stroke="#16253D" vertical={false} />
                        <XAxis dataKey="dia" tick={{ fill: "#7E93B2", fontSize: 11 }} />
                        <YAxis tick={{ fill: "#7E93B2", fontSize: 11 }} tickFormatter={v => `${num(v, 1)}%`} />
                        <ReferenceLine y={0} stroke="#1E3352" />
                        <Tooltip contentStyle={{ background: "#0D1829", border: "1px solid #1E3352", borderRadius: 10, fontSize: 12 }}
                          formatter={(v, n) => [pct(v), n === "carteira" ? "Carteira" : "Ibovespa"]} />
                        <Legend formatter={n => (n === "carteira" ? "Carteira" : "Ibovespa")} wrapperStyle={{ fontSize: 12 }} />
                        <Bar dataKey="carteira" fill={CIANO} radius={[3, 3, 0, 0]} />
                        <Bar dataKey="ibov" fill="#5F7391" radius={[3, 3, 0, 0]} />
                      </BarChart>
                    ) : (
                      <LineChart data={(curva || []).map(g => ({ ...g, dia: dataBR(g.data) }))} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                        <CartesianGrid stroke="#16253D" vertical={false} />
                        <XAxis dataKey="dia" tick={{ fill: "#7E93B2", fontSize: 11 }} interval="preserveStartEnd" minTickGap={40} />
                        <YAxis tick={{ fill: "#7E93B2", fontSize: 11 }} domain={["auto", "auto"]} tickFormatter={v => `${num(v, 1)}%`} />
                        <ReferenceLine y={0} stroke="#1E3352" strokeDasharray="3 5" />
                        <Tooltip contentStyle={{ background: "#0D1829", border: "1px solid #1E3352", borderRadius: 10, fontSize: 12 }}
                          formatter={(v, n, item) => [n === "carteira" ? `${pct(v)} (${reais(item?.payload?.reais)})` : pct(v), n === "carteira" ? "Carteira" : "Ibovespa"]} />
                        <Line type="monotone" dataKey="ibov" stroke="#9DB0CB" strokeWidth={2} strokeDasharray="6 5" dot={false} />
                        <Line type="monotone" dataKey="carteira" stroke={CIANO} strokeWidth={2.5} dot={false} />
                      </LineChart>
                    )}
                  </ResponsiveContainer>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(420px, 1fr))", gap: "14px" }}>
                <div style={{ ...caixa, padding: "14px 6px 6px" }}>
                  <div style={{ fontSize: "12px", fontWeight: 600, color: "var(--fi-texto-2)", padding: "0 12px 6px" }}>Dia a dia (últimos {Math.min(7, dados.diario?.length || 0)} pregões)</div>
                  <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0 }}>
                      <thead><tr>
                        <th style={{ ...th, textAlign: "left" }}>Dia</th><th style={th}>Carteira R$</th><th style={th}>Carteira</th><th style={th}>Ibovespa</th><th style={th}>Diferença</th>
                      </tr></thead>
                      <tbody>
                        {(dados.diario || []).slice(0, 7).map(x => {
                          const dif = x.pct - x.ibov_pct
                          return (
                            <tr key={x.data}>
                              <td style={{ ...td, textAlign: "left", color: "var(--fi-texto-2)" }}>{diaSemana(x.data)} {dataBR(x.data)}</td>
                              <td style={{ ...td, color: cor(x.reais) }}>{pts(x.reais)}</td>
                              <td style={{ ...td, color: cor(x.pct) }}>{pct(x.pct)}</td>
                              <td style={{ ...td, color: cor(x.ibov_pct) }}>{pct(x.ibov_pct)}</td>
                              <td style={{ ...td, color: cor(dif) }}>{pts(dif)}</td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div style={{ ...caixa, padding: "14px 6px 6px" }}>
                  <div style={{ fontSize: "12px", fontWeight: 600, color: "var(--fi-texto-2)", padding: "0 12px 6px" }}>Por ativo (variação do preço)</div>
                  <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0 }}>
                      <thead><tr>
                        <th style={{ ...th, textAlign: "left" }}>Ativo</th>
                        {PERIODOS.map(o => <th key={o.k} style={{ ...th, color: sel === o.k ? CIANO : th.color }}>{o.rotulo}</th>)}
                      </tr></thead>
                      <tbody>
                        {(todos ? ativos : ativos.slice(0, 7)).map(a => (
                          <tr key={a.codigo}>
                            <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>{a.codigo}</td>
                            {PERIODOS.map(o => <td key={o.k} style={{ ...td, color: cor(a[o.k]) }}>{pct(a[o.k])}</td>)}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div style={{ fontSize: "12px", color: "var(--fi-texto-3)", padding: "8px 12px 6px" }}>
                    Do melhor para o pior em “{PERIODOS.find(o => o.k === sel)?.rotulo}”
                    {ativos.length > 7 && (
                      <> · <button type="button" onClick={() => setTodos(!todos)} style={{ background: "transparent", border: "none", color: CIANO, cursor: "pointer", padding: 0, fontSize: "12px" }}>
                        {todos ? "mostrar só 7" : `ver as ${ativos.length}`}
                      </button></>
                    )}
                  </div>
                </div>
              </div>

              {(dados.faltando?.length > 0 || dados.fora?.length > 0) && (
                <div style={{ fontSize: "12px", color: "#FBBF24" }}>
                  {dados.faltando?.length > 0 && <>Sem preço na BRAPI (fora da conta): {dados.faltando.join(", ")}. </>}
                  {dados.fora?.length > 0 && <>Fora da B3 (fora da conta): {dados.fora.join(", ")}.</>}
                </div>
              )}
              <div style={{ fontSize: "12px", color: "var(--fi-texto-4)", lineHeight: 1.5 }}>
                Como é calculado: soma (quantidade de hoje × fechamento) de todas as ações da carteira e compara com o início do período. Ação comprada depois do início conta a partir do preço de compra. Ibovespa pelo fechamento do mesmo dia. Durante o pregão, “Hoje” usa o preço do momento.
              </div>
            </>
          )}
        </div>
      )}
    </section>
  )
}
