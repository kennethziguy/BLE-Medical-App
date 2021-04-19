import EventEmitter from 'events';
import BackgroundService from 'react-native-background-actions';
import { DataPersister } from '../../database/DataPersister';
import { TempLocalDatabase } from '../../database/TempLocalDatabase';
import {convertBinaryToInt} from './BinaryToInt';
import { BLEDevice } from './BLEDevice';
import {generate_sequence_id} from '../../apis/centrePatient/CentrePatient'
import { BLESupport } from './BLESupport';
import { Notifications } from '../Notifications/Notifications';
import { setConnectedDevice } from '../../redux/actions/DeviceActions/actions';

export class BLELongBackgroundTask {

    static BLEemitter =  new EventEmitter();
    static #currentDevice = null;
    static #isReadingECGData = false;
    static #dataPersister = null;
    static sequence_token = null;
    //Events
    static ECG_MONITORING = "ECG Monitoring";
    

   
    static async readECGSignalInBackground(device,token="",characteristics,deviceInformation,appVersion){
        console.log("BLELongBackgroundTask: deviceInformation",deviceInformation)
        if(this.#currentDevice !== null){
          this.#currentDevice.stopReadingECGData().then((resolved)=>{
               return this.#currentDevice.stopDeviceConnection()
             
          }).then(()=>{
              this.#currentDevice = new BLEDevice(device);
          }).catch();
        }else{
          this.#currentDevice = new BLEDevice(device);
        }
          const veryIntensiveTask = async (param) => {
             
            const {characteristics} = param;

            //   console.log('BLELONG param characteristic',characteristics)
              generate_sequence_id(token).then((sequence_id)=>{
                 if(sequence_id !== null){
                     //get parameters for background task
                  const {connectedDevice} = param;
                  const {deviceInformation} = param;
                  const {appVersion} = param;
                  
                  this.#dataPersister = new DataPersister(token)
                  
               
                    this.#dataPersister.init_dataPersister_storage_bucket(new TempLocalDatabase(sequence_id,deviceInformation,appVersion))
                    this.#dataPersister.persist_raw_ecg_signal();
                    const ecgNotification = new Notifications();
                    ecgNotification.triggerSignalMonitoringNotification()
                 

                 this.#isReadingECGData = true;

  
                    //Connect to the device and monitor characteristics
                   if(characteristics.length === 0){
                    connectedDevice.readECGData((err,ecgValue)=>{
                     
                     
                        if(err === null && ecgValue){
                            const raw_signal =  convertBinaryToInt(ecgValue);
                           
                                this.#dataPersister.collect_raw_ecg_signal(raw_signal)
                            
                          //  console.log("BLELongBackgroundTask",raw_signal)
                            this.BLEemitter.emit(this.ECG_MONITORING,{raw_signal:raw_signal})
    
                        }else{ 
                            this.stopECGBackgroundCollection()
                        }
                    })
                   }else{
                    connectedDevice.readECGDataFromCharacteristic(characteristics,(err,ecgValue)=>{
                     
                     
                        if(err === null && ecgValue){
                            const raw_signal =  convertBinaryToInt(ecgValue);
                            
                                this.#dataPersister.collect_raw_ecg_signal(raw_signal)
                            
                          //  console.log("BLELongBackgroundTask",raw_signal)
                            this.BLEemitter.emit(this.ECG_MONITORING,{raw_signal:raw_signal})
    
                        }else{ 
                            this.stopECGBackgroundCollection()
                        }
                    })
                   }
                 }else{
                  this.stopECGBackgroundCollection()
                 }
              }).catch((err)=>{
                  this.stopECGBackgroundCollection()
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
                  connectedDevice: this.#currentDevice,
                  characteristics:characteristics,
                  deviceInformation:deviceInformation,
                  appVersion:appVersion,
                
              },
          };
  
          await BackgroundService.start(veryIntensiveTask, options);
          // await BackgroundService.stop();
      }
      static  stopECGBackgroundCollection(){
        if(this.#isReadingECGData === true){
            console.log("Error from stopECGBackgroundCollection",this.#currentDevice)
            console.log("this.#currentDevice instanceof BLEDevice",this.#currentDevice instanceof BLEDevice)
            this.#currentDevice.disconnectDevice();
            this.#dataPersister.stop_persisting_raw_ecg_signal();
            this.#isReadingECGData = false;
            return  BackgroundService.stop()
        }
            
    }
    static  notificationForStoppingECGBackgroundCollection(){
        if(this.#isReadingECGData === true){
            this.#currentDevice.disconnectFromDevice(this.#currentDevice);
            this.#dataPersister.stop_persisting_raw_ecg_signal();
            this.#isReadingECGData  = false;
            console.log("this.#currentDevice.isNotifying",this.#currentDevice.isNotifying)
            this.#currentDevice.disconnectFromDevice(this.#currentDevice);
            this.#currentDevice.disconnectFromDevice(this.#currentDevice);
            this.#currentDevice.disconnectFromDevice(this.#currentDevice);
            this.#currentDevice.disconnectFromDevice(this.#currentDevice);
            this.#currentDevice.disconnectFromDevice(this.#currentDevice);
            this.#currentDevice.disconnectFromDevice(this.#currentDevice);
            this.#currentDevice.disconnectFromDevice(this.#currentDevice);
            this.#currentDevice.disconnectFromDevice(this.#currentDevice);
            this.#currentDevice.disconnectFromDevice(this.#currentDevice);
            this.#currentDevice.disconnectFromDevice(this.#currentDevice);
            this.#currentDevice = null;

            setConnectedDevice(-1)
            return  BackgroundService.stop()
        }
            
    }
    static isReadingECG(){
        return this.#isReadingECGData;
    }
}