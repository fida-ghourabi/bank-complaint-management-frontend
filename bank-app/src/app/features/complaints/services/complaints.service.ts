import { Injectable, signal, computed } from '@angular/core';
import { supabase } from '../lib/supabase';
import { Complaint, ComplaintStatus } from '../models/complaint.model';

@Injectable({
  providedIn: 'root'
})
export class ComplaintsService {
  private complaintsSignal = signal<Complaint[]>([]);
  private loadingSignal = signal(false);
  private errorSignal = signal<string | null>(null);

  readonly complaints = this.complaintsSignal.asReadonly();
  readonly loading = this.loadingSignal.asReadonly();
  readonly error = this.errorSignal.asReadonly();

  async createComplaint(complaint: Omit<Complaint, 'id' | 'status' | 'created_at' | 'updated_at'>): Promise<Complaint | null> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    try {
      const complaintData = {
        ...complaint,
        status: ComplaintStatus.PENDING
      };

      const { data, error } = await supabase
        .from('complaints')
        .insert(complaintData)
        .select()
        .single();

      if (error) throw error;

      this.complaintsSignal.update(complaints => [...complaints, data]);
      this.loadingSignal.set(false);

      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors de la creation de la reclamation';
      this.errorSignal.set(errorMessage);
      this.loadingSignal.set(false);
      return null;
    }
  }

  async fetchComplaints(): Promise<void> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    try {
      const { data, error } = await supabase
        .from('complaints')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      this.complaintsSignal.set(data || []);
      this.loadingSignal.set(false);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors du chargement des reclamations';
      this.errorSignal.set(errorMessage);
      this.loadingSignal.set(false);
    }
  }

  async getComplaintById(id: string): Promise<Complaint | null> {
    try {
      const { data, error } = await supabase
        .from('complaints')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors du chargement de la reclamation';
      this.errorSignal.set(errorMessage);
      return null;
    }
  }

  async updateComplaint(id: string, updates: Partial<Complaint>): Promise<Complaint | null> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    try {
      const { data, error } = await supabase
        .from('complaints')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      this.complaintsSignal.update(complaints =>
        complaints.map(c => c.id === id ? data : c)
      );
      this.loadingSignal.set(false);

      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors de la mise a jour';
      this.errorSignal.set(errorMessage);
      this.loadingSignal.set(false);
      return null;
    }
  }

  async deleteComplaint(id: string): Promise<boolean> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    try {
      const { error } = await supabase
        .from('complaints')
        .delete()
        .eq('id', id);

      if (error) throw error;

      this.complaintsSignal.update(complaints =>
        complaints.filter(c => c.id !== id)
      );
      this.loadingSignal.set(false);

      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors de la suppression';
      this.errorSignal.set(errorMessage);
      this.loadingSignal.set(false);
      return false;
    }
  }

  clearError(): void {
    this.errorSignal.set(null);
  }
}
