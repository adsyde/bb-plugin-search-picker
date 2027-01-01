import {defineRpcContract,type BbPluginApi} from '@get-bb/plugin-sdk';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {z} from 'zod';
const contract=defineRpcContract({catalog:{input:z.object({}),output:z.object({
  plan:z.string().nullable(),models:z.array(z.object({model:z.string(),displayName:z.string(),locked:z.boolean()}))
})}});
export type Contract=typeof contract;
function read(name:string){
  try{return JSON.parse(readFileSync(join(process.env.LOCALAPPDATA!,'BB-Search',name),'utf8'))}catch{return null}
}
export default function plugin(bb:BbPluginApi){
  bb.rpc.register(contract,{catalog:async()=>{
    const info=read('plan.json');
    const plan=info?.checked>Date.now()-86400000?info.plan:null;
    const models=(read('catalog.json')??[]).map((m:{modelId:string,name:string,locked:boolean})=>({
      model:m.modelId,displayName:m.name,locked:m.locked
    }));
    return {plan,models};
  }});
}
