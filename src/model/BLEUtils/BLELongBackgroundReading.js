import EventEmitter from 'events';
import BackgroundService from 'react-native-background-actions';
import { DataPersister } from '../../database/DataPersister';
import { TempLocalDatabase } from '../../database/TempLocalDatabase';
import {convertBinaryToInt} from './BinaryToInt';
import {generate_sequence_id} from '../../apis/centrePatient/CentrePatient'
import { Notifications } from '../Notifications/Notifications';
import { setConnectedDevice,deviceIsConnected } from '../../redux/actions/DeviceActions/actions';
import { NativeModules, NativeEventEmitter,AppState } from "react-native";
import BleManager from 'react-native-ble-manager' 
import { store } from '../../redux';
import {  ECGMedicalDataStreamerClass } from '../MedicalDataStreamer/index';
import { BLESignalProcessingBridge, streamDataToCLoudModel, TimerEnded } from '../SignalComputation/BLESignalProcessingBridge';
import { ShareDataCollector } from '../ShareData/ShareDataCollector';
import {  BLEDataStreamer } from './BLEDataStreamer';
import { SocketHelperSingleton } from '../MedicalDataStreamer/SocketHelper';
import { WindowECGHealthMetrics } from '../SignalComputation/WindowProcessing/HealthMetrics';
 
const BleManagerModule = NativeModules.BleManager;

export class BLELongBackgroundTask {

    static BLEemitter =  new EventEmitter();
    static #currentDevice = null;
    static #isReadingECGData = false;
    static sequence_token = null;
    //Events
    static ECG_MONITORING = "ECG Monitoring";
    static MOVEMENT_MONITORING = "Movement Monitoring";
    static SOP_MONITORING = "SOP Monitoring";

    static deviceIsConnected = false;
   
    static #bleManagerEmitter = new NativeEventEmitter(BleManagerModule);
   
    static async readECGSignalInBackground(token="",deviceInformation,appVersion,deviceID){
          
            this.deviceID =  deviceID;
            
              generate_sequence_id(token).then((sequence_id)=>{

                 if(sequence_id !== null){
                     ShareDataCollector.setSequenceID(sequence_id)
                     //get parameters for background task 
                     DataPersister.init_data_persister(token,deviceID)
                     DataPersister.init_dataPersister_storage_bucket(new TempLocalDatabase(sequence_id,deviceInformation,appVersion))
                    DataPersister.persist_current_batch()
                    
                     this.#isReadingECGData = true;
                     this.deviceIsConnected = true;
                     this.#bleManagerEmitter.removeAllListeners("BleManagerDidUpdateValueForCharacteristic");

                      
                    BleManager.startNotification(deviceID,"3368ffa9-77bf-46b2-a148-1cbeb8ca490c","2c40e8d3-c84f-4528-9261-81a40fdcc8b7")
                      .then(()=>{
                        this.#bleManagerEmitter.addListener(
                            "BleManagerDidUpdateValueForCharacteristic",
                            ({ value, peripheral, characteristic, service }) => {
                               if(characteristic.toLowerCase() === "2c40e8d3-c84f-4528-9261-81a40fdcc8b7".toLowerCase()){
                                const raw_signal =  convertBinaryToInt(value);
                                if(Array.isArray(raw_signal) && raw_signal.length > 0){
                                
                                    if(AppState.currentState === "active"){
                                        this.BLEemitter.emit(this.ECG_MONITORING,{raw_signal:raw_signal}) 
                                   }
                                   DataPersister.collect_raw_signal({type:"ECG",data:raw_signal})
                                   BLEDataStreamer.collectRawECG(raw_signal)
                                   WindowECGHealthMetrics.collect_raw_ecg_for_metrics(raw_signal)
                                   
                                          
                                }
                                
                               }
                                
                                
                            }
                          );
                            return BleManager.startNotification(deviceID,"3368ffa9-77bf-46b2-a148-1cbeb8ca490c","2f34428b-2b60-4794-bd14-67af528d4415")
                       
                      }).then(()=>{
                        this.#bleManagerEmitter.addListener(
                            "BleManagerDidUpdateValueForCharacteristic",
                            ({ value, peripheral, characteristic, service }) => {
                               
                                if(characteristic.toLowerCase()  === "2f34428b-2b60-4794-bd14-67af528d4415".toLowerCase() ){
                                    const raw_signal =  Buffer.from(value,"base64").toString();
                                   DataPersister.collect_raw_signal({type:"IMU",data:raw_signal})
                                    // ax:-160,ay:-244,az:-13328,gx:-86,gy:209,gz:-11
                                    const finalVector = {};
                                    let temp = raw_signal.split(",");
                                    temp.forEach((vectorKeyValue)=>{
                                        let vectorArray = vectorKeyValue.split(":")
                                        finalVector[vectorArray[0]] = parseFloat(vectorArray[1])
                                    })
                                    // console.log(`imu value ${characteristic}`,finalVector)
                                    if(AppState.currentState === "active"){
                                        this.BLEemitter.emit(this.MOVEMENT_MONITORING,{motion_vectors:finalVector}) 
                                    }
                                    
                                } 
                               
                            });
                            return BleManager.startNotification(deviceID,"3368ffa9-77bf-46b2-a148-1cbeb8ca490c","309bd418-acd8-471f-8340-3e566b3c647a")
                      }).then(()=>{
                        this.#bleManagerEmitter.addListener(
                            "BleManagerDidUpdateValueForCharacteristic",
                            ({ value, peripheral, characteristic, service }) => {
                               
                                if(characteristic.toLowerCase()  === "309bd418-acd8-471f-8340-3e566b3c647a".toLowerCase()){
                                    // HR:0,OX:0,CNF:0
                                    const raw_signal =  Buffer.from(value,"base64").toString();
                                    DataPersister.collect_raw_signal({type:"SPO2",data:raw_signal})
                                    const finalVector = {};
                                    let temp = raw_signal.split(",");
                                    temp.forEach((vectorKeyValue)=>{
                                        let vectorArray = vectorKeyValue.split(":")
                                        finalVector[vectorArray[0]] = parseFloat(vectorArray[1])
                                    })
                                        if(AppState.currentState === "active"){
                                             // console.log(`SPo2_CHARACTERISTIC ${characteristic}`,finalVector)
                                        this.BLEemitter.emit(this.SOP_MONITORING,{sop_vectors:finalVector}) 
                                        }
                                }
                            });
                      })
                 }              
              })
                  
              
             
          
          
      }
      static streamECGDataToCloud(dataToStream){
        const socket = SocketHelperSingleton.getServerSocketSingleton();

        if(socket instanceof ECGMedicalDataStreamerClass){
            socket.StreamECGDataToCloud(dataToStream)
        }

      }
      static stopECGBackgroundCollection(){
        if(this.#isReadingECGData === true){
         
            return BackgroundService.stop().then(()=>{
                return  BleManager.refreshCache(this.deviceID)
              }).then(()=>{
                  return BleManager.disconnect(this.deviceID)
              }).then(()=>{
                 DataPersister.stop_persisting_raw_ecg_signal();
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

    static notificationForStoppingECGBackgroundCollection(){
        if(this.#isReadingECGData === true){
           return BackgroundService.stop().then(()=>{
               return  BleManager.refreshCache(this.deviceID)
             }).then(()=>{
                 return BleManager.disconnect(this.deviceID)
             }).then(()=>{
                DataPersister.stop_persisting_raw_ecg_signal();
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