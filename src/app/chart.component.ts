import { AfterViewInit, Component, ElementRef, Input, OnChanges, OnDestroy, ViewChild } from '@angular/core';
import { Chart, ChartData, ChartOptions, DoughnutController, ArcElement, LineController, LineElement, PointElement, CategoryScale, LinearScale, Filler, Tooltip } from 'chart.js';

Chart.register(DoughnutController, ArcElement, LineController, LineElement, PointElement, CategoryScale, LinearScale, Filler, Tooltip);

@Component({selector:'app-chart', template:'<div class="chart-canvas"><canvas #canvas [attr.aria-label]="label" role="img"></canvas></div>'})
export class ChartComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() kind: 'line'|'doughnut' = 'line';
  @Input() data: ChartData<'line'|'doughnut'> = {datasets:[]};
  @Input() label = '';
  @ViewChild('canvas') canvas?: ElementRef<HTMLCanvasElement>;
  private chart?: Chart<'line'|'doughnut'>;
  ngAfterViewInit(): void { this.draw(); }
  ngOnChanges(): void { if(this.canvas) this.draw(); }
  ngOnDestroy(): void { this.chart?.destroy(); }
  private draw(): void {
    this.chart?.destroy();
    const canvas = this.canvas?.nativeElement;
    if(!canvas) return;
    const common = { responsive:true, maintainAspectRatio:false, animation:false as const, plugins:{legend:{display:false}, tooltip:{displayColors:true,padding:12,backgroundColor:'#182137'}} };
    const options: ChartOptions<'line'|'doughnut'> = this.kind==='line' ? {
      ...common, interaction:{mode:'index',intersect:false},
      scales:{x:{grid:{display:false},border:{display:false},ticks:{color:'#8791a6',font:{size:11},maxRotation:0}},
      y:{beginAtZero:true,grid:{color:'#edf0f6'},border:{display:false},ticks:{color:'#8791a6',font:{size:11},callback:(v)=>'S/ '+(Number(v)>=1000 ? (Number(v)/1000).toFixed(1)+'k' : v)}}}
    } : {...common, cutout:'76%', layout:{padding:4}};
    this.chart = new Chart<'line'|'doughnut'>(canvas,{type:this.kind,data:this.data,options});
  }
}
