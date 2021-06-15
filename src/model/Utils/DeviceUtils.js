import { Platform,NativeEventEmitter,NativeModules } from "react-native";
import BleManager from 'react-native-ble-manager';
import BackgroundService from 'react-native-background-actions';
import Reactotron from 'reactotron-react-native';
import BackgroundTimer from "react-native-background-timer"
import {deviceIsConnected,setConnectedDevice} from '../../redux/actions/DeviceActions/actions';
import NetInfo from "@react-native-community/netinfo";

const BleManagerModule = NativeModules.BleManager;

const bleManagerEmitter = new NativeEventEmitter(BleManagerModule);

export const diconnectFromDevice = (deviceID)=>{

    if(Platform.OS === 'android'){
      const {NativeApiModule} = NativeModules;

        BleManager.refreshCache(deviceID).then((peripheralInfo)=>{
          console.log("refreshCache Peripheral info:", peripheralInfo);
         return BleManager.disconnect(deviceID).then(()=>{
        bleManagerEmitter.removeAllListeners("BleManagerDidUpdateValueForCharacteristic");
        bleManagerEmitter.removeAllListeners("BleManagerDisconnectPeripheral");
        bleManagerEmitter.removeAllListeners("BleManagerDiscoverPeripheral");
        BackgroundTimer.stopBackgroundTimer()
       return BackgroundService.stop()
      }).then(()=>{
         NativeApiModule.stopService();
         return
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

export function addDeviceDisconnectionListener(unsubscribeInternetListener){
  
  bleManagerEmitter.addListener('BleManagerDisconnectPeripheral',(data) => {
    if (data.peripheral ) { 
      Reactotron.logImportant("We have noticed a peripheral disconnected " + data.peripheral)   
      unsubscribeInternetListener()
         BackgroundService.stop().then(()=>{
          Reactotron.logImportant("We have just stopped BackgroundService")
            BackgroundTimer.stopBackgroundTimer()
          return
         }).then(()=>{
          Reactotron.logImportant("We have just stopped BackgroundTimer")
          if(Platform.OS === "android"){
              const {NativeApiModule} = NativeModules;
              NativeApiModule.stopService()
              Reactotron.logImportant("Stopped the device service addDeviceDisconnectionListeners on android")
         
           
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

