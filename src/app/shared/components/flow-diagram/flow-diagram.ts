import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

export type FlowNodeStatus = 'default' | 'primary' | 'success' | 'warning' | 'accent';
export type FlowDirection = 'horizontal' | 'vertical';

export interface FlowNode {
  id: string;
  label: string;
  subtitle?: string;
  badge?: string;
  status?: FlowNodeStatus;
  connectorLabel?: string;
}

@Component({
  selector: 'app-flow-diagram',
  standalone: true,
  templateUrl: './flow-diagram.html',
  styleUrl: './flow-diagram.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FlowDiagramComponent {
  readonly nodes = input.required<FlowNode[]>();
  readonly direction = input<FlowDirection>('horizontal');
  readonly title = input<string>('');
  readonly ariaLabel = input<string>('Схема потока');
  readonly interactive = input<boolean>(false);
  readonly activeNodeId = input<string | null>(null);

  readonly nodeSelect = output<FlowNode>();

  protected onNodeClick(node: FlowNode): void {
    if (this.interactive()) {
      this.nodeSelect.emit(node);
    }
  }
}
