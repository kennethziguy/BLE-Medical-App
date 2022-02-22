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
import { ShareECGSnapshot } from '../ShareData/ShareECGSnapshot';
import {  BLEDataStreamer } from './BLEDataStreamer';
import { SocketHelperSingleton } from '../MedicalDataStreamer/SocketHelper';
import { WindowECGHealthMetrics } from '../SignalComputation/WindowProcessing/HealthMetrics';
import { SensorDataObserversSubject } from './SensorDataObserversSubject';
import { ECGFiveSecondsBatchCollector } from '../MedicalDataStreamer/DataCollector/ECG/ECGFiveSecondsBatchCollector';
import { WindowDiscreteWaveletNoiseRemoval } from '../SignalComputation/WindowProcessing/WindowDiscreteWaveletNoiseRemoval';
import { CartoonyWindowDiscreteWavelet } from '../SignalComputation/WindowProcessing/CartoonyWindowDiscreteWavelet';
import { BLESignalProcessingBridge } from '../SignalComputation/BLESignalProcessingBridge';
 
const BleManagerModule = NativeModules.BleManager;

export const BackgroundSensorDataReader = (()=>{
    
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


    //ECG data observers list
    const ECGSensorObsersers = []

    //Initialization
    function init(id){
         isReadingECGData = true;
         deviceIsConnected = true;
         bleManagerEmitter = new NativeEventEmitter(BleManagerModule);
         deviceID = id;
    }

    /**
     * This method is responsible for adding observers to the ECG data 
     * coming from the sensors
     */
    function initECGLeadsObservers(){
        ECGSensorObsersers.push(ECGFiveSecondsBatchCollector.getInstance())
        ECGSensorObsersers.push(ShareECGSnapshot.getInstance())
        ECGSensorObsersers.push(WindowDiscreteWaveletNoiseRemoval.getInstance())
        ECGSensorObsersers.push(CartoonyWindowDiscreteWavelet.getInstance())
        ECGSensorObsersers.push(WindowECGHealthMetrics.getInstance())
        ECGSensorObsersers.push(BLESignalProcessingBridge.getInstance())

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
           promises.push( new Promise((resolve,reject)=>{
            ECGSensorObsersers[i].update(data)
            resolve()
        }))
        }
        Promise.race(promises).then().catch()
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
                            if(AppState.currentState === "active"){
                            }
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
                        if(AppState.currentState === "active"){
                        }
                        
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
                        if(AppState.currentState === "active"){
                          
                       }
                       DataPersister.collect_raw_signal({type:"ECG",data:raw_signal})
                    //    BLEDataStreamer.collectRawECG(raw_signal)
                           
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
                 
                //Read data off the sensors
                readECGLeadsData(rawECGDataListener)
                readIMUSensorData(rawIMUDataListener)
                readSOP2SensorData(rawSOPDataListener)
            }     
      },
      streamECGDataToCloud(dataToStream){
        const socket = SocketHelperSingleton.getServerSocketSingleton();

        if(socket instanceof ECGMedicalDataStreamerClass){
            socket.StreamECGDataToCloud(dataToStream)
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
           

           }catch(err){
               console.log('BackgroundSensorDataReader',JSON.stringify(err))
           }
        },

    }
})()
