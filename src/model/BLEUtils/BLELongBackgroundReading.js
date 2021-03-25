import EventEmitter from 'events';
import BackgroundService from 'react-native-background-actions';
import { DataPersister } from '../../database/DataPersister';
import { TempLocalDatabase } from '../../database/TempLocalDatabase';
import {convertBinaryToInt} from './BinaryToInt';
import { BLEDevice } from './BLEDevice';
import {generate_sequence_id} from '../../apis/centrePatient/CentrePatient'

export class BLELongBackgroundTask {

    static BLEemitter =  new EventEmitter();
   
    //Events
    static ECG_MONITORING = "ECG Monitoring";
    static #curentDevice = null;

   

  static async readECGSignalInBackground(device,token=""){
      if(this.#curentDevice !== null){
        this.#curentDevice.stopReadingECGData().then((resolved)=>{
             return this.#curentDevice.stopDeviceConnection()
           
        }).then(()=>{
            this.#curentDevice = new BLEDevice(device);
        }).catch();
      }else{
        this.#curentDevice = new BLEDevice(device);
      }
        const veryIntensiveTask = async (param) => {
            // console.log('BLELONG param object',param)
            generate_sequence_id(token).then((sequence_id)=>{
               if(sequence_id !== null){
                const {connectedDevice} = param;
                const dataPersister = new DataPersister(token)
                
               dataPersister.init_dataPersister_storage_bucket(new TempLocalDatabase(sequence_id))
               dataPersister.persist_raw_ecg_signal()

               connectedDevice.readECGData((err,ecgValue)=>{
                   
                   
                    if(err === null && ecgValue){
                        const raw_signal =  convertBinaryToInt(ecgValue);
                        dataPersister.collect_raw_ecg_signal(raw_signal)
                    //    console.log("BLELongBackgroundTask",raw_signal)
                        this.BLEemitter.emit(this.ECG_MONITORING,{raw_signal:raw_signal})

                    }else{ 
                        alert(err);
                            BackgroundService.stop().then().catch();
                    }
                })
               }else{
                BackgroundService.stop().then().catch();
               }
            }).catch((err)=>{
                console.log("BLELongBackgroundTask err:", err)
                BackgroundService.stop().then().catch();
            })
                
            
           
        };
        const options = {
            taskName: 'ECG Monitoring',
            taskTitle: 'Electrocardiogram in progress',
            taskDesc: '',
            taskIcon: {
                name: 'ic_launcher',
                type: 'mipmap',
            },
            color: '#ff00ff',
            linkingURI: 'yourSchemeHere://chat/jane', // See Deep Linking for more info
            parameters: {
                connectedDevice: this.#curentDevice,
            },
        };

        await BackgroundService.start(veryIntensiveTask, options);
        // await BackgroundService.stop();
    }

    static async stopECGBackgroundCollection(){
        await BackgroundService.stop();
        console.log("BLELongBackgroundTask: stop background task")
    }
}