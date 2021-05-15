import BackgroundTimer from 'react-native-background-timer';
import {TempLocalDatabase} from './TempLocalDatabase';
import RemoteDatabase from './RemoteDatabase';
import Pako from 'pako'


export class DataPersister {

    constructor(session_token = ""){
        this.raw_ecg_list = [];
        this.raw_imu_list = [];
        this.raw_sop_list = [];
        this.startTime = -1;
        this.endTime = -1;   
        this.token = session_token;  
    }

    init_dataPersister_storage_bucket(localDatabase){
          //Initialize the local database for reading data consecutively
          this.localDb =  localDatabase;
    }
    persist_raw_ecg_signal(){
        this.persist_current_batch()
    }

    collect_raw_signal(value = {type:"",data:[]}){
        if(this.raw_ecg_list.length === 0)
            this.startTime = Date.now()

            if(value.type === "ECG"){
                this.raw_ecg_list.push(value.data.toString());    
            }else if(value.type === "IMU"){
                this.raw_imu_list.push(value.data.toString()); 
            }else if(value.type === "SPO2"){
                this.raw_sop_list.push(value.data.toString()); 
            }
    }
     persist_current_batch(){
        BackgroundTimer.runBackgroundTimer(()=>{
            console.log('persist_current_batch')
            if(this.raw_ecg_list.length > 0 && this.localDb instanceof TempLocalDatabase){
                console.log("we are saving the data into the database");
                var ecg_data_to_save = "";
                var imu_data_to_save = "";
                var sop_data_to_save = "";

                //ECG upload format
                this.raw_ecg_list.forEach((value)=>{
                    ecg_data_to_save += value + "|";
                })
                this.raw_ecg_list.splice(0,ecg_data_to_save.split("|").length);

                //IMU upload format
                this.raw_imu_list.forEach((value)=>{
                    imu_data_to_save += value + "|";
                })
                this.raw_imu_list.splice(0,ecg_data_to_save.split("|").length);


                 //SOP upload format
                 this.raw_sop_list.forEach((value)=>{
                    sop_data_to_save += value + "|";
                })

                this.raw_sop_list.splice(0,ecg_data_to_save.split("|").length);
               
                const current_batch_start_time = this.startTime;
                const current_batch_end_time = Date.now();

                 if(ecg_data_to_save.length > 0){
                    this.localDb.add_raw_ecg_batch(this.token,current_batch_start_time ,current_batch_end_time,ecg_data_to_save).then((dataSavedLocally)=>{
                  

                    
                        return Pako.gzip(JSON.stringify(dataSavedLocally))
                     }).then((compressedSignal)=>{
                        return RemoteDatabase.save_batch(this.token,compressedSignal)
                     }).catch((err)=>{
                         console.log("saving data locally failed",err)
                     })
                 }

                 if(imu_data_to_save.length > 0 ){
                    this.localDb.add_raw_imu_batch(this.token,current_batch_start_time ,current_batch_end_time,imu_data_to_save).then((dataSavedLocally)=>{
                  
                        console.log("???????????????????????",dataSavedLocally)
                    
                        return Pako.gzip(JSON.stringify(dataSavedLocally))
                     }).then((compressedSignal)=>{
                        return RemoteDatabase.save_batch(this.token,compressedSignal)
                     }).catch((err)=>{
                         console.log("saving data locally failed",err)
                     })
                 } 

                 if(sop_data_to_save.length > 0 ){
                    this.localDb.add_raw_sop2_batch(this.token,current_batch_start_time ,current_batch_end_time,sop_data_to_save).then((dataSavedLocally)=>{
                  

                    console.log('vvvvvvvvvvvvvv',dataSavedLocally)
                        return Pako.gzip(JSON.stringify(dataSavedLocally))
                     }).then((compressedSignal)=>{
                        return RemoteDatabase.save_batch(this.token,compressedSignal)
                     }).catch((err)=>{
                         console.log("saving data locally failed",err)
                     })
                 }
             

            }
            // 60000
        },60000)
    }
   
     static stop_persisting_raw_ecg_signal(){
        console.log("Stopping background task one")
        
        return BackgroundTimer.stopBackgroundTimer()
    }

}