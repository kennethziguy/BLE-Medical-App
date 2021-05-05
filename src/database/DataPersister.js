import BackgroundTimer from 'react-native-background-timer';
import {TempLocalDatabase} from './TempLocalDatabase';
import RemoteDatabase from './RemoteDatabase';
import Pako from 'pako'


export class DataPersister {

    constructor(session_token = ""){
        this.raw_ecg_list = [];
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

    collect_raw_ecg_signal(rawDataList = []){
        if(this.raw_ecg_list.length === 0)
            this.startTime = Date.now()

        this.raw_ecg_list.push(rawDataList.toString());    
    }
     persist_current_batch(){
        BackgroundTimer.runBackgroundTimer(()=>{
            console.log('persist_current_batch')
            if(this.raw_ecg_list.length > 0 && this.localDb instanceof TempLocalDatabase){
                console.log("we are saving the data into the database");
                var data_to_save = "";
                
                this.raw_ecg_list.forEach((value)=>{
                    data_to_save += value + "|";
                })
                this.raw_ecg_list.splice(0,data_to_save.split("|").length);
                console.log("Data upload")
                console.log("this.raw_ecg_list data left",this.raw_ecg_list)
                console.log("this.raw_ecg_list data left",this.raw_ecg_list.length)
                const current_batch_start_time = this.startTime;
                const current_batch_end_time = Date.now();

                 this.localDb.add_raw_ecg_batch(this.token,current_batch_start_time ,current_batch_end_time,data_to_save).then((dataSavedLocally)=>{
                  

                    
                    return Pako.gzip(JSON.stringify(dataSavedLocally))
                 }).then((compressedSignal)=>{
                    return RemoteDatabase.save_batch(this.token,compressedSignal)
                 }).catch((err)=>{
                     console.log("saving data locally failed",err)
                 })
             

            }
            // 60000
        },60000)
    }
   
     static stop_persisting_raw_ecg_signal(){
        console.log("Stopping background task one")
        
        return BackgroundTimer.stopBackgroundTimer()
    }

}