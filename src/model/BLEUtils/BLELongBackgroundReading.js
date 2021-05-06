import EventEmitter from 'events';
import BackgroundService from 'react-native-background-actions';
import { DataPersister } from '../../database/DataPersister';
import { TempLocalDatabase } from '../../database/TempLocalDatabase';
import {convertBinaryToInt} from './BinaryToInt';
import {generate_sequence_id} from '../../apis/centrePatient/CentrePatient'
import { Notifications } from '../Notifications/Notifications';
import { setConnectedDevice } from '../../redux/actions/DeviceActions/actions';
import { NativeModules, NativeEventEmitter } from "react-native";
import BleManager from 'react-native-ble-manager'

const BleManagerModule = NativeModules.BleManager;

export class BLELongBackgroundTask {

    static BLEemitter =  new EventEmitter();
    static #currentDevice = null;
    static #isReadingECGData = false;
    static #dataPersister = null;
    static sequence_token = null;
    //Events
    static ECG_MONITORING = "ECG Monitoring";
    static deviceIsConnected = false;
    static manager = null;
   
    static #bleManagerEmitter = new NativeEventEmitter(BleManagerModule);
   
    static async readECGSignalInBackground(token="",deviceInformation,appVersion,deviceID){
        console.log("BLELongBackgroundTask: deviceInformation",deviceInformation)
          const veryIntensiveTask = async (param) => {
             
           
            const {deviceInformation} = param;
            const {appVersion} = param;
            const {token} = param;
            const {deviceID} = param;
            
              generate_sequence_id(token).then((sequence_id)=>{

                 if(sequence_id !== null){
                     //get parameters for background task 
                    this.#dataPersister = new DataPersister(token)
                    this.#dataPersister.init_dataPersister_storage_bucket(new TempLocalDatabase(sequence_id,deviceInformation,appVersion))
                    this.#dataPersister.persist_raw_ecg_signal();
                    const ecgNotification = new Notifications();
                    ecgNotification.triggerSignalMonitoringNotification()
                     this.#isReadingECGData = true;
                     this.deviceIsConnected = true;
                      
                    BleManager.startNotification(deviceID,"3368ffa9-77bf-46b2-a148-1cbeb8ca490c","2c40e8d3-c84f-4528-9261-81a40fdcc8b7")
                      .then(()=>{
                        this.#bleManagerEmitter.addListener(
                            "BleManagerDidUpdateValueForCharacteristic",
                            ({ value, peripheral, characteristic, service }) => {
                               
                               
                                
                                const raw_signal =  convertBinaryToInt(value);
                                // console.log("signals",raw_signal)
                                this.#dataPersister.collect_raw_ecg_signal(raw_signal)
                                this.BLEemitter.emit(this.ECG_MONITORING,{raw_signal:raw_signal})  
                            }
                          );
                      })

                    
                 }              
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
                  deviceInformation:deviceInformation,
                  appVersion:appVersion,
                  token:token,
                  deviceID:deviceID
                
              },
              
          };
  
          await BackgroundService.start(veryIntensiveTask, options);
          // await BackgroundService.stop();
      }
      static  stopECGBackgroundCollection(){
        if(this.#isReadingECGData === true){
        
                DataPersister.stop_persisting_raw_ecg_signal()
                BackgroundService.stop().then().catch()
                BackgroundTimer.stopBackgroundTimer()
                this.#isReadingECGData = false;
                this.manager.destroy();
         
           
              
        }
            
    }
    static  notificationForStoppingECGBackgroundCollection(){
        if(this.#isReadingECGData === true){
            
           return BackgroundService.stop().then(()=>{
                DataPersister.stop_persisting_raw_ecg_signal();
            BackgroundTimer.stopBackgroundTimer()
            this.#isReadingECGData = false;
            this.manager.destroy();
                setConnectedDevice(-1)
            })
            

        }
            
    }
    static isReadingECG(){
        return this.#isReadingECGData;
    }
}