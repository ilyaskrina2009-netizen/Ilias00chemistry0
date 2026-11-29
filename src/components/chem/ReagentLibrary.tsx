import { useMemo, useState } from 'react'
import { REAGENTS, type Reagent } from '@/lib/reagent-database'
import { parseFormula, formatSig } from '@/lib/chemistry-engine'

export default function ReagentLibrary() {
  const [query,setQuery]=useState('')
  const [rows,setRows]=useState<Reagent[]>(()=>{try{return [...REAGENTS,...JSON.parse(localStorage.getItem('chemprep-custom-reagents')||'[]')]}catch{return REAGENTS}})
  const [active,setActive]=useState<Reagent|null>(null)
  const [add,setAdd]=useState(false)
  const [name,setName]=useState('')
  const [formula,setFormula]=useState('')
  const [cas,setCas]=useState('')
  const [error,setError]=useState('')
  const visible=useMemo(()=>rows.filter(r=>`${r.name} ${r.formula} ${r.cas||''}`.toLowerCase().includes(query.toLowerCase())),[rows,query])
  const save=()=>{
    try {
      const mass=parseFormula(formula).molarMass
      if(!name.trim()||mass<=0) throw Error('Enter a name and valid formula.')
      const row:Reagent={name,formula,cas:cas||null,common:'User-entered; verify against supplier documentation',state:'User specified',handling:'Consult the current Safety Data Sheet (SDS); no hazard classification inferred.',storage:'Follow current supplier SDS.',reference:'User-entered record; verify before laboratory use.',custom:true}
      const next=[...rows,row]
      setRows(next)
      localStorage.setItem('chemprep-custom-reagents',JSON.stringify(next.filter(x=>x.custom)))
      setAdd(false);setName('');setFormula('');setCas('');setError('')
    } catch(e) { setError(e instanceof Error?e.message:'Check reagent fields.') }
  }
  return <div className="workspace-stack">
    <div className="workspace-head"><div><p className="eyebrow">MODULE 05 / CHEMICAL REFERENCES</p><h2>Reagent reference library</h2><p>Reference records aid navigation; consult the current supplier SDS and certificate before use.</p></div><button className="button-primary" onClick={()=>setAdd(!add)}>{add?'Close form':'Add local reagent'}</button></div>
    {add&&<section className="panel"><h3>Custom reagent record</h3><div className="form-grid"><div><label className="field-label" htmlFor="custom-name">Chemical name</label><input id="custom-name" value={name} onChange={e=>setName(e.target.value)}/></div><div><label className="field-label" htmlFor="custom-formula">Formula</label><input id="custom-formula" value={formula} onChange={e=>setFormula(e.target.value)}/></div><div><label className="field-label" htmlFor="custom-cas">CAS number (optional)</label><input id="custom-cas" value={cas} onChange={e=>setCas(e.target.value)} placeholder="Leave blank if unverified"/></div></div><p className="fine-print">CAS and safety details are not invented; only enter verified supplier information.</p><button className="button-secondary" onClick={save}>Save on this device</button>{error&&<p role="alert" className="error-text">{error}</p>}</section>}
    <section className="panel"><div className="panel-title-row"><div><p className="eyebrow">LOCAL REFERENCE SET</p><h3>{visible.length} reagents</h3></div><input aria-label="Search reagent database" placeholder="Search name, formula, CAS" value={query} onChange={e=>setQuery(e.target.value)}/></div><div className="reagent-list">{visible.map(r=>{let mass='—';try{mass=`${formatSig(parseFormula(r.formula).molarMass)} g/mol`}catch{}return <button key={`${r.name}-${r.formula}`} className="reagent-row" onClick={()=>setActive(r)}><span><b>{r.name}</b><small>{r.formula} · {r.cas||'CAS not listed'}</small></span><span>{mass}</span><span>{r.state}</span><span className="row-arrow">View details →</span></button>})}</div></section>
    {active&&<div className="modal-scrim" role="presentation" onClick={()=>setActive(null)}><section className="modal-panel" role="dialog" aria-modal="true" aria-label={`${active.name} reference`} onClick={e=>e.stopPropagation()}><button className="close-small" onClick={()=>setActive(null)} aria-label="Close">×</button><p className="eyebrow">REFERENCE RECORD</p><h3>{active.name}</h3><p className="formula-display">{active.formula}</p><p><b>Molar mass:</b> {formatSig(parseFormula(active.formula).molarMass)} g/mol</p><p><b>CAS:</b> {active.cas||'Not supplied / not verified'}</p><p><b>Physical state:</b> {active.state}</p><p><b>Common form:</b> {active.common}</p><p><b>Handling:</b> {active.handling}</p><p><b>Storage:</b> {active.storage}</p><p><b>Reference:</b> {active.reference}</p><div className="safety-band"><strong>Safety</strong><span>Use the current reagent-specific SDS and supplier certificate. Local reference data do not replace formal risk assessment.</span></div></section></div>}
  </div>
}
