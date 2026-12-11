(() => {
  const panel = document.getElementById('luna-journey');
  if (!panel) return;
  const report = document.getElementById('luna-week-report');
  const channels = {
    email:['E-mail','Email'], social:['Social','Social'], ads:['Reclame','Ads'],
    content:['Conținut','Content'], events:['Evenimente','Events']
  };
  const labels = [['Săpt.','Week'],['Buget folosit','Spend'],['Lead-uri pe canal','Leads by channel'],['Câștigate','Won'],['MRR','MRR'],['Δ MRR','MRR change']];
  const read = key => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
  const getSession = () => {
    const candidate = read('ff_sessions_v2')?.['halloween-season'];
    const current = read('ff_save_v2');
    return [current,candidate].find(run=>run?.scenario==='halloween' && run.mode==='season' && Array.isArray(run.hist) && run.hist.length<=12);
  };
  const formatRow = (run,en) => {
    const eur = new Intl.NumberFormat(en?'en-IE':'ro-RO',{style:'currency',currency:'EUR',maximumFractionDigits:0});
    return run.hist.map((week,index)=>{
      const previous = index ? run.hist[index-1].mrr : 0;
      const leadBreakdown = Object.entries(channels).map(([id,name])=>{
        const won = Number(week.leads?.[id]) || 0;
        const chosen = week.allocation?.[id];
        return name[Number(en)]+': '+won+(Number.isInteger(chosen)?' ('+chosen+'×)':'');
      }).join(' · ');
      return [week.w,eur.format(week.spend),leadBreakdown,week.won,eur.format(week.mrr),eur.format(week.mrr-previous)];
    });
  };
  function render(){
    const en = document.documentElement.lang === 'en';
    const run = getSession();
    const launch = panel.querySelector('#luna-launch');
    launch.href='funnel-forge.html?brief=luna';
    launch.textContent=run ? (en?'Open my Luna Bakery season':'Deschide sezonul meu Luna Bakery') : (en?'Start Luna Bakery':'Începe Luna Bakery');
    report.replaceChildren();
    document.getElementById('luna-download').disabled=!run?.hist.length;
    if(!run?.hist.length){
      report.textContent=en?'Finish one simulator week to see your own results here.':'Încheie o săptămână în simulator ca să vezi aici rezultatele tale.';
      return;
    }
    const table=document.createElement('table');
    const head=table.createTHead().insertRow();
    labels.forEach(label=>{const cell=document.createElement('th');cell.scope='col';cell.textContent=label[Number(en)];head.append(cell);});
    const body=table.createTBody();
    for(const row of formatRow(run,en)){
      const tr=body.insertRow();
      for(const value of row)tr.insertCell().textContent=value;
    }
    const note=document.createElement('p');
    note.textContent=en?'Simulation. Revenue changes reflect all simulator events during each week, including sales and churn. Parentheses show the channel investment level when available.':
      'Simulare. Variația venitului include toate evenimentele din săptămână, inclusiv vânzările și pierderile. Parantezele arată nivelul de investiție pe canal când este disponibil.';
    report.append(note,table);
  }
  document.getElementById('luna-download').onclick=()=>{
    const run=getSession();if(!run?.hist.length)return;
    const en=document.documentElement.lang==='en';
    const lines=[labels.map(label=>label[Number(en)]),...formatRow(run,en)].map(row=>row.map(value=>'"'+String(value).replace(/"/g,'""')+'"').join(','));
    const url=URL.createObjectURL(new Blob(['\ufeff'+lines.join('\n')],{type:'text/csv;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download='luna-bakery-simulation.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  addEventListener('pageshow',render);
  addEventListener('storage',event=>{if(['ff_save_v2','ff_sessions_v2'].includes(event.key))render();});
  render();
})();
