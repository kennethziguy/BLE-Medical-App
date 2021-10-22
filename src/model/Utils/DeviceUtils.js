import { Platform,NativeEventEmitter,NativeModules } from "react-native";
import BleManager from 'react-native-ble-manager';
import BackgroundService from 'react-native-background-actions';
import BackgroundTimer from "react-native-background-timer"
import {deviceIsConnected,isCollectingDeviceData,setConnectedDevice} from '../../redux/actions/DeviceActions/actions';
import NetInfo from "@react-native-community/netinfo";
import Reactotron from "reactotron-react-native";
import BluetoothStateManager from 'react-native-bluetooth-state-manager';
import { store } from "../../redux";
import { ECGMedicalDataStreamerClass } from "../MedicalDataStreamer";
import { setUserSocket } from "../../redux/actions/userSocketActions/actions";
import { DataPersister } from "../../database/DataPersister";

const BleManagerModule = NativeModules.BleManager;

const bleManagerEmitter = new NativeEventEmitter(BleManagerModule);

export const diconnectFromDevice = (deviceID)=>{
//Reset the signal computation 
store.getState().signalCompuationReducer.ECGSignalComputationBridge.resetStreamedECGSignal()
const socket =  store.getState().userSocketReducer.UserSocket;

if(socket instanceof ECGMedicalDataStreamerClass){
socket.releaseAllSocketResources()
setUserSocket(null)
 
}
    if(Platform.OS === 'android'){
      const {NativeApiModule} = NativeModules;

        BleManager.refreshCache(deviceID).then((peripheralInfo)=>{
          console.log("refreshCache Peripheral info:", peripheralInfo);
         return BleManager.disconnect(deviceID).then(()=>{
        bleManagerEmitter.removeAllListeners("BleManagerDidUpdateValueForCharacteristic");
        bleManagerEmitter.removeAllListeners("BleManagerDisconnectPeripheral");
        bleManagerEmitter.removeAllListeners("BleManagerDiscoverPeripheral");
       return BackgroundService.stop()
      }).then(()=>{
        return BackgroundTimer.stopBackgroundTimer()
      }).then(()=>{
         NativeApiModule.stopService();
         return
      }).then(()=>{
        setConnectedDevice(-1)
        deviceIsConnected(false)
        isCollectingDeviceData(false)
      }).catch((err)=>{
        console.log("Disconnecting the device error",err)
        deviceIsConnected(true)
      })
        }).catch((err)=>{
          console.log("refresh cache errr",err)
          deviceIsConnected(true)
        })
      }else if(Platform.OS === "ios"){
        BleManager.disconnect(deviceID).then(()=>{
          bleManagerEmitter.removeAllListeners("BleManagerDidUpdateValueForCharacteristic");
          bleManagerEmitter.removeAllListeners("BleManagerDisconnectPeripheral");
          bleManagerEmitter.removeAllListeners("BleManagerDiscoverPeripheral");
          return BackgroundService.stop()
        }).then(()=>{
          return BackgroundTimer.stopBackgroundTimer()

        }).then(()=>{
          setConnectedDevice(-1)
          deviceIsConnected(false)
          isCollectingDeviceData(false)
          DataPersister.stop_persisting_raw_ecg_signal()
        }).catch((err)=>{
          console.log("Disconnecting the device error",err)
          deviceIsConnected(true)
        })
        
      }
      
    
}

export function addDeviceDisconnectionListener(unsubscribeInternetListener,unsubscribeBluetoothListener){
  
  bleManagerEmitter.addListener('BleManagerDisconnectPeripheral',(data) => {
    if (data.peripheral ) { 
      unsubscribeInternetListener()
      unsubscribeBluetoothListener.remove()
         BackgroundService.stop().then(()=>{
            BackgroundTimer.stopBackgroundTimer()
          return
         }).then(()=>{
          if(Platform.OS === "android"){
              const {NativeApiModule} = NativeModules;
              NativeApiModule.stopService()
         
           
          }
          return 
         }).catch((err)=>{
          Reactotron.logImportant("Error occurred after disconnected listener: " + JSON.stringify(err))
         }).finally(()=>{
          bleManagerEmitter.removeAllListeners("BleManagerDidUpdateValueForCharacteristic");
          bleManagerEmitter.removeAllListeners("BleManagerDisconnectPeripheral");
          bleManagerEmitter.removeAllListeners("BleManagerDiscoverPeripheral");
          setConnectedDevice(-1)
          deviceIsConnected(false)
          isCollectingDeviceData(false)
         })
         
       
      
    }else{
      deviceIsConnected(true)
    }
    console.log('Disconnected from ' + data.peripheral);
  });

}

export function addInternetDisconnectionListener(deviceID){
   const internetListener = NetInfo.addEventListener(networkState => {
    if(networkState.isConnected === false){
      internetListener();
      diconnectFromDevice(deviceID)
      update_internet_state(networkState.isConnected);
 
    }    
  });
}

export async function isBluetoothOn(){
 const state = await BluetoothStateManager.getState();
 return state === "PoweredOn";
}



