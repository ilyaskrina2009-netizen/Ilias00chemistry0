export type ExperimentRecord={id:string;name:string;type:string;formula?:string;inputs:Record<string,unknown>;result:Record<string,unknown>;equation?:string;protocol:string[];observations:string;createdAt:string;updatedAt:string;attribution:string}
const KEY='chemprep-studio-records-v1', SETTINGS='chemprep-studio-settings-v1'
export function loadRecords():ExperimentRecord[]{try{const v=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(v)?v.filter(x=>x&&typeof x.id==='string'&&typeof x.name==='string'):[]}catch{return[]}}
export function saveRecord(record:ExperimentRecord){const all=loadRecords(),i=all.findIndex(x=>x.id===record.id);if(i<0)all.unshift(record);else all[i]=record;localStorage.setItem(KEY,JSON.stringify(all));return all}
export function deleteRecord(id:string){const all=loadRecords().filter(x=>x.id!==id);localStorage.setItem(KEY,JSON.stringify(all));return all}
export function settings(){try{return JSON.parse(localStorage.getItem(SETTINGS)||'{}')}catch{return{}}}
export function saveSettings(value:Record<string,unknown>){localStorage.setItem(SETTINGS,JSON.stringify(value))}
export function validateBackup(text:string):ExperimentRecord[]{const value=JSON.parse(text);if(!Array.isArray(value)||value.length>10000)throw Error('Backup must be a JSON array of no more than 10,000 records.');for(const [i,row] of value.entries()){if(!row||typeof row!=='object'||typeof row.id!=='string'||typeof row.name!=='string'||typeof row.createdAt!=='string')throw Error(`Record ${i+1} is missing required fields.`)}return value}
