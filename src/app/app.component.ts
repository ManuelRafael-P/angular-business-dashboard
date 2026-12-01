import { Component, OnDestroy, OnInit } from '@angular/core';
import { ChartData } from 'chart.js';
import { Subscription } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { DashboardService, Order, Status, categories, palette } from './dashboard.service';

type View = 'overview'|'orders'|'customers'|'analytics';
@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'angular-business-dashboard';
  view: View = 'overview';
  nav: {id:View; label:string; icon:string}[] = [
    {id:'overview',label:'Resumen',icon:'grid'}, {id:'analytics',label:'Análisis',icon:'chart'},
    {id:'orders',label:'Pedidos',icon:'bag'}, {id:'customers',label:'Clientes',icon:'users'}
  ];
  icons: Record<string,string> = {
    grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
    chart:'M3 3v18h18 M7 15l5-5 4 3 5-7', bag:'M4 7h16l-1 14H5z M9 8V5a3 3 0 0 1 6 0v3',
    users:'M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M22 21v-2a4 4 0 0 0-3-4 M16 3a4 4 0 0 1 0 8',
    money:'M12 2v20 M17 5H9a3.5 3.5 0 0 0 0 7h6a3.5 3.5 0 0 1 0 7H6',
    check:'M20 6L9 17l-5-5', calendar:'M3 5h18v16H3z M7 3v4 M17 3v4 M3 10h18',
    download:'M12 3v12 M7 10l5 5 5-5 M4 17v4h16v-4', search:'M10.5 18a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15 M16 16l5 5',
    menu:'M4 6h16 M4 12h16 M4 18h16', arrow:'M5 12h14 M12 5l7 7-7 7', up:'M12 19V5 M6 11l6-6 6 6',
    chevron:'M9 18l6-6-6-6', close:'M6 6l12 12 M18 6L6 18',
    help:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20 M9 9a3 3 0 0 1 6 0c0 2-3 2-3 5 M12 18h.01'
  };
  days=30; page=0; pageSize=8; query=''; status='Todos'; sortNewest=true; menuOpen=false;
  selectedOrder?: Order;
  orders: Order[]=[]; current: Order[]=[]; previous: Order[]=[];
  metrics: {label:string; value:string; change:number; icon:string; color:string}[]=[];
  breakdown: {name:string; value:number; color:string; percent:number}[]=[];
  lineData: ChartData<'line'|'doughnut'> = {datasets:[]};
  donutData: ChartData<'line'|'doughnut'> = {datasets:[]};
  private sub?: Subscription;
  constructor(private data:DashboardService, private snack:MatSnackBar){}
  ngOnInit():void { this.sub=this.data.orders$.subscribe(orders=>{this.orders=orders;this.refresh();}); }
  ngOnDestroy():void { this.sub?.unsubscribe(); }
  navigate(view:View):void { this.view=view; this.menuOpen=false; this.query='';this.status='Todos';this.page=0; }
  setDays(value:string):void {this.days=Number(value);this.page=0;this.refresh();}
  setQuery(value:string):void {this.query=value;this.page=0;}
  setStatus(value:string):void {this.status=value;this.page=0;}
  toggleSort():void {this.sortNewest=!this.sortNewest;this.page=0;}
  money(value:number):string {return new Intl.NumberFormat('es-PE',{style:'currency',currency:'PEN',maximumFractionDigits:0}).format(value);}
  private delta(a:number,b:number):number {return b ? Math.round((a-b)/b*1000)/10 : 0;}
  private refresh():void {
    this.current=this.data.range(this.orders,this.days);
    this.previous=this.data.range(this.orders,this.days,this.days);
    const a=this.data.revenue(this.current),b=this.data.revenue(this.previous);
    const count=(o:Order[])=>new Set(o.map(r=>r.customer)).size;
    const rate=(o:Order[])=>o.length?o.filter(r=>r.status==='Completado').length/o.length*100:0;
    this.metrics=[
      {label:'Ingresos totales',value:this.money(a),change:this.delta(a,b),icon:'money',color:'purple'},
      {label:'Pedidos',value:String(this.current.length),change:this.delta(this.current.length,this.previous.length),icon:'bag',color:'blue'},
      {label:'Clientes activos',value:String(count(this.current)),change:this.delta(count(this.current),count(this.previous)),icon:'users',color:'teal'},
      {label:'Tasa de finalización',value:rate(this.current).toFixed(1)+'%',change:this.delta(rate(this.current),rate(this.previous)),icon:'check',color:'orange'}
    ];
    this.breakdown=categories.map((name,i)=>{const value=this.data.revenue(this.current.filter(o=>o.category===name));return {name,value,color:palette[i],percent:a?Math.round(value/a*100):0};});
    this.donutData={labels:categories,datasets:[{data:this.breakdown.map(c=>c.value),backgroundColor:palette,borderWidth:0,hoverOffset:5}]};
    const labels:string[]=[], current:number[]=[], previous:number[]=[];
    for(let i=0;i<7;i++){
      const start=Math.floor(i*this.days/7), end=Math.floor((i+1)*this.days/7);
      const offset=this.days-end;
      const date=new Date();date.setDate(date.getDate()-this.days+start+1);
      labels.push(date.toLocaleDateString('es-PE',{day:'numeric',month:'short'}));
      current.push(this.data.revenue(this.data.range(this.orders,end-start,offset)));
      previous.push(this.data.revenue(this.data.range(this.orders,end-start,offset+this.days)));
    }
    this.lineData={labels,datasets:[
      {label:'Período actual',data:current,borderColor:'#6254e8',backgroundColor:'rgba(98,84,232,.09)',fill:true,tension:.38,pointRadius:3,pointHoverRadius:5,borderWidth:2.5},
      {label:'Período anterior',data:previous,borderColor:'#bcc3d5',borderDash:[5,5],pointRadius:0,tension:.38,borderWidth:2}
    ]};
  }
  get filtered():Order[] { const q=this.query.trim().toLowerCase();return this.current.filter(o=>(this.status==='Todos'||o.status===this.status)&&(!q||[o.id,o.customer,o.category,o.email].some(v=>v.toLowerCase().includes(q)))).sort((a,b)=>(this.sortNewest?1:-1)*(b.date.getTime()-a.date.getTime()||b.id.localeCompare(a.id))); }
  get visibleOrders():Order[] {return this.filtered.slice(this.page*this.pageSize,(this.page+1)*this.pageSize);}
  get totalPages():number {return Math.max(1,Math.ceil(this.filtered.length/this.pageSize));}
  get customers(){const map=new Map<string,{name:string;email:string;orders:number;revenue:number}>();for(const o of this.current){let c=map.get(o.customer);if(!c){c={name:o.customer,email:o.email,orders:0,revenue:0};map.set(o.customer,c);}c.orders++;if(o.status==='Completado')c.revenue+=o.total;}const q=this.query.toLowerCase();return Array.from(map.values()).filter(c=>c.name.toLowerCase().includes(q)||c.email.includes(q)).sort((a,b)=>b.revenue-a.revenue);}
  initials(name:string):string {return name.split(' ').map(x=>x[0]).slice(0,2).join('');}
  badge(status:Status):string {return status==='Completado'?'success':status==='Pendiente'?'pending':'cancelled';}
  exportCsv():void {
    const rows=this.view==='customers' ? [['Cliente','Correo','Pedidos','Ingresos (PEN)'],...this.customers.map(c=>[c.name,c.email,c.orders,c.revenue])] : [['Pedido','Cliente','Fecha','Categoría','Total (PEN)','Estado'],...this.filtered.map(o=>[o.id,o.customer,o.date.toLocaleDateString('es-PE'),o.category,o.total,o.status])];
    const csv='\uFEFF'+rows.map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\r\n');
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}));const link=document.createElement('a');link.href=url;link.download='business-'+this.view+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);this.snack.open('Informe exportado','Cerrar',{duration:3000});
  }
}
