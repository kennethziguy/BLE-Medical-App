import { Platform,NativeEventEmitter,NativeModules } from "react-native";
import BleManager from 'react-native-ble-manager';
import BackgroundService from 'react-native-background-actions';

import BackgroundTimer from "react-native-background-timer"
import {deviceIsConnected,setConnectedDevice} from '../../redux/actions/DeviceActions/actions';

const BleManagerModule = NativeModules.BleManager;

const bleManagerEmitter = new NativeEventEmitter(BleManagerModule);

export const diconnectFromDevice = (deviceID)=>{

    if(Platform.OS === 'android'){
        BleManager.refreshCache(deviceID).then((peripheralInfo)=>{
          console.log("refreshCache Peripheral info:", peripheralInfo);
         return BleManager.disconnect(deviceID).then(()=>{
        bleManagerEmitter.removeAllListeners("BleManagerDidUpdateValueForCharacteristic");
        bleManagerEmitter.removeAllListeners("BleManagerDisconnectPeripheral");
        bleManagerEmitter.removeAllListeners("BleManagerDiscoverPeripheral");
        BackgroundTimer.stopBackgroundTimer()
       return BackgroundService.stop()
      }).then(()=>{
        setConnectedDevice(-1)
        deviceIsConnected(false)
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
          BackgroundTimer.stopBackgroundTimer()
          return BackgroundService.stop()
        }).then(()=>{
          setConnectedDevice(-1)
          deviceIsConnected(false)
        }).catch((err)=>{
          console.log("Disconnecting the device error",err)
          deviceIsConnected(true)
        })
        
      }


}