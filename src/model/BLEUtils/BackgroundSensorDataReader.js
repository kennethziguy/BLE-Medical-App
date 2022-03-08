import EventEmitter from 'events';
import BackgroundService from 'react-native-background-actions';
import { DataPersister } from '../../database/DataPersister';
import { TempLocalDatabase } from '../../database/TempLocalDatabase';
import {convertBinaryToInt} from './BinaryToInt';
import {generate_sequence_id} from '../../apis/centrePatient/CentrePatient'
import { setConnectedDevice,deviceIsConnected } from '../../redux/actions/DeviceActions/actions';
import { NativeModules, NativeEventEmitter, } from "react-native";
import BleManager from 'react-native-ble-manager' 
import { ShareECGSnapshot } from '../ShareData/ShareECGSnapshot';
import { WindowECGHealthMetrics } from '../SignalComputation/WindowProcessing/HealthMetrics';
import { ECGFiveSecondsBatchCollector } from '../MedicalDataStreamer/DataCollector/ECG/ECGFiveSecondsBatchCollector';
import { WindowDiscreteWaveletNoiseRemoval } from '../SignalComputation/WindowProcessing/WindowDiscreteWaveletNoiseRemoval';
import { CartoonyWindowDiscreteWavelet } from '../SignalComputation/WindowProcessing/CartoonyWindowDiscreteWavelet';
import { BLESignalProcessingBridge } from '../SignalComputation/BLESignalProcessingBridge';
import { ECGLiveView } from '../MedicalDataStreamer';
 
const BleManagerModule = NativeModules.BleManager;

export const BackgroundSensorDataReader = (()=>{
    var instance;

    function init(){
        const ECG_SERVICE = "3368ffa9-77bf-46b2-a148-1cbeb8ca490c";
        const ECG_CHARACTERISTICS = "2c40e8d3-c84f-4528-9261-81a40fdcc8b7"
        const IMU_CHARACTERISTCS = "2f34428b-2b60-4794-bd14-67af528d4415"
        const SPO2_CHARACTERISTICS = "309bd418-acd8-471f-8340-3e566b3c647a"
    
       
    
        let isReadingECGData = false;
        let deviceIsConnected = false;
        let bleManagerEmitter = null;
        let deviceID = null;
    
           //Sensor data UI events
           let ECGDataEvents = null;
           let IMUDataEvents = null;
           let SOP2DataEvents = null;
    
    
        // Sensors data observers list
        const ECGSensorObsersers = [];
        const IMUSensorObservers = [];
        const SOP2SensorObservers = []
    
        //Initialization
        function init(id){
             isReadingECGData = true;
             deviceIsConnected = true;
             bleManagerEmitter = new NativeEventEmitter(BleManagerModule);
             deviceID = id;
        }
    
        /**
         * These methods are responsible for adding,notifying,deleting observers to the ECG data 
         * coming from the sensors
         */
        function initECGLeadsObservers(){
            ECGSensorObsersers.push(ShareECGSnapshot.getInstance())
            ECGSensorObsersers.push(WindowDiscreteWaveletNoiseRemoval.getInstance())
            ECGSensorObsersers.push(CartoonyWindowDiscreteWavelet.getInstance())
            ECGSensorObsersers.push(WindowECGHealthMetrics.getInstance())
            ECGSensorObsersers.push(BLESignalProcessingBridge.getInstance())
            ECGSensorObsersers.push(ECGFiveSecondsBatchCollector.getInstance())
            //Always trigger this batch collector last
            ECGSensorObsersers.push(ECGLiveView.getInstance())
    
    
        }
        function eliminateECGLeadsObservers(){
            for(let i = 0; i < ECGSensorObsersers.length;i++){
                ECGSensorObsersers[i].reset()
            }
    
            ECGSensorObsersers.length = 0
        }
    
        function updateECGLeadsObservers(data){
            const promises = []
            for(let i = 0; i < ECGSensorObsersers.length;i++){
               promises.push(async function run(){
                 ECGSensorObsersers[i].update(data);
               })
            }
            Promise.all(promises.map((fn,i)=>fn())).then().catch()
        }
        
         /**
         * These methods are responsible for adding,notifying,deleting observers to the IMU data 
         * from the IMU sensor
         */
          function initIMUSensorObservers(){
           
    
        }
        function eliminateIMUSensorsObservers(){
            for(let i = 0; i < IMUSensorObservers.length;i++){
                IMUSensorObservers[i].reset()
            }
    
            IMUSensorObservers.length = 0
        }
    
        function updateIMUSensorsObservers(data){
            const promises = []
            for(let i = 0; i < IMUSensorObservers.length;i++){
               promises.push(async function run(){
                IMUSensorObservers[i].update(data);
               })
            }
            Promise.race(promises.map((fn,i)=>fn())).then().catch()
        }
        
       
        /**
         * These methods are responsible for adding,notifying,deleting observers to the SPO2 data 
         * from the SPO2 sensor
         */
            function initSPO2SensorObservers(){
                
    
            }
            function eliminateSPO2SensorsObservers(){
                for(let i = 0; i < IMUSensorObservers.length;i++){
                    IMUSensorObservers[i].reset()
                }
    
                IMUSensorObservers.length = 0
            }
    
            function updateSPO2SensorsObservers(data){
                const promises = []
                for(let i = 0; i < IMUSensorObservers.length;i++){
                promises.push(async function run(){
                    IMUSensorObservers[i].update(data);
                })
                }
                Promise.race(promises.map((fn,i)=>fn())).then().catch()
            }
        
        function readSOP2SensorData(rawSOPDataListener){
            rawSOPDataListener.then(()=>{
                bleManagerEmitter.addListener(
                    "BleManagerDidUpdateValueForCharacteristic",
                    ({ value, peripheral, characteristic, service }) => {
                       
                        if(characteristic.toLowerCase()  === SPO2_CHARACTERISTICS.toLowerCase()){
                            // HR:0,OX:0,CNF:0
                            const raw_signal =  Buffer.from(value,"base64").toString();
                            DataPersister.collect_raw_signal({type:"SPO2",data:raw_signal})
                            const finalVector = {};
                            let temp = raw_signal.split(",");
                            temp.forEach((vectorKeyValue)=>{
                                let vectorArray = vectorKeyValue.split(":")
                                finalVector[vectorArray[0]] = parseFloat(vectorArray[1])
                            })
                            updateSPO2SensorsObservers(finalVector)
                                
                        }
                    });
              }).catch((err)=>{
                console.log('err',err)
               
            })
          }
    
        function readIMUSensorData(rawIMUDataListener){
            rawIMUDataListener.then(()=>{
                bleManagerEmitter.addListener(
                    "BleManagerDidUpdateValueForCharacteristic",
                    ({ value, peripheral, characteristic, service }) => {
    
                        if(characteristic.toLowerCase()  === IMU_CHARACTERISTCS.toLowerCase() ){
                            const raw_signal =  Buffer.from(value,"base64").toString();
                           DataPersister.collect_raw_signal({type:"IMU",data:raw_signal})
                            const finalVector = {};
                            let temp = raw_signal.split(",");
                            temp.forEach((vectorKeyValue)=>{
                                let vectorArray = vectorKeyValue.split(":")
                                finalVector[vectorArray[0]] = parseFloat(vectorArray[1])
                            })
                            updateIMUSensorsObservers(finalVector)
                            
                            
                        } 
                       
                    });
              }).catch((err)=>{
               
            })
          }
    
        function readECGLeadsData (rawECGDataListener){
            rawECGDataListener.then(()=>{
                bleManagerEmitter.addListener(
                    "BleManagerDidUpdateValueForCharacteristic",
                    ({ value, peripheral, characteristic, service }) => {
                       if( characteristic.toLowerCase() === ECG_CHARACTERISTICS.toLowerCase()){
                        const raw_signal =  convertBinaryToInt(value);
                        if(Array.isArray(raw_signal) && raw_signal.length > 0){
                            updateECGLeadsObservers(raw_signal)
                           DataPersister.collect_raw_signal({type:"ECG",data:raw_signal})
                               
                        }
                        
                       }
                      
                    }
                  );
              }).catch((err)=>{
              })
          }
    
       
    
    
         function reset(){
            isReadingECGData = false;
            deviceIsConnected = false;
            bleManagerEmitter = null
            deviceID = null;
    
    
            ECGDataEvents = null;
            IMUDataEvents = null;
            SOP2DataEvents = null;
        }
    
        return{
            async readECGSignalInBackground(token="",deviceInformation,appVersion,deviceID){
              
                const sequence_id = await generate_sequence_id(token)
                if(sequence_id !== null){
                    init(deviceID)
                    ShareECGSnapshot.getInstance().setSequenceID(sequence_id)
                    //get parameters for background task 
                    DataPersister.init_data_persister(token,deviceID)
                    DataPersister.init_dataPersister_storage_bucket(new TempLocalDatabase(sequence_id,deviceInformation,appVersion))
                   DataPersister.persist_current_batch()
                   
                    const rawECGDataListener = BleManager.startNotification(deviceID,ECG_SERVICE,ECG_CHARACTERISTICS)
                    const rawIMUDataListener =  BleManager.startNotification(deviceID,ECG_SERVICE,IMU_CHARACTERISTCS)
                    const rawSOPDataListener =  BleManager.startNotification(deviceID,ECG_SERVICE,SPO2_CHARACTERISTICS)
    
                    //Attach observers to the each sensor
                    initECGLeadsObservers()
                    initIMUSensorObservers()
                    initSPO2SensorObservers()
                     
                    //Read data off the sensors
                    readECGLeadsData(rawECGDataListener)
                    readIMUSensorData(rawIMUDataListener)
                    readSOP2SensorData(rawSOPDataListener)
                }     
          },
         
         
          notificationForStoppingECGBackgroundCollection(){
            if(isReadingECGData === true){
               return BackgroundService.stop().then(()=>{
                   return  BleManager.refreshCache(deviceID)
                 }).then(()=>{
                     return BleManager.disconnect(deviceID)
                 }).then(()=>{
                    DataPersister.stop_persisting_raw_ecg_signal();
                    BleManagerModule.removeAllListeners("BleManagerDidUpdateValueForCharacteristic");
                    BleManagerModule.removeAllListeners("BleManagerDisconnectPeripheral");
                    BleManagerModule.removeAllListeners("BleManagerDiscoverPeripheral");
                    isReadingECGData = false;
                    deviceIsConnected = false;
                    deviceID = null;
                    setConnectedDevice(-1)
                 }).catch((err)=>{
                     console.log("BLELongBackground error",err)
                    deviceIsConnected(true)
                 })
                
    
                }
                
            },
           async stopReadingSensorsData(){
               try{
                   if(bleManagerEmitter instanceof NativeEventEmitter){
                    bleManagerEmitter.removeAllListeners("BleManagerDidUpdateValueForCharacteristic");
                    bleManagerEmitter.removeAllListeners("BleManagerDisconnectPeripheral");
                    bleManagerEmitter.removeAllListeners("BleManagerDiscoverPeripheral");
        
                   }
             
                await BleManager.stopNotification(deviceID,ECG_SERVICE,ECG_CHARACTERISTICS).catch((err)=>{
                    console.log('BackgroundSensorDataReader',err)
                })
                await BleManager.stopNotification(deviceID,ECG_SERVICE,IMU_CHARACTERISTCS).catch((err)=>{
                    console.log('BackgroundSensorDataReader',err)
                })
                await BleManager.stopNotification(deviceID,ECG_SERVICE,SPO2_CHARACTERISTICS).catch((err)=>{
                    console.log('BackgroundSensorDataReader',err)
                })
    
                if(ECGDataEvents instanceof EventEmitter) ECGDataEvents.removeListener()
                if(IMUDataEvents instanceof EventEmitter) IMUDataEvents.removeListener()
                if(SOP2DataEvents instanceof EventEmitter) SOP2DataEvents.removeListener()
    
                reset()
    
                // SensorDataObserversSubject.removeAllObservers()
                eliminateECGLeadsObservers()
                eliminateIMUSensorsObservers()
                eliminateSPO2SensorsObservers()
               
    
               }catch(err){
                   console.log('BackgroundSensorDataReader',err)
               }
            },
            BleManagerDisconnectPeripheral:()=>{ // This method gets triggered upon device disconnection including self-disconnection
                BackgroundSensorDataReader.stopReadingSensorsData().then().catch()
                console.log('BackgroundSensorDataReader: BleManagerDisconnectPeripheral',)
            }
    
        }
    }

    return {
        getInstance:()=>{
            if(!instance){
                instance = init()
            }
            return instance
        }
    }
})()
