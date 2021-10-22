import BackgroundTimer from 'react-native-background-timer';
import {TempLocalDatabase} from './TempLocalDatabase';
import {save_batch} from './RemoteDatabase';


export const DataPersister = (()=>{

    let raw_ecg_list = [];
    let raw_imu_list = [];
    let raw_sop_list = [];
    let startTime = -1;
    let token = ""; 
    let deviceID = ""; 
    let localDb = null;

    let batchTimer = null;
    

    return{
        init_data_persister:(session_token,deviceID)=>{
            token = session_token;
            deviceID = deviceID;
        },
        init_dataPersister_storage_bucket: (localDatabase)=>{
            //Initialize the local database for reading data consecutively
            localDb =  localDatabase;
      },
  
      collect_raw_signal:(value = {type:"",data:[]})=>{
          if(raw_ecg_list.length === 0)
              startTime = Date.now()
  
              if(value.type === "ECG"){
                  raw_ecg_list.push(value.data.toString());    
              }else if(value.type === "IMU"){
                  raw_imu_list.push(value.data.toString()); 
              }else if(value.type === "SPO2"){
                  raw_sop_list.push(value.data.toString()); 
              }
      },
       persist_current_batch:()=>{
        batchTimer =  setInterval(()=>{
              if(raw_ecg_list.length > 0 && localDb instanceof TempLocalDatabase){
                  var ecg_data_to_save = "";
                  var imu_data_to_save = "";
                  var sop_data_to_save = "";
  
                  //ECG upload format
                  raw_ecg_list.forEach((value)=>{
                      ecg_data_to_save += value + "|";
                  })
                  raw_ecg_list.splice(0,ecg_data_to_save.split("|").length);
  
                  //IMU upload format
                  raw_imu_list.forEach((value)=>{
                      imu_data_to_save += value + "|";
                  })
                  raw_imu_list.splice(0,ecg_data_to_save.split("|").length);
  
  
                   //SOP upload format
                   raw_sop_list.forEach((value)=>{
                      sop_data_to_save += value + "|";
                  })
  
                  raw_sop_list.splice(0,ecg_data_to_save.split("|").length);
                 
                  const current_batch_start_time = startTime;
                  const current_batch_end_time = Date.now();
  
                   
                      const dataPackage = {
                          ecg:{bio_key:"ecg_0",data:ecg_data_to_save,format:"batch_pipe_int_csv"},
                          imu:{bio_key:"imu_0",data:imu_data_to_save,format:"batch_kv_csv_float"},
                          sop:{bio_key:"plsox_0",data:sop_data_to_save,format:"batch_kv_csv_float"}
                      }
                      if( localDb instanceof TempLocalDatabase){
                        localDb.add_raw_ecg_batch(token,current_batch_start_time ,current_batch_end_time,dataPackage,deviceID).then((signal)=>{
                            return save_batch(token,signal)
                         }).catch((err)=>{
                             console.log("saving data locally failed",err)
                         })
                      }
                     
  
              }
          },60000)
          //60000
             
           
      },
      stop_persisting_raw_ecg_signal(){
          console.log("Stopping background task one")
          if(batchTimer)clearInterval(batchTimer)
          
      }
    }

})()
