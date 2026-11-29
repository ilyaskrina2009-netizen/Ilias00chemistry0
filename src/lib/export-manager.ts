import type {ExperimentRecord} from './storage'
const SIGNATURE='Developed by Ilias K\'raina | Chemistry • Scientific Computing • Laboratory Technology'
export function downloadText(filename:string,content:string,type='text/plain'){const blob=new Blob([content],{type:`${type};charset=utf-8`}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;a.click();URL.revokeObjectURL(url)}
export function exportRecord(record:ExperimentRecord){downloadText(`${safe(record.name)}.json`,JSON.stringify({...record,developerSignature:SIGNATURE},null,2),'application/json')}
export function exportCsv(records:ExperimentRecord[]){const rows=[['ID','Name','Type','Formula','Created','Inputs','Results','Observations','Developer'],...records.map(r=>[r.id,r.name,r.type,r.formula||'',r.createdAt,JSON.stringify(r.inputs),JSON.stringify(r.result),r.observations,SIGNATURE])];const csv=rows.map(row=>row.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\r\n');downloadText('chemprep-experiments.csv',csv,'text/csv')}
export function safe(s:string){return s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60)||'experiment'}
export async function copyText(text:string){await navigator.clipboard.writeText(text)}
export const attribution=SIGNATURE
