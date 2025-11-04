function qs(s,ctx=document){return ctx.querySelector(s)};function qsa(s,ctx=document){return Array.from(ctx.querySelectorAll(s))}
function switchView(view){qsa('.view').forEach(v=>v.classList.add('hidden'));qs('#view-'+view).classList.remove('hidden');qsa('.nav__btn').forEach(b=>b.classList.toggle('active', b.dataset.view===view));qs('#sidebar').classList.remove('open');qs('#hamburger').setAttribute('aria-expanded','false')}
function renderTable(el, cols, rows){const th='<tr>'+cols.map(c=>`<th>${c}</th>`).join('')+'</tr>';const td=rows.map(r=>'<tr>'+cols.map(c=>`<td>${r[c]??''}</td>`).join('')+'</tr>').join('');el.innerHTML='<thead>'+th+'</thead><tbody>'+td+'</tbody>'}
function formatQ(q){return 'Q'+Number(q).toLocaleString('es-GT',{minimumFractionDigits:2})}
function setupData(){const cuotas=Seed.pagos.filter(p=>p.estado==='Pagado').length;const enrev=Seed.creditos.filter(c=>c.estado==='En revisión').length;const venc=Seed.creditos.filter(c=>c.estado==='Vencido').length;const mor=(venc/(Seed.creditos.length||1)*100).toFixed(1);qs('#kpi-cuotas').textContent=String(cuotas);qs('#kpi-revision').textContent=String(enrev);qs('#kpi-morosidad').textContent=mor+'%';const cart=Seed.creditos.filter(c=>['Desembolsado','Aprobado'].includes(c.estado)).reduce((s,c)=>s+Number(c.monto||0),0);qs('#rep-morosidad').textContent=mor+'%';qs('#rep-cartera').textContent=formatQ(cart);qs('#rep-revision').textContent=String(enrev);renderTable(qs('#tbl-socios'),['codigo','nombre','dpi','telefono'],Seed.socios);const cred=Seed.creditos.map(c=>({...c,monto:formatQ(c.monto)}));renderTable(qs('#tbl-creditos'),['codigo','socio','monto','estado'],cred);const pag=Seed.pagos.map(p=>({...p,monto:formatQ(p.monto)}));renderTable(qs('#tbl-pagos'),['recibo','socio','monto','fecha','estado'],pag);renderTable(qs('#tbl-recordatorios'),['id','socio','asunto','fecha','canal'],Seed.recordatorios);renderTable(qs('#tbl-casos'),['codigo','socio','tipo','estado','actualizado'],Seed.casos);renderTable(qs('#tbl-reportes'),['reporte','periodo','estado'],Seed.reportes)}
function setupNav(){qsa('.nav__btn').forEach(b=>b.addEventListener('click',()=>switchView(b.dataset.view)));switchView('dashboard')}
function setupHamburger(){const hb=qs('#hamburger'), sb=qs('#sidebar');hb.addEventListener('click',()=>{const open=!sb.classList.contains('open');sb.classList.toggle('open',open);hb.setAttribute('aria-expanded',String(open))})}
document.addEventListener('DOMContentLoaded',()=>{setupNav();setupHamburger();setupData();renderCharts()})

/* ====== Charts (SVG, sin librerías externas) ====== */
function drawBarChart(container, labels, values){
  const W = container.clientWidth || 600, H = 240, P = 28; // padding
  const max = Math.max(...values, 1);
  const barW = (W - P*2) / values.length * 0.7;
  const gap = ((W - P*2) / values.length) * 0.3;

  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = `<rect x="0" y="0" width="${W}" height="${H}" fill="white"/>`;

  // axes light
  const axis = document.createElementNS('http://www.w3.org/2000/svg','line');
  axis.setAttribute('x1', P); axis.setAttribute('y1', H-P);
  axis.setAttribute('x2', W-P); axis.setAttribute('y2', H-P);
  axis.setAttribute('stroke', '#E5E7EB');
  svg.appendChild(axis);

  // bars
  values.forEach((v,i)=>{
    const x = P + i*((W - P*2)/values.length) + gap/2;
    const h = Math.max(2, (H - P*2) * (v/max));
    const y = (H - P) - h;
    const rect = document.createElementNS('http://www.w3.org/2000/svg','rect');
    rect.setAttribute('x', x); rect.setAttribute('y', y);
    rect.setAttribute('width', barW); rect.setAttribute('height', h);
    rect.setAttribute('rx', 6);
    rect.setAttribute('fill', getComputedStyle(document.documentElement).getPropertyValue('--primary').trim());
    svg.appendChild(rect);

    const lbl = document.createElementNS('http://www.w3.org/2000/svg','text');
    lbl.setAttribute('x', x + barW/2);
    lbl.setAttribute('y', H-8);
    lbl.setAttribute('text-anchor','middle');
    lbl.setAttribute('font-size','12');
    lbl.textContent = labels[i];
    svg.appendChild(lbl);
  });

  // max label
  const maxLbl = document.createElementNS('http://www.w3.org/2000/svg','text');
  maxLbl.setAttribute('x', P);
  maxLbl.setAttribute('y', P);
  maxLbl.setAttribute('font-size','12');
  maxLbl.setAttribute('fill','#6B7280');
  maxLbl.textContent = 'máx: ' + values.reduce((a,b)=>a>b?a:b,0).toLocaleString('es-GT');
  svg.appendChild(maxLbl);

  container.classList.add('chart');
  container.innerHTML = '';
  container.appendChild(svg);
}

function drawDonutChart(container, labels, values){
  const W = container.clientWidth || 400, H = 240, R = 90, CX = W/2, CY = H/2;
  const total = values.reduce((a,b)=>a+b,0) || 1;
  const colors = ['#6CC3B2','#A7D7F2','#F9D776','#93C5FD','#86EFAC'];

  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  let angle = -Math.PI/2;
  values.forEach((v,i)=>{
    const slice = (v/total) * Math.PI*2;
    const x1 = CX + R*Math.cos(angle);
    const y1 = CY + R*Math.sin(angle);
    const x2 = CX + R*Math.cos(angle + slice);
    const y2 = CY + R*Math.sin(angle + slice);
    const large = slice > Math.PI ? 1 : 0;
    const path = document.createElementNS('http://www.w3.org/2000/svg','path');
    const d = [
      `M ${x1} ${y1}`,
      `A ${R} ${R} 0 ${large} 1 ${x2} ${y2}`,
      `L ${CX} ${CY}`,
      'Z'
    ].join(' ');
    path.setAttribute('d', d);
    path.setAttribute('fill', colors[i % colors.length]);
    svg.appendChild(path);
    angle += slice;
  });

  // hole
  const hole = document.createElementNS('http://www.w3.org/2000/svg','circle');
  hole.setAttribute('cx', CX); hole.setAttribute('cy', CY);
  hole.setAttribute('r', R*0.58); hole.setAttribute('fill', '#fff');
  svg.appendChild(hole);

  // legend
  labels.forEach((lbl,i)=>{
    const y = 20 + i*18;
    const sw = document.createElementNS('http://www.w3.org/2000/svg','rect');
    sw.setAttribute('x', W-130); sw.setAttribute('y', y-10);
    sw.setAttribute('width', 12); sw.setAttribute('height', 12);
    sw.setAttribute('fill', colors[i % colors.length]);
    svg.appendChild(sw);
    const tx = document.createElementNS('http://www.w3.org/2000/svg','text');
    tx.setAttribute('x', W-110); tx.setAttribute('y', y);
    tx.setAttribute('font-size','12');
    tx.textContent = `${lbl} (${values[i]})`;
    svg.appendChild(tx);
  });

  container.classList.add('chart');
  container.innerHTML = '';
  container.appendChild(svg);
}

function monthLabelFromDateStr(dstr){
  // formato esperado: dd/mm/aaaa
  const parts = dstr.split('/');
  if(parts.length<3) return '—';
  const m = parseInt(parts[1],10);
  return ({7:'Jul',8:'Ago',9:'Sep',10:'Oct'})[m] || '—';
}

function renderCharts(){
  // Pagos por mes (suma de montos)
  const pagosByMonth = {Jul:0,Ago:0,Sep:0,Oct:0};
  Seed.pagos.forEach(p=>{
    const m = monthLabelFromDateStr(p.fecha);
    if(pagosByMonth[m] != null){
      pagosByMonth[m] += Number(p.monto||0);
    }
  });
  const pagosLabels = Object.keys(pagosByMonth);
  const pagosVals = pagosLabels.map(k=>pagosByMonth[k]);
  drawBarChart(document.getElementById('chart-pagos'), pagosLabels, pagosVals);

  // Estados de créditos
  const estados = ['En revisión','Aprobado','Desembolsado','Vencido'];
  const conteos = estados.map(e => Seed.creditos.filter(c=>c.estado===e).length);
  drawDonutChart(document.getElementById('chart-creditos'), estados, conteos);
}

// Re-render charts on resize for better responsiveness
window.addEventListener('resize', ()=>{ if(!document.getElementById('view-dashboard').classList.contains('hidden')) renderCharts(); });
