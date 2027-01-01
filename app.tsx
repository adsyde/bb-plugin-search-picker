import {definePluginApp,useComposer,useRpc} from '@get-bb/plugin-sdk/app';
import type {Contract} from './server';
import {useEffect,useState} from 'react';
const providerId='acp-perplexity-search';
const popup='search-models';
const base={background:'transparent',color:'inherit',border:0,font:'inherit',cursor:'pointer'};
function Action(){
  const c=useComposer();
  if(c.selection?.providerId!==providerId)return null;
  return <button type="button" style={base} title="Модели Perplexity Search" onClick={()=>c.experimental_openPopup(popup)}>Search ▾</button>;
}
function Picker(){
  const c=useComposer(),rpc=useRpc<Contract>();
  const [plan,setPlan]=useState<string|null>(null);
  const [models,setModels]=useState<{model:string,displayName:string,locked:boolean}[]>([]);
  const [thinking,setThinking]=useState(false);
  const [error,setError]=useState('');
  useEffect(()=>{
    const ac=new AbortController();
    rpc.call('catalog',{}).then(r=>{
      if(ac.signal.aborted)return;
      setPlan(r.plan);
      setModels(r.models);
      if(!r.models.length)setError('Обновите список командой /refresh');
    }).catch(()=>{if(!ac.signal.aborted)setError('Не удалось получить список моделей')});
    return ()=>ac.abort();
  },[rpc]);
  const rows=models.filter(m=>!thinking||m.displayName.includes('· Thinking'));
  return <div style={{padding:10,fontSize:14,minWidth:265}}>
    <div style={{padding:'6px 8px',fontWeight:600}}>Perplexity Search · {plan??'Проверить: /plan'}</div>
    <label style={{display:'flex',justifyContent:'space-between',padding:'6px 8px 10px'}}>
      Только Thinking<input type="checkbox" checked={thinking} onChange={e=>setThinking(e.currentTarget.checked)}/>
    </label>
    {error||(!models.length?'Загрузка…':!rows.length?'Нет моделей Thinking':null)}
    <div style={{maxHeight:'min(420px,55vh)',overflowY:'auto'}}>
    {rows.map(({model,displayName,locked})=>{
      const [name,...tags]=displayName.split(' · ');
      const active=!locked&&c.selection?.model===model;
      return <button type="button" key={model} disabled={locked} aria-pressed={active}
        title={locked?'Требуется подписка '+tags.join(' '):displayName}
        style={{...base,display:'flex',alignItems:'center',gap:8,width:'100%',padding:'8px',borderRadius:6,
          color:locked?'#87878c':'inherit',cursor:locked?'not-allowed':'pointer',background:active?'#8882':'transparent'}}
        onClick={async()=>{
          try{
            const result=await c.setSelection({providerId,model});
            if(result.model!==model)throw Error();
            c.experimental_closePopup();
          }catch{setError('Не удалось выбрать модель')}
        }}>
        <span style={{flex:1,textAlign:'left'}}>{name}</span>
        {tags.map(t=><span key={t} style={{fontSize:12,padding:'2px 6px',borderRadius:6,background:'#8882',color:t==='New'?'#36a9b4':'inherit'}}>{t}</span>)}
        {active?'✓':null}
      </button>;
    })}
    </div>
  </div>;
}
export default definePluginApp(app=>app.composer.customize({
  id:'search-picker',actions:[{id:'search',component:Action}],
  experimental_popups:[{id:popup,label:'Perplexity Search',component:Picker}]
}));
