
export interface LinkedAccount {
  label:   string;
  number:  string;
  type:    'compte' | 'carte';
  balance?: number;
}