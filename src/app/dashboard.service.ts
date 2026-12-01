import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type Status = 'Completado' | 'Pendiente' | 'Cancelado';
export interface Order { id: string; customer: string; email: string; date: Date; category: string; total: number; status: Status; }
export const categories = ['Tecnología', 'Hogar', 'Moda', 'Otros'];
export const palette = ['#6254e8', '#32b6aa', '#f5ad53', '#a9a6d9'];
const customers = ['Lucía Torres','Mateo Rojas','Valeria Cruz','Gabriel Díaz','Sofía Pérez','Diego Vargas','Camila Ruiz','Nicolás León','Isabella Silva','Andrés Castro','Mariana Flores','Daniel Ramos','Paula Morales','Martín Herrera','Elena Vega','Javier Reyes','Andrea Medina','Sebastián Soto','Natalia López','Adrián Romero','Clara Santos','Bruno Ortiz','Olivia Navarro','Álvaro Molina'];

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly records = new BehaviorSubject<Order[]>(this.createOrders());
  readonly orders$ = this.records.asObservable();
  private createOrders(): Order[] {
    const list: Order[] = [];
    const now = new Date(); now.setHours(12, 0, 0, 0);
    for (let day=0; day<180; day++) {
      const count = 3 + (day * 13 % 5) + (day < 30 ? 2 : 0);
      for (let i=0; i<count; i++) {
        const n = day * 11 + i;
        const customer = customers[(n * 7 + day) % customers.length];
        const date = new Date(now); date.setDate(date.getDate() - day);
        const category = categories[(n * 7 + Math.floor(day/5)) % categories.length];
        list.push({id: 'ORD-' + (3048-list.length), customer,
          email: customer.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(' ','.') + '@example.com',
          date, category, total: Math.round((45 + (n*37 % 265) + (category === 'Tecnología' ? 100 : 0))*100)/100,
          status: n % 13 === 0 ? 'Cancelado' : n % 6 === 0 ? 'Pendiente' : 'Completado'});
      }
    }
    return list;
  }
  range(orders: Order[], days: number, offset=0): Order[] {
    const end = new Date(); end.setHours(0,0,0,0); end.setDate(end.getDate()+1-offset);
    const start = new Date(end); start.setDate(start.getDate()-days);
    return orders.filter(o => o.date >= start && o.date < end);
  }
  revenue(orders: Order[]): number { return orders.filter(o=>o.status==='Completado').reduce((sum,o)=>sum+o.total,0); }
}
