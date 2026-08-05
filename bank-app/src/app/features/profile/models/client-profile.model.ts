export interface ClientProfile {


id:string;


customerNumber:string;


firstName:string;


lastName:string;


email:string;


phoneNumber:string;


accounts:BankAccountInfo[];

}



export interface BankAccountInfo {


id:string;


accountNumber:string;


type:string;


balance:number;


createdAt:string;

}