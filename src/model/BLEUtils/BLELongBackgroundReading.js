import EventEmitter from 'events';
import BackgroundService from 'react-native-background-actions';
import { DataPersister } from '../../database/DataPersister';
import BackgroundTimer from "react-native-background-timer"
import { TempLocalDatabase } from '../../database/TempLocalDatabase';
import {convertBinaryToInt} from './BinaryToInt';
import {generate_sequence_id} from '../../apis/centrePatient/CentrePatient'
import { Notifications } from '../Notifications/Notifications';
import { setConnectedDevice,deviceIsConnected } from '../../redux/actions/DeviceActions/actions';
import { NativeModules, NativeEventEmitter,AppState } from "react-native";
import BleManager from 'react-native-ble-manager' 
import { store } from '../../redux';
import { ECGMedicalDataStreamer, ECGMedicalDataStreamerClass } from '../MedicalDataStreamer';
import { BLESignalProcessingBridge, streamDataToCLoudModel, TimerEnded } from '../SignalComputation/BLESignalProcessingBridge';
import { ECGSignalStreamingHelpers, stream_ecg_to_model_api } from '../MedicalDataStreamer/ECGSignalStreamingHelpers';
import { ShareDataCollector } from '../ShareData/ShareDataCollector';
 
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
          
            this.deviceID =  deviceID;
            
              generate_sequence_id(token).then((sequence_id)=>{

                 if(sequence_id !== null){
                     //get parameters for background task 
                    this.#dataPersister = new DataPersister(token,deviceID)
                    this.#dataPersister.init_dataPersister_storage_bucket(new TempLocalDatabase(sequence_id,deviceInformation,appVersion))
                    this.#dataPersister.persist_raw_ecg_signal();
                    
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
                                    this.#dataPersister.collect_raw_signal({type:"ECG",data:raw_signal}) 
                                    let ECGSignalBridge = store.getState().signalCompuationReducer.ECGSignalComputationBridge;
                                    
                                    ECGSignalBridge.streamFiveSecondsOfECGSignal(raw_signal)
                                    
                                    //stream the data to the cloud
                                    BLELongBackgroundTask.streamECGDataToCloud({
                                         raw_ecg:ECGSignalBridge.getStreamedECGSignal(),
                                        cartoony_ecg:ECGSignalBridge.cartoony5secondsSignals,
                                        Heart_Rate:ECGSignalBridge.HeartRate,
                                        Heart_Rate_Variability:ECGSignalBridge.HeartRateVariability
                                    })
                                    ECGSignalBridge.streamOneSecondsOfECGSignalForCartoony(raw_signal)
                                    ECGSignalStreamingHelpers.stream_ecg_to_model_api(raw_signal)
                                    ShareDataCollector.collect_10_seconds_of_raw(raw_signal);
                                    //Send Data to model api for detection
                                    
                                    if(AppState.currentState === "active"){
                                         this.BLEemitter.emit(this.ECG_MONITORING,{raw_signal:raw_signal}) 
                                    }                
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
                                    this.#dataPersister.collect_raw_signal({type:"IMU",data:raw_signal})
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
                                    this.#dataPersister.collect_raw_signal({type:"SPO2",data:raw_signal})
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
      static streamECGDataToCloud(data = []){
        const socket = store.getState().userSocketReducer.UserSocket;

        if(socket instanceof ECGMedicalDataStreamerClass){
            socket.StreamECGDataToCloud(data)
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

    static notificationForStoppingECGBackgroundCollection(){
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