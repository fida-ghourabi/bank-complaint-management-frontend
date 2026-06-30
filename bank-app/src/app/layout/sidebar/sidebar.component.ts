import {
  Component,
  Input,
  Output,
  EventEmitter
} from '@angular/core';

import { CommonModule } from '@angular/common';

import {
  LayoutDashboard,
  FilePlus,
  ClipboardList,
  BarChart3,
  Settings,
  User,
  LogOut,
  LucideAngularModule
} from 'lucide-angular';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [
    CommonModule,
    LucideAngularModule
  ],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss'
})
export class SidebarComponent {

  @Input() collapsed = false;
  @Input() userName = 'Amine Ben Salah';
  @Input() userRole = 'Client particulier';

  @Output()
  pageChange = new EventEmitter<string>();

  User = User;
  LogOut = LogOut;

  navItems = [
    {
      label: 'Tableau de bord',
      icon: LayoutDashboard,
      active: false
    },
    {
      label: 'Nouvelle réclamation',
      icon: FilePlus,
      active: true
    },
    {
      label: 'Mes réclamations',
      icon: ClipboardList,
      active: false
    },
    {
      label: 'Statistiques',
      icon: BarChart3,
      active: false
    },
    {
      label: 'Paramètres',
      icon: Settings,
      active: false
    }
  ];

  get initials(): string {
    return this.userName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part[0]?.toUpperCase())
      .join('');
  }

  setActive(selected: any) {

    this.navItems.forEach(item => item.active = false);

    selected.active = true;

    this.pageChange.emit(selected.label);

  }

}