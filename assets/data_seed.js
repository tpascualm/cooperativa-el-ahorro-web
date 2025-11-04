function rand(a,b){return Math.random()*(b-a)+a}
function randint(a,b){return Math.floor(rand(a,b+1))}
function pick(arr){return arr[randint(0,arr.length-1)]}
function dateRange(n){const s=new Date('2025-07-01'), e=new Date('2025-10-31'), d=e-s, out=[];for(let i=0;i<n;i++){const t=new Date(s.getTime()+Math.random()*d);out.push(t.toLocaleDateString('es-GT'));}return out;}
const Seed=(()=>{
  const socios=Array.from({length:30},(_,i)=>{const idx=i+1;return {codigo:`S${String(idx).padStart(3,'0')}`, nombre:`Socio ${String(idx).padStart(2,'0')}`, dpi:String(1000000000000+idx), telefono:`502 ${5000+idx}`, fecha_alta:dateRange(1)[0]};});
  const ahorros=socios.map((s,i)=>({cuenta:`AH${String(i+1).padStart(4,'0')}`, socio:s.nombre, tipo:'Ahorro Regular', estado: ((i+1)%7? 'Activo':'Inactivo')}));
  const estadosCred=['En revisión','Aprobado','Desembolsado','Vencido'];
  const creditos=Array.from({length:20},(_,i)=>{const s=socios[i];const m=Math.round(rand(2000,30000));const est=pick(estadosCred);return {codigo:`CR${String(i+1).padStart(4,'0')}`, socio:s.nombre, monto:m, estado:est, fecha:dateRange(1)[0]};});
  const pagos=Array.from({length:50},(_,i)=>{const c=pick(creditos);const m=Math.round(rand(50,2000));const est=pick(['Pagado','Pendiente']);return {recibo:`R${String(i+1).padStart(4,'0')}`, socio:c.socio, monto:m, fecha:dateRange(1)[0], estado:est};});
  const recordatorios=socios.map((s,i)=>({id:`REM${String(i+1).padStart(3,'0')}`, socio:s.nombre, asunto:`Recordatorio cuota mensual ${i+1}`, fecha:dateRange(1)[0], canal:pick(['Correo','SMS','WhatsApp'])}));
  const casos=Array.from({length:15},(_,i)=>({codigo:`CA${String(i+1).padStart(4,'0')}`, socio:pick(socios).nombre, tipo:pick(['Consulta','Reclamo','Actualización de datos','Soporte']), estado:pick(['Abierto','En progreso','Cerrado']), actualizado:dateRange(1)[0]}));
  const reportes=Array.from({length:10},(_,i)=>({reporte:`Reporte ${String(i+1).padStart(2,'0')}`, periodo:pick(['Jul','Ago','Sep','Oct'])+' 2025', estado:pick(['Generado','Programado','Fallido'])}));
  return {socios,ahorros,creditos,pagos,recordatorios,casos,reportes};
})();