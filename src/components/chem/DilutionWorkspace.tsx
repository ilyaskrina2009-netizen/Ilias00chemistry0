import { useState } from 'react'
import { serialDilution } from '@/lib/dilution-engine'
import { convertConcentration } from '@/lib/calculators'
import { formatSig } from '@/lib/chemistry-engine'
import type { LiveProtocol } from '@/lib/workspace-types'

type Props = { onProtocol: (p: LiveProtocol) => void }
const units = ['M','mM','µM','nM','g/L','mg/L','% w/v','% w/w','% v/v','mol/kg','N']

export default function DilutionWorkspace({ onProtocol }: Props) {
  const [stock,setStock]=useState('1'), [stockUnit,setStockUnit]=useState('M')
  const [factor,setFactor]=useState('10'), [count,setCount]=useState('6'), [final,setFinal]=useState('10')
  const [transfer,setTransfer]=useState(''), [diluent,setDiluent]=useState('Water')
  const [rows,setRows]=useState<ReturnType<typeof serialDilution> | null>(null), [err,setErr]=useState('')
  const [value,setValue]=useState('1'), [from,setFrom]=useState('M'), [to,setTo]=useState('mM')
  const [mw,setMw]=useState(''), [density,setDensity]=useState(''), [eq,setEq]=useState(''), [converted,setConverted]=useState('')
  const invalidate=()=>{setRows(null);setErr('');onProtocol({title:'Serial dilution plan',reagent:diluent,status:'preliminary',inputs:[],result:'Inputs changed — regenerate the series to refresh this protocol.',steps:[],warnings:[],updatedAt:new Date().toISOString(),type:'dilution'})}
  const run=()=>{
    try {
      const r=serialDilution(Number(stock),stockUnit,Number(factor),Number(count),Number(final),transfer?Number(transfer):undefined)
      setRows(r); setErr('')
      onProtocol({title:'Serial dilution plan',reagent:diluent,status:'validated',inputs:[`Stock: ${stock} ${stockUnit}`,`Factor: ${factor} per tube`,`Final volume: ${final} mL`,`Tubes: ${count}`],result:`${r.length} sequential dilutions calculated`,steps:r.map(x=>`Tube ${x.tube}: transfer ${formatSig(x.transferMl)} mL from ${x.source}; add ${formatSig(x.diluentMl)} mL ${diluent}; final ${formatSig(x.finalM)} mol/L; cumulative 1:${formatSig(x.cumulative)}`),warnings:['This plan is sequential: each tube is sourced from the preceding tube, not independently from stock. Confirm pipette performance and mixing.'],updatedAt:new Date().toISOString(),type:'dilution',data:{rows:r}})
    } catch(e) { setRows(null); setErr(e instanceof Error?e.message:'Check dilution inputs.') }
  }
  const runConvert=()=>{
    try { const r=convertConcentration(Number(value),from,to,mw?Number(mw):undefined,density?Number(density):undefined,eq?Number(eq):undefined); setConverted(`${formatSig(r)} ${to}`) }
    catch(e) { setConverted(e instanceof Error?e.message:'Conversion unavailable.') }
  }
  return <div className="workspace-stack">
    <div className="workspace-head"><div><p className="eyebrow">MODULE 03 / DILUTION & UNITS</p><h2>Dilution & concentration workspace</h2><p>Plan sequential transfers and convert only when required composition data are supplied.</p></div><span className="status-pill">Live calculation</span></div>
    <div className="tool-grid">
      <section className="panel form-panel"><p className="eyebrow">SERIAL DILUTION</p><div className="form-grid">
        <div><label className="field-label" htmlFor="stock-value">Initial stock</label><input id="stock-value" type="number" min="0" step="any" value={stock} onChange={e=>{setStock(e.target.value);invalidate()}}/></div>
        <div><label className="field-label" htmlFor="stock-unit">Stock unit</label><select id="stock-unit" value={stockUnit} onChange={e=>{setStockUnit(e.target.value);invalidate()}}>{units.slice(0,4).map(u=><option key={u}>{u}</option>)}</select></div>
        <div><label className="field-label" htmlFor="df">Dilution factor per tube</label><input id="df" type="number" min="1.0001" step="any" value={factor} onChange={e=>{setFactor(e.target.value);invalidate()}}/></div>
        <div><label className="field-label" htmlFor="tube-count">Tubes (2–12)</label><input id="tube-count" type="number" min="2" max="12" value={count} onChange={e=>{setCount(e.target.value);invalidate()}}/></div>
        <div><label className="field-label" htmlFor="tube-vol">Final volume / tube (mL)</label><input id="tube-vol" type="number" min="0" step="any" value={final} onChange={e=>{setFinal(e.target.value);invalidate()}}/></div>
        <div><label className="field-label" htmlFor="transfer-vol">Transfer volume (mL)</label><input id="transfer-vol" type="number" min="0" step="any" placeholder="Automatic from factor" value={transfer} onChange={e=>{setTransfer(e.target.value);invalidate()}}/></div>
        <div className="field-wide"><label className="field-label" htmlFor="diluent">Diluent</label><input id="diluent" value={diluent} onChange={e=>{setDiluent(e.target.value);invalidate()}}/></div>
      </div><button className="button-primary full-button" onClick={run}>Generate dilution series</button>{err&&<p role="alert" className="error-text">{err}</p>}</section>
      <section className="panel form-panel"><p className="eyebrow">CONCENTRATION CONVERTER</p><div className="form-grid">
        <div><label className="field-label" htmlFor="cv">Value</label><input id="cv" type="number" min="0" step="any" value={value} onChange={e=>{setValue(e.target.value);setConverted('')}}/></div>
        <div><label className="field-label" htmlFor="from-unit">From</label><select id="from-unit" value={from} onChange={e=>{setFrom(e.target.value);setConverted('')}}>{units.map(u=><option key={u}>{u}</option>)}</select></div>
        <div><label className="field-label" htmlFor="to-unit">To</label><select id="to-unit" value={to} onChange={e=>{setTo(e.target.value);setConverted('')}}>{units.map(u=><option key={u}>{u}</option>)}</select></div>
        <div><label className="field-label" htmlFor="mw">Molar mass (g/mol)</label><input id="mw" type="number" placeholder="Needed for mass units" value={mw} onChange={e=>{setMw(e.target.value);setConverted('')}}/></div>
        <div><label className="field-label" htmlFor="density-c">Density (kg/L)</label><input id="density-c" type="number" placeholder="For composition conversions" value={density} onChange={e=>{setDensity(e.target.value);setConverted('')}}/></div>
        <div><label className="field-label" htmlFor="eq">Equivalence factor</label><input id="eq" type="number" placeholder="Needed for normality" value={eq} onChange={e=>{setEq(e.target.value);setConverted('')}}/></div>
      </div><button className="button-secondary full-button" onClick={runConvert}>Convert concentration</button>{converted&&<p className="conversion-result" aria-live="polite">{converted}</p>}<p className="fine-print">Molarity↔molality, % w/w, % v/v and normality require composition, density or reaction-specific information. Unsupported conversions are refused.</p></section>
    </div>
    {rows&&<section className="panel dilution-results"><div className="panel-title-row"><div><p className="eyebrow">SEQUENTIAL SERIES</p><h3>Tube pathway & concentration profile</h3></div><small>Logarithmic visual scale</small></div><div className="tube-path">{rows.map(r=><div className="tube-node" key={r.tube}><small>0{r.tube}</small><div className="tube-fill" style={{height:`${Math.max(12,72-r.tube*7)}px`}}/><b>{formatSig(r.finalM)}</b><span>mol/L</span><i>{r.source} → {r.tube}</i></div>)}</div><div className="table-scroll"><table><thead><tr><th>Tube</th><th>Source</th><th>Start / mol·L⁻¹</th><th>Transfer / mL</th><th>Diluent / mL</th><th>Final / mol·L⁻¹</th><th>Cumulative factor</th></tr></thead><tbody>{rows.map(r=><tr key={r.tube}><td>{r.tube}</td><td>{r.source}</td><td>{formatSig(r.startM)}</td><td>{formatSig(r.transferMl)}</td><td>{formatSig(r.diluentMl)}</td><td>{formatSig(r.finalM)}</td><td>1:{formatSig(r.cumulative)}</td></tr>)}</tbody></table></div></section>}
  </div>
}
