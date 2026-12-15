// 15/12/2026 — Aba Portfólio no CELULAR (protótipo "TradeAI — Portfólio no celular" aprovado pelo Felipe).
// Só aparece com a tela estreita (< 700 px). O computador não muda. Só mostra: nenhuma conta nova.
// Pedido extra do Felipe: cada bloco abre e fecha (lembrado neste aparelho).
import { useState, useEffect } from "react"

const VERDE = "#22D3A0", VERMELHO = "#FB6474", CIANO = "#38BDF8", AMARELO = "#FBBF24"
const n2 = v => (Number(v) || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const sinal = v => (v > 0 ? "+" : v < 0 ? "−" : "")
const cor = v => (v >= 0 ? VERDE : VERMELHO)
const caixa = { background: "rgba(13,24,41,0.85)", border: "1px solid var(--fi-borda)", borderRadius: "16px" }
const rotulo = { fontSize: "11px", color: "var(--fi-texto-3)", textTransform: "uppercase", letterSpacing: "1.1px" }

export function useCelular(limite = 700) {
  const [c, setC] = useState(() => typeof window !== "undefined" && window.innerWidth < limite)
  useEffect(() => {
    const f = () => setC(window.innerWidth < limite)
    window.addEventListener("resize", f)
    return () => window.removeEventListener("resize", f)
  }, [limite])
  return c
}

const CHAVE = "tradeai_blocos_fechados"
export function useBlocos() {
  const [fechados, setF] = useState(() => { try { return JSON.parse(localStorage.getItem(CHAVE) || "{}") } catch { return {} } })
  const alternar = id => setF(o => {
    const novo = { ...o, [id]: !o[id] }
    try { localStorage.setItem(CHAVE, JSON.stringify(novo)) } catch { /* sem storage */ }
    return novo
  })
  return [fechados, alternar]
}

// Bloco que abre/fecha: fechado mostra só o título e uma linha de resumo.
export function Bloco({ id, titulo, resumo, fechados, alternar, destaque, children }) {
  const aberto = !fechados[id]
  return (
    <section style={{ ...caixa, marginBottom: "12px", ...(destaque && aberto ? { borderColor: "rgba(56,189,248,0.45)", boxShadow: "0 0 26px rgba(56,189,248,0.12)" } : {}) }}>
      <button type="button" onClick={() => alternar(id)} aria-expanded={aberto}
        style={{ width: "100%", minHeight: "48px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px",
          padding: "12px 16px", background: "transparent", border: "none", color: "var(--fi-texto)", cursor: "pointer", textAlign: "left" }}>
        <span style={{ minWidth: 0 }}>
          <span style={{ fontSize: "14px", fontWeight: 600 }}>{titulo}</span>
          {!aberto && resumo && <span style={{ display: "block", fontSize: "12px", color: "var(--fi-texto-3)", marginTop: "2px" }}>{resumo}</span>}
        </span>
        <span aria-hidden="true" style={{ color: CIANO, fontSize: "12px", transform: aberto ? "rotate(180deg)" : "none", transition: "transform .2s" }}>▼</span>
      </button>
      {aberto && <div style={{ padding: "0 16px 16px" }}>{children}</div>}
    </section>
  )
}

export function Segmento({ opcoes, valor, onChange }) {
  return (
    <div role="tablist" style={{ display: "grid", gridTemplateColumns: `repeat(${opcoes.length}, minmax(0,1fr))`, gap: "4px", padding: "4px",
      background: "var(--fi-painel-solido)", border: "1px solid var(--fi-borda)", borderRadius: "14px", marginBottom: "12px" }}>
      {opcoes.map(o => (
        <button key={o.id} type="button" role="tab" aria-selected={valor === o.id} onClick={() => onChange(o.id)}
          style={{ minHeight: "40px", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: 600, fontSize: "13px",
            background: valor === o.id ? CIANO : "transparent", color: valor === o.id ? "#04070D" : "var(--fi-texto-2)" }}>
          {o.rotulo}
        </button>
      ))}
    </div>
  )
}

// d = números que a aba já calcula (nenhuma conta nova aqui)
export function ResumoCelular({ d, fechados, alternar, irParaStop }) {
  const quadro = (rot, val, c, sub) => (
    <div style={{ background: "#0A1424", border: "1px solid var(--fi-borda)", borderRadius: "14px", padding: "12px" }}>
      <div style={rotulo}>{rot}</div>
      <div className="fi-titulo" style={{ fontSize: "20px", fontWeight: 600, color: c || "var(--fi-texto)", marginTop: "4px" }}>{val}</div>
      {sub && <div style={{ fontSize: "11px", color: "var(--fi-texto-3)", marginTop: "2px" }}>{sub}</div>}
    </div>
  )
  return (
    <>
      <Bloco id="cel_resultado" titulo="Resultado acumulado" resumo={`R$ ${sinal(d.total)}${n2(Math.abs(d.total))}`} fechados={fechados} alternar={alternar} destaque>
        <div className="fi-titulo" style={{ fontSize: "34px", fontWeight: 600, color: d.total >= 0 ? CIANO : VERMELHO, textShadow: "0 0 18px rgba(56,189,248,0.35)" }}>
          R$ {sinal(d.total)}{n2(Math.abs(d.total))}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0,1fr))", gap: "8px", marginTop: "12px", paddingTop: "12px", borderTop: "1px solid var(--fi-borda)" }}>
          {[["Realizado", d.realizado], ["Em aberto", d.aberto], ["Proventos", d.proventos]].map(([r, v]) => (
            <div key={r}><div style={{ fontSize: "11px", color: "var(--fi-texto-3)" }}>{r}</div>
              <div className="fi-titulo" style={{ fontSize: "15px", fontWeight: 600, color: v == null ? "var(--fi-texto-3)" : cor(v) }}>{v == null ? "—" : `${sinal(v)}${n2(Math.abs(v))}`}</div></div>
          ))}
        </div>
      </Bloco>

      <Bloco id="cel_numeros" titulo="Números da carteira" resumo={`acerto ${d.acerto ?? "—"}% · ${d.porTrade ?? "—"}% por trade`} fechados={fechados} alternar={alternar}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0,1fr))", gap: "10px" }}>
          {quadro("Em aberto", d.pctAberto != null ? `${sinal(d.pctAberto)}${n2(Math.abs(d.pctAberto)).replace(/,(\d)\d$/, ",$1")}%` : "—", d.pctAberto != null ? cor(d.pctAberto) : null, `R$ ${n2(d.investido)} → R$ ${n2(d.vale)}`)}
          {quadro("Acerto", d.acerto != null ? `${d.acerto}%` : "—", VERDE, `${d.ganhos} lucro · ${d.perdas} prejuízo`)}
          {quadro("Por trade", d.porTrade != null ? `${Number(d.porTrade) >= 0 ? "+" : ""}${String(d.porTrade).replace(".", ",")}%` : "—", d.porTrade != null ? cor(Number(d.porTrade)) : null, `${d.encerrados} encerrados · ${d.tempoMedio}`)}
          {quadro("Movimentado", `R$ ${Math.round(d.movimentado).toLocaleString("pt-BR")}`, null, "total comprado")}
        </div>
      </Bloco>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0,1fr))", gap: "10px", marginBottom: "12px" }}>
        <button type="button" onClick={irParaStop}
          style={{ minHeight: "52px", display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 14px", borderRadius: "16px", cursor: "pointer",
            background: d.noStop > 0 ? "rgba(251,100,116,0.10)" : "var(--fi-painel-solido)", border: `1px solid ${d.noStop > 0 ? "rgba(251,100,116,0.45)" : "var(--fi-borda)"}`,
            color: d.noStop > 0 ? "#FDA4AF" : "var(--fi-texto-2)", fontSize: "13px", fontWeight: 600 }}>
          Perto do stop <span className="fi-titulo" style={{ fontSize: "20px", color: d.noStop > 0 ? VERMELHO : "var(--fi-texto-3)" }}>{d.noStop}{d.noStop > 0 ? " ›" : ""}</span>
        </button>
        <div style={{ minHeight: "52px", display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 14px", borderRadius: "16px",
          background: "var(--fi-painel-solido)", border: "1px solid var(--fi-borda)", color: "var(--fi-texto-2)", fontSize: "13px", fontWeight: 600 }}>
          Perto do alvo <span className="fi-titulo" style={{ fontSize: "20px", color: d.noAlvo > 0 ? VERDE : "var(--fi-texto-3)" }}>{d.noAlvo}</span>
        </div>
      </div>
    </>
  )
}

const CORES_SETOR = ["#2563EB", CIANO, VERDE, AMARELO, "#9DB0CB", "#1E3352"]
// porSetor / porAtivo = [{name, value}] já calculados pela aba
export function DistribuicaoCelular({ porSetor, porAtivo, fechados, alternar }) {
  const [verAtivos, setVerAtivos] = useState(false)
  const [todos, setTodos] = useState(false)
  const tot = porSetor.reduce((a, s) => a + s.value, 0) || 1
  const ord = [...porSetor].sort((a, b) => b.value - a.value)
  const top = ord.slice(0, 5)
  const resto = ord.slice(5).reduce((a, s) => a + s.value, 0)
  const fatias = resto > 0 ? [...top, { name: "Outros", value: resto }] : top
  const ativos = [...porAtivo].sort((a, b) => b.value - a.value)
  const maxA = ativos[0]?.value || 1
  return (
    <Bloco id="cel_distrib" titulo="Onde está o dinheiro" resumo={top[0] ? `maior: ${top[0].name} ${(top[0].value / tot * 100).toFixed(0)}%` : ""} fechados={fechados} alternar={alternar}>
      <div style={{ display: "flex", height: "12px", borderRadius: "6px", overflow: "hidden", gap: "2px" }}>
        {fatias.map((s, i) => <div key={s.name} title={s.name} style={{ width: `${s.value / tot * 100}%`, background: CORES_SETOR[i] }} />)}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0,1fr))", gap: "8px 14px", marginTop: "12px", fontSize: "12px", color: "var(--fi-texto-2)" }}>
        {fatias.map((s, i) => {
          const p = s.value / tot * 100
          return (
            <span key={s.name} style={{ color: p > 25 && s.name !== "Outros" ? VERMELHO : "var(--fi-texto-2)" }}>
              <span style={{ display: "inline-block", width: "8px", height: "8px", borderRadius: "2px", background: CORES_SETOR[i], marginRight: "6px" }} />
              {s.name} {p.toFixed(0)}%
            </span>
          )
        })}
      </div>
      {fatias.some((s, i) => i < 5 && s.value / tot > 0.25) && <div style={{ fontSize: "11px", color: "#5F7391", marginTop: "8px" }}>Em vermelho: acima do limite de 25% por setor.</div>}
      <button type="button" onClick={() => setVerAtivos(!verAtivos)}
        style={{ width: "100%", minHeight: "44px", marginTop: "10px", background: "transparent", border: "none", borderTop: "1px solid var(--fi-borda)", color: CIANO, fontWeight: 600, fontSize: "13px", cursor: "pointer" }}>
        {verAtivos ? "Esconder por ativo" : `Ver por ativo (${ativos.length}) ›`}
      </button>
      {verAtivos && (
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {(todos ? ativos : ativos.slice(0, 8)).map(a => (
            <div key={a.name} style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "12px" }}>
              <span style={{ width: "62px", color: "var(--fi-texto-3)" }}>{a.name.replace(".SA", "")}</span>
              <div style={{ flex: 1, height: "8px", background: "#132238", borderRadius: "999px", overflow: "hidden" }}>
                <div style={{ width: `${a.value / maxA * 100}%`, height: "8px", borderRadius: "999px", background: "linear-gradient(90deg,#2563EB,#38BDF8)" }} />
              </div>
              <span style={{ width: "44px", textAlign: "right", fontWeight: 600 }}>{(a.value / (porAtivo.reduce((x, y) => x + y.value, 0) || 1) * 100).toFixed(1).replace(".", ",")}%</span>
            </div>
          ))}
          {ativos.length > 8 && <button type="button" onClick={() => setTodos(!todos)} style={{ minHeight: "40px", background: "transparent", border: "none", color: CIANO, fontSize: "12px", cursor: "pointer" }}>{todos ? "mostrar só 8" : "ver todos"}</button>}
        </div>
      )}
    </Bloco>
  )
}

const FILTROS = [
  { id: "todas", rotulo: "Todas" }, { id: "stop", rotulo: "Perto do stop" }, { id: "lucro", rotulo: "No lucro" },
  { id: "piloto", rotulo: "Piloto" }, { id: "antigas", rotulo: "Antigas" },
]
// itens = [{id, tk, setor, dias, piloto, preco, entrada, stop, alvo, pl, plPct, paraStop, paraAlvo, pertoStop, abaixoStop, provento, moeda}]
export function ListaPosicoesCelular({ itens, filtro, setFiltro, onAbrir }) {
  const passa = (i, f) => f === "todas" || (f === "stop" && (i.pertoStop || i.abaixoStop)) || (f === "lucro" && i.pl >= 0)
    || (f === "piloto" && i.piloto) || (f === "antigas" && !i.piloto)
  const lista = itens.filter(i => passa(i, filtro))
    .sort((a, b) => (a.paraStop == null ? 999 : -a.paraStop) - (b.paraStop == null ? 999 : -b.paraStop))
  return (
    <>
      <div style={{ display: "flex", gap: "8px", overflowX: "auto", paddingBottom: "4px", marginBottom: "6px" }}>
        {FILTROS.map(f => {
          const on = filtro === f.id
          return (
            <button key={f.id} type="button" onClick={() => setFiltro(f.id)}
              style={{ minHeight: "36px", padding: "0 14px", borderRadius: "999px", whiteSpace: "nowrap", cursor: "pointer", fontWeight: 600, fontSize: "12px",
                border: `1px solid ${on ? CIANO : "var(--fi-borda-forte)"}`, background: on ? CIANO : "transparent", color: on ? "#04070D" : "var(--fi-texto-2)" }}>
              {f.rotulo} {itens.filter(i => passa(i, f.id)).length}
            </button>
          )
        })}
      </div>
      <div style={{ fontSize: "12px", color: "var(--fi-texto-3)", marginBottom: "10px" }}>Ordem: mais perto do stop primeiro</div>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {lista.map(i => {
          const temFaixa = i.stop && i.alvo && i.alvo > i.stop
          const pos = v => Math.max(0, Math.min(100, (v - i.stop) / (i.alvo - i.stop) * 100))
          const alerta = i.pertoStop || i.abaixoStop
          return (
            <button key={i.id} type="button" onClick={() => onAbrir(i.id)}
              style={{ ...caixa, textAlign: "left", color: "var(--fi-texto)", padding: "14px", cursor: "pointer", width: "100%",
                borderColor: alerta ? "rgba(251,100,116,0.55)" : "var(--fi-borda)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: "10px" }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span className="fi-titulo" style={{ fontSize: "17px", fontWeight: 600 }}>{i.tk}</span>
                    <span style={{ fontSize: "10px", fontWeight: 700, letterSpacing: ".6px", padding: "2px 6px", borderRadius: "6px", background: "#132238", color: "var(--fi-texto-3)" }}>{i.piloto ? "PILOTO" : "ANTIGA"}</span>
                  </div>
                  <div style={{ fontSize: "12px", color: "var(--fi-texto-3)", marginTop: "2px" }}>{i.setor} · {i.dias}d · {i.moeda} {n2(i.preco)}</div>
                </div>
                <div style={{ textAlign: "right", flex: "none" }}>
                  <div className="fi-titulo" style={{ fontSize: "16px", fontWeight: 600, color: cor(i.pl) }}>{sinal(i.pl)}{i.moeda} {n2(Math.abs(i.pl))}</div>
                  <div style={{ fontSize: "12px", color: cor(i.pl) }}>{sinal(i.plPct)}{n2(Math.abs(i.plPct))}%</div>
                </div>
              </div>
              {temFaixa ? (
                <>
                  <div style={{ position: "relative", height: "6px", borderRadius: "3px", margin: "14px 0 8px",
                    background: "linear-gradient(90deg, rgba(251,100,116,0.55), #1E3352 45%, rgba(34,211,160,0.55))" }}>
                    <span style={{ position: "absolute", top: "-3px", left: `${pos(i.entrada)}%`, width: "2px", height: "12px", background: AMARELO }} />
                    <span style={{ position: "absolute", top: "-4px", left: `${pos(i.preco)}%`, width: "14px", height: "14px", marginLeft: "-7px", borderRadius: "7px",
                      background: "#E6EDF7", boxShadow: "0 0 10px rgba(56,189,248,0.7)" }} />
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px" }}>
                    <span style={{ color: alerta ? VERMELHO : "var(--fi-texto-3)" }}>stop {n2(i.stop)}{i.paraStop != null ? ` · ${n2(Math.abs(i.paraStop)).replace(/,(\d)\d$/, ",$1")}%` : ""}</span>
                    <span style={{ color: "var(--fi-texto-3)" }}>alvo {n2(i.alvo)}{i.paraAlvo != null ? ` · +${n2(i.paraAlvo).replace(/,(\d)\d$/, ",$1")}%` : ""}</span>
                  </div>
                </>
              ) : <div style={{ fontSize: "11px", color: "#5F7391", marginTop: "8px" }}>sem alvo/stop cadastrado</div>}
              {i.provento && <div style={{ marginTop: "8px", fontSize: "11px", color: AMARELO }}>{i.provento}</div>}
            </button>
          )
        })}
        {lista.length === 0 && <div style={{ fontSize: "13px", color: "var(--fi-texto-3)", textAlign: "center", padding: "20px" }}>Nenhuma posição neste filtro.</div>}
      </div>
      <div style={{ fontSize: "11px", color: "#7E93B2", textAlign: "center", marginTop: "10px" }}>● preço agora · ▮ amarelo = preço de compra · a barra vai do stop ao alvo</div>
    </>
  )
}

// Folha que abre por cima (detalhe da posição), com abas.
export function FolhaCelular({ aberta, onFechar, aba, setAba, children }) {
  useEffect(() => {
    if (!aberta) return
    const antes = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => { document.body.style.overflow = antes }
  }, [aberta])
  if (!aberta) return null
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 900 }}>
      <button type="button" aria-label="Fechar detalhe" onClick={onFechar}
        style={{ position: "absolute", inset: 0, background: "rgba(4,7,13,0.6)", border: "none", cursor: "pointer" }} />
      <div role="dialog" aria-modal="true"
        style={{ position: "absolute", left: 0, right: 0, bottom: 0, maxHeight: "92vh", display: "flex", flexDirection: "column",
          background: "var(--fi-painel-solido)", borderTop: "1px solid var(--fi-borda-forte)", borderRadius: "24px 24px 0 0", boxShadow: "0 -20px 50px rgba(0,0,0,0.5)" }}>
        <div style={{ padding: "10px 16px 0", display: "flex", flexDirection: "column", gap: "10px" }}>
          <div style={{ width: "40px", height: "4px", borderRadius: "2px", background: "var(--fi-borda-forte)", alignSelf: "center" }} />
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <div style={{ flex: 1 }}>
              <Segmento opcoes={[{ id: "resumo", rotulo: "Resumo" }, { id: "grafico", rotulo: "Gráfico" }, { id: "atr", rotulo: "ATR" }]} valor={aba} onChange={setAba} />
            </div>
            <button type="button" aria-label="Fechar" onClick={onFechar}
              style={{ width: "44px", height: "44px", marginBottom: "12px", borderRadius: "12px", border: "none", background: "#132238", color: "var(--fi-texto-2)", fontSize: "18px", cursor: "pointer" }}>✕</button>
          </div>
        </div>
        <div style={{ overflowY: "auto", padding: "0 12px 20px" }}>{children}</div>
      </div>
    </div>
  )
}

// 15/12/2026 — Histórico no celular: cartão por trade encerrado (editar/apagar ficam na tabela completa).
// itens = [{id, tk, moeda, qtd, entrada, saida, pl, plPct, div, mfe, mae, dias, data, dataTxt}]
export function HistoricoCelular({ itens, onTabela }) {
  const [filtro, setFiltro] = useState("todos")
  const ganhos = itens.filter(i => i.pl >= 0), perdas = itens.filter(i => i.pl < 0)
  const soma = l => l.reduce((a, i) => a + (Number(i.pl) || 0), 0)
  const lista = (filtro === "lucro" ? ganhos : filtro === "prejuizo" ? perdas : itens)
    .slice().sort((a, b) => String(b.data || "").localeCompare(String(a.data || "")))
  const opcoes = [["todos", `Todos ${itens.length}`], ["lucro", `Lucro ${ganhos.length}`], ["prejuizo", `Prejuízo ${perdas.length}`]]
  return (
    <>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0,1fr))", gap: "8px", marginBottom: "12px" }}>
        {[["Realizado", soma(itens)], ["Ganhos", soma(ganhos)], ["Perdas", soma(perdas)]].map(([r, v]) => (
          <div key={r} style={{ ...caixa, padding: "10px 12px" }}>
            <div style={{ fontSize: "11px", color: "var(--fi-texto-3)" }}>{r}</div>
            <div className="fi-titulo" style={{ fontSize: "15px", fontWeight: 600, color: cor(v) }}>{sinal(v)}{n2(Math.abs(v))}</div>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: "8px", marginBottom: "10px" }}>
        {opcoes.map(([id, r]) => {
          const on = filtro === id
          return (
            <button key={id} type="button" onClick={() => setFiltro(id)}
              style={{ minHeight: "36px", padding: "0 14px", borderRadius: "999px", cursor: "pointer", fontWeight: 600, fontSize: "12px",
                border: `1px solid ${on ? CIANO : "var(--fi-borda-forte)"}`, background: on ? CIANO : "transparent", color: on ? "#04070D" : "var(--fi-texto-2)" }}>{r}</button>
          )
        })}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {lista.map(i => (
          <div key={i.id} style={{ ...caixa, padding: "14px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: "10px" }}>
              <div style={{ minWidth: 0 }}>
                <div className="fi-titulo" style={{ fontSize: "17px", fontWeight: 600 }}>{i.tk}</div>
                <div style={{ fontSize: "12px", color: "var(--fi-texto-3)", marginTop: "2px" }}>vendida {i.dataTxt} · {i.dias ?? "—"}d · {i.qtd} ações</div>
              </div>
              <div style={{ textAlign: "right", flex: "none" }}>
                <div className="fi-titulo" style={{ fontSize: "16px", fontWeight: 600, color: cor(i.pl) }}>{sinal(i.pl)}{i.moeda} {n2(Math.abs(i.pl))}</div>
                <div style={{ fontSize: "12px", color: cor(i.pl) }}>{sinal(i.plPct)}{n2(Math.abs(i.plPct))}%</div>
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "6px", marginTop: "10px", fontSize: "11px", color: "var(--fi-texto-3)" }}>
              <span>{i.moeda} {n2(i.entrada)} → {n2(i.saida)}</span>
              <span>
                {i.mfe != null && <span style={{ color: VERDE }}>melhor +{n2(i.mfe)}%</span>}
                {i.mae != null && <span style={{ color: VERMELHO, marginLeft: "8px" }}>pior {n2(i.mae)}%</span>}
              </span>
            </div>
            {i.div > 0 && <div style={{ marginTop: "6px", fontSize: "11px", color: AMARELO }}>proventos R$ {n2(i.div)} · com proventos {sinal(i.pl + i.div)}R$ {n2(Math.abs(i.pl + i.div))}</div>}
          </div>
        ))}
      </div>
      <button type="button" onClick={onTabela}
        style={{ width: "100%", minHeight: "44px", marginTop: "12px", borderRadius: "14px", border: "1px solid var(--fi-borda-forte)", background: "var(--fi-painel-solido)",
          color: "var(--fi-texto-2)", fontWeight: 600, fontSize: "13px", cursor: "pointer" }}>
        Tabela completa (editar / apagar)
      </button>
    </>
  )
}
