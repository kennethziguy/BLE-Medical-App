import EventEmitter from 'events';
import BackgroundService from 'react-native-background-actions';
import { DataPersister } from '../../database/DataPersister';
import BackgroundTimer from "react-native-background-timer"
import { TempLocalDatabase } from '../../database/TempLocalDatabase';
import {convertBinaryToInt} from './BinaryToInt';
import {generate_sequence_id} from '../../apis/centrePatient/CentrePatient'
import { Notifications } from '../Notifications/Notifications';
import { setConnectedDevice,deviceIsConnected } from '../../redux/actions/DeviceActions/actions';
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
    static MOVEMENT_MONITORING = "Movement Monitoring";
    static SOP_MONITORING = "SOP Monitoring";

    static deviceIsConnected = false;
   
    static #bleManagerEmitter = new NativeEventEmitter(BleManagerModule);
   
    static async readECGSignalInBackground(token="",deviceInformation,appVersion,deviceID){
        console.log("BLELongBackgroundTask: deviceInformation",deviceInformation)
          const veryIntensiveTask = async (param) => {
             
           
            const {deviceInformation} = param;
            const {appVersion} = param;
            const {token} = param;
            const {deviceID} = param;
            this.deviceID =  deviceID;
            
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
                               
                               if(characteristic === "2c40e8d3-c84f-4528-9261-81a40fdcc8b7"){
                                const raw_signal =  convertBinaryToInt(value);
                                this.#dataPersister.collect_raw_ecg_signal(raw_signal)
                                this.BLEemitter.emit(this.ECG_MONITORING,{raw_signal:raw_signal})  
                               }
                                
                                
                            }
                          );
                            return BleManager.startNotification(deviceID,"3368ffa9-77bf-46b2-a148-1cbeb8ca490c","2f34428b-2b60-4794-bd14-67af528d4415")
                       
                      }).then(()=>{
                        this.#bleManagerEmitter.addListener(
                            "BleManagerDidUpdateValueForCharacteristic",
                            ({ value, peripheral, characteristic, service }) => {
                               
                                if(characteristic === "2f34428b-2b60-4794-bd14-67af528d4415"){
                                    const raw_signal =  Buffer.from(value,"base64").toString();
                                    // ax:-160,ay:-244,az:-13328,gx:-86,gy:209,gz:-11
                                    const finalVector = {};
                                    let temp = raw_signal.split(",");
                                    temp.forEach((vectorKeyValue)=>{
                                        let vectorArray = vectorKeyValue.split(":")
                                        finalVector[vectorArray[0]] = parseFloat(vectorArray[1])
                                    })
                                    // console.log(`imu value ${characteristic}`,finalVector)
                                    this.BLEemitter.emit(this.MOVEMENT_MONITORING,{motion_vectors:finalVector}) 
                                }
                               
                                
                               
                            });
                            return BleManager.startNotification(deviceID,"3368ffa9-77bf-46b2-a148-1cbeb8ca490c","309bd418-acd8-471f-8340-3e566b3c647a")
                      }).then(()=>{
                        this.#bleManagerEmitter.addListener(
                            "BleManagerDidUpdateValueForCharacteristic",
                            ({ value, peripheral, characteristic, service }) => {
                               
                                if(characteristic === "309bd418-acd8-471f-8340-3e566b3c647a"){
                                    // HR:0,OX:0,CNF:0
                                    const raw_signal =  Buffer.from(value,"base64").toString();
                                    const finalVector = {};
                                    let temp = raw_signal.split(",");
                                    temp.forEach((vectorKeyValue)=>{
                                        let vectorArray = vectorKeyValue.split(":")
                                        finalVector[vectorArray[0]] = parseFloat(vectorArray[1])
                                    })
                                    
                                    
                                    // console.log(`SPo2_CHARACTERISTIC ${characteristic}`,finalVector)
                                    this.BLEemitter.emit(this.SOP_MONITORING,{sop_vectors:finalVector}) 
                                }
                               
                                
                               
                            });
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
         
            return BackgroundService.stop().then(()=>{
                return  BleManager.refreshCache(this.deviceID)
              }).then(()=>{
                  return BleManager.disconnect(this.deviceID)
              }).then(()=>{
                 DataPersister.stop_persisting_raw_ecg_signal();
                 BackgroundTimer.stopBackgroundTimer()
                 BleManagerModule.removeAllListeners("BleManagerDidUpdateValueForCharacteristic");
                 BleManagerModule.removeAllListeners("BleManagerDisconnectPeripheral");
                 BleManagerModule.removeAllListeners("BleManagerDiscoverPeripheral");
                 this.#isReadingECGData = false;
                     setConnectedDevice(-1)
              }).catch((err)=>{
                  console.log("BLELongBackground error",err)
                 deviceIsConnected(true)
              })
             
         
           
              
        }
            
    }
    static  notificationForStoppingECGBackgroundCollection(){
        if(this.#isReadingECGData === true){
           return BackgroundService.stop().then(()=>{
               return  BleManager.refreshCache(this.deviceID)
             }).then(()=>{
                 return BleManager.disconnect(this.deviceID)
             }).then(()=>{
                DataPersister.stop_persisting_raw_ecg_signal();
                BackgroundTimer.stopBackgroundTimer()
                BleManagerModule.removeAllListeners("BleManagerDidUpdateValueForCharacteristic");
                BleManagerModule.removeAllListeners("BleManagerDisconnectPeripheral");
                BleManagerModule.removeAllListeners("BleManagerDiscoverPeripheral");
                this.#isReadingECGData = false;
                    // setConnectedDevice(-1)
             }).catch((err)=>{
                 console.log("BLELongBackground error",err)
                deviceIsConnected(true)
             })
            

        }
            
    }
    static isReadingECG(){
        return this.#isReadingECGData;
    }
}