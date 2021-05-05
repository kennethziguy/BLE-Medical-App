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
    static deviceIsConnected = false;
    static manager = null
   
    static async readECGSignalInBackground(BLEManager,token="",deviceInformation,appVersion,deviceID){
        console.log("BLELongBackgroundTask: deviceInformation",deviceInformation)
        this.manager = BLEManager;
          const veryIntensiveTask = async (param) => {
             
           
            const {BLEManager} = param;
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
                     const initialSubs = BLEManager._activeSubscriptions;
                     for(const listener in BLEManager._activeSubscriptions){
                        // console.log("BLEManager._activeSubscriptions[listener]",BLEManager._activeSubscriptions[listener])

                        delete BLEManager._activeSubscriptions[listener];
                     }

                     BLEManager.isDeviceConnected(deviceID).then((isConnected)=>{
                        console.log("éééééééééééééééééé Device is connected éééééééééééé",false)
                        if(isConnected === true){
                            BLEManager.discoverAllServicesAndCharacteristicsForDevice(deviceID,"ECG_Monitoring").then((device)=>{
                                const subscription =  BLEManager.monitorCharacteristicForDevice(device.id,"3368ffa9-77bf-46b2-a148-1cbeb8ca490c","2c40e8d3-c84f-4528-9261-81a40fdcc8b7",(err,charac)=>{
                                 // console.log("charac",charac.value)                
                                 // console.log("readECGSignalInBackground BLEManager two",BLEManager)
         
                                     if(this.deviceIsConnected === false){
                                 subscription.remove()
                                 const subs = charac._manager._activeSubscriptions;
                                 for(const listener in charac._manager._activeSubscriptions){
                                     subs[listener].remove();
                                 }
                                 
                                 // charac._manager.destroy()
                                 }
                             if(err){
                                 
                                 console.log("desiredCharacteristics listener",JSON.stringify(err));
                                 return;
                     
                             } 
                             const raw_signal =  convertBinaryToInt(charac.value);
                             
                             this.#dataPersister.collect_raw_ecg_signal(raw_signal)
                             this.BLEemitter.emit(this.ECG_MONITORING,{raw_signal:raw_signal})
         
                         
                                 },"ECG_Monitoring")
                             })

                        }else if(isConnected === false){
                            BLEManager.connectToDevice(deviceID,{refreshGatt:"OnConnected"}).then((device)=>{
                                // console.log("Discoveringggg all device characteristics",device)
                               
                                return device.discoverAllServicesAndCharacteristics("ECG_Monitoring");
                            }).then((device)=>{
                               const subscription =  BLEManager.monitorCharacteristicForDevice(device.id,"3368ffa9-77bf-46b2-a148-1cbeb8ca490c","2c40e8d3-c84f-4528-9261-81a40fdcc8b7",(err,charac)=>{
                                // console.log("charac",charac.value)                
                                // console.log("readECGSignalInBackground BLEManager two",BLEManager)
        
                                    if(this.deviceIsConnected === false){
                                subscription.remove()
                                const subs = charac._manager._activeSubscriptions;
                                for(const listener in charac._manager._activeSubscriptions){
                                    subs[listener].remove();
                                }
                                
                                // charac._manager.destroy()
                                }
                            if(err){
                                
                                console.log("desiredCharacteristics listener",JSON.stringify(err));
                                return;
                    
                            } 
                            const raw_signal =  convertBinaryToInt(charac.value);
                            
                            this.#dataPersister.collect_raw_ecg_signal(raw_signal)
                            this.BLEemitter.emit(this.ECG_MONITORING,{raw_signal:raw_signal})
        
                        
                                },"ECG_Monitoring")
                            })

                           
                        }
                        BLEManager.onDeviceDisconnected(deviceID,(err,device)=>{
                            console.log("disconnection err message",JSON.stringify(err))
                            console.log("The device we just disconnected",device)
                        })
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
                  BLEManager: BLEManager,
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